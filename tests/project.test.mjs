import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { runInNewContext } from 'node:vm';
import { join, dirname } from 'node:path';

const read = file => readFileSync(file, 'utf8');
const index = read('video/index.html');
const theme = read('video/assets/brand/theme.css');
const scenes = ['abertura', 'mobile', 'desktop', 'gravacao', 'assinatura'];
const sources = ['video/index.html', ...scenes.map(name => 'video/compositions/' + name + '.html')];

test('A mídia, os estilos e as fontes são locais e estão disponíveis', () => {
  for (const path of sources) {
    for (const [, asset] of read(path).matchAll(/(?:src|href)="([^"]+)"/g)) {
      assert.ok(statSync(join('video', asset)).size > 0, asset);
    }
  }
  for (const path of ['video/promo.css', 'video/assets/brand/fonts/fonts.css']) {
    for (const [, asset] of read(path).matchAll(/url\(['"]([^'"]+)['"]\)/g)) {
      assert.ok(statSync(join(dirname(path), decodeURIComponent(asset))).size > 0);
    }
  }
  const styles = theme + read('video/promo.css');
  for (const [, token] of styles.matchAll(/var\((--[\w-]+)/g)) {
    assert.ok(styles.includes(token + ':'), token);
  }
  const seconds = execFileSync('ffprobe', ['-v','error','-show_entries','format=duration',
    '-of','csv=p=0','video/assets/ligacoes/trilha.m4a'], { encoding: 'utf8' });
  assert.ok(Math.abs(Number(seconds) - 24) < 0.04);
});

test('A identidade mantém o degradê, as cinco escalas e os originais do RCA', () => {
  const brand = 'video/assets/brand';
  const mark = read(brand + '/logo/mark.svg');
  for (const color of ['#79388d', '#a83c95', '#ce4891']) {
    assert.ok(theme.includes(color) && mark.includes(color));
  }
  for (const scale of ['brand', 'green', 'gray', 'red', 'orange']) {
    for (const shade of [50,100,200,300,400,500,600,700,800,900]) {
      assert.ok(theme.includes('--' + scale + '-' + shade + ': hsl('));
    }
  }
  for (const [folder, count] of [['logo',5], ['fonts/app',7], ['fonts',2], ['icons',12]]) {
    const files = readdirSync(join(brand, folder)).filter(name => /\.(woff|otf|png|ico)$/.test(name));
    assert.equal(files.length, count, folder);
    for (const name of files) {
      const original = '../connectei-rca/public/' + (folder === 'icons'
        ? (existsSync('../connectei-rca/public/favicon/' + name) ? 'favicon' : 'pwa') : folder);
      if (existsSync('../connectei-rca/public')) {
        assert.ok(readFileSync(join(brand,folder,name)).equals(readFileSync(join(original,name))), name);
      }
    }
  }
});

test('As cinco cenas carregam os textos da campanha e respeitam a duração do vídeo', () => {
  const declarations = JSON.parse(index.match(/data-composition-variables='([^']+)'/)[1]);
  const defaults = Object.fromEntries(declarations.map(item => [item.id, item.default]));
  for (const copy of [defaults, {...defaults, subtitulo: 'Oi! <teste>', fecho: 'Outra campanha'}]) {
    const nodes = {};
    const window = { __hyperframes: { getVariables: () => copy } };
    for (const path of sources) {
      const html = read(path);
      const id = html.match(/data-composition-id="([^"]+)"/)[1];
      const duration = Number(html.match(/data-duration="([^"]+)"/)[1]);
      const host = index.match(new RegExp('data-composition-id="' + id + '"[^>]+'))[0];
      assert.ok(Number(host.match(/data-start="([^"]+)"/)[1]) + duration <= 24);
      assert.ok(host.includes('data-duration="' + duration + '"'));
      const tween = (selector, options, start) => {
        assert.ok(start >= 0 && start + options.duration <= duration + 1e-6);
        for (const part of selector.split(' ')) assert.ok(html.includes(part.replace(/^[#.]/,'')), part);
        return timeline;
      };
      const timeline = { from: tween, to: tween, fromTo: (s, _, o, t) => tween(s, o, t) };
      const gsap = { timeline(options) { assert.ok(options.paused); return timeline; } };
      const document = { getElementById(key) {
        assert.ok(html.includes('id="' + key + '"'));
        return nodes[key] = {};
      }};
      for (const [, code] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
        runInNewContext(code, { window, gsap, document }, { filename: path, timeout: 250 });
      }
      assert.equal(window.__timelines[id], timeline);
    }
    for (const [id, text] of Object.entries(copy)) assert.equal(nodes[id].textContent, text);
  }
});

test('O catálogo tem as quatro referências da campanha', () => {
  const refs = read('referencias/README.md');
  for (const id of ['l3HuAYXyOTo','-QZ7TDSJgLg','cqUgMrqNsog','R1cF4T4lgI4']) {
    assert.ok(refs.includes('https://www.youtube.com/watch?v=' + id));
  }
});

test('Os cinco trechos formam 24 segundos contínuos e usam as duas interfaces', () => {
  const hosts = [...index.matchAll(/<div id="cena-([^"]+)"[^>]+?data-start="([^"]+)" data-duration="([^"]+)"/g)];
  assert.deepEqual(hosts.map(match => match[1]), scenes);
  let position = 0;
  for (const [, scene, start, duration] of hosts) {
    assert.equal(+start, position, scene);
    position += Number(duration);
  }
  assert.equal(position, 24);
  assert.match(index, /data-width="1920" data-height="1080" data-fps="24"/);
  const archive = read('video/compositions/gravacao.html');
  assert.match(archive, /desktop-nota\.png/);
  assert.match(archive, /mobile-nota\.png/);
  assert.match(archive, /nota privada/);
  assert.match(read('video/compositions/mobile.html'), /05-atender\.png/);
  assert.match(read('video/compositions/desktop.html'), /ligar\.png/);
});

test('O Reels tem 720 quadros, seis cenas e a trilha atual', () => {
  const root = read('reels/index.html');
  assert.match(root, /data-fps="30" data-width="1080" data-height="1920"/);
  const layers = [...root.matchAll(/data-composition-src="([^"]+)" data-start="([^"]+)" data-duration="([^"]+)"/g)];
  assert.equal(layers.length, 6);
  const window = {};
  const steps = [];
  let frames = 0;
  for (const [path, start, length] of [['index.html', 0, 24], ...layers.map(match => match.slice(1))]) {
    const html = read('reels/' + path);
    const id = html.match(/data-composition-id="([^"]+)"/)[1];
    assert.ok(html.includes('data-duration="' + length + '"'));
    for (const [, asset] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      assert.ok(statSync(join('reels', asset)).size > 0);
    }
    const tween = (target, options, time) => {
      assert.ok(time >= 0 && time + options.duration * (1 + (options.repeat ?? 0)) <= +length + .00001, target);
      steps.push(target);
      return timeline;
    };
    const timeline = { from: tween, to: tween, fromTo: (s, _, o, t) => tween(s, o, t) };
    const gsap = { timeline(options) { assert.ok(options.paused); return timeline; } };
    const code = html.match(/<script>([\s\S]*?)<\/script>/)[1];
    runInNewContext(code, { window, gsap }, { filename: path, timeout: 250 });
    assert.equal(window.__timelines[id], timeline);
    if (path === 'index.html') continue;
    assert.equal(Math.round(start * 30), frames);
    frames += Math.round(length * 30);
  }
  assert.equal(frames, 720);
  for (const control of ['.touch','.click','.play-pulse']) assert.ok(steps.includes(control));
  assert.ok(readFileSync('reels/assets/ligacoes/trilha.m4a').equals(readFileSync('video/assets/ligacoes/trilha.m4a')));
});

test('A abertura conserva os vetores do RCA e é independente de campanha e música', async () => {
  const source = read('reels/compositions/connectei.html');
  const mark = read('video/assets/brand/logo/mark.svg');
  for (const [, d] of mark.matchAll(/ d="([^"]+)"/g)) assert.ok(source.includes(d));
  assert.doesNotMatch(source, /<audio|ligacoes|WhatsApp|window.textos/);
  assert.match(source, /logo2\.png/);
  for (const stop of ['start','mid','end']) assert.ok(source.includes('var(--gradient-' + stop + ')'));
  assert.doesNotMatch(read('reels/reels.css'), /#[a-f\d]{3,8}\b/i);
  await import('../scripts/vinheta.mjs');
  for (const [format, width, height] of [['vertical',1080,1920],['horizontal',1920,1080]]) {
    const dir = '.generated/' + format + '/';
    for (const file of ['index.html', 'compositions/connectei.html']) {
      const html = read(dir + file);
      assert.ok(html.includes('data-width="' + width + '" data-height="' + height + '"'));
      assert.ok(html.includes('data-duration="2.033333"'));
      for (const [, path] of html.matchAll(/(?:src|href)="([^"]+)"/g)) assert.ok(statSync(dir + path).size > 0);
    }
  }
});

test('A ligação realizada vira a mesma gravação no chat', () => {
  const desktop = read('reels/compositions/computador.html');
  const note = read('reels/compositions/nota.html');
  const duration = desktop.match(/class="elapsed">(\d+:\d+)</)[1];
  assert.ok(note.includes('Ligação realizada · ' + duration));
  assert.ok(note.includes('/ ' + duration.replace(/^0/, '')));
  assert.match(note, /nota privada\./i);
  assert.match(note, /class="pause"/);
  assert.deepEqual([...note.matchAll(/<b>(0:\d+)<\/b>/g)].map(m => m[1]), ['0:00','0:01','0:02','0:03']);
  const signal = html => html.match(/<div class="signal".*?<\/div>/)[0];
  assert.equal(signal(desktop), signal(note));
  assert.equal(signal(note).match(/<i style/g).length, 29);
  assert.match(read('reels/index.html'), /data-track-index="2" src="art\/gestos.m4a"/);
});

test('A capa usa a tipografia, a marca e a chamada recebida do RCA', () => {
  const cover = read('reels/capa.html');
  assert.match(cover, /data-width="1080" data-height="1920"/);
  for (const asset of ['fonts.css','theme.css','logo3.png','05-atender.png','phone.svg']) assert.ok(cover.includes(asset));
  for (const [, path] of cover.matchAll(/(?:src|href)="([^"]+)"/g)) assert.ok(statSync(join('reels', path)).size > 0);
});

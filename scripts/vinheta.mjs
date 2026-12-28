import {copyFileSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';

// Uma única animação atende a campanha e os dois arquivos independentes.
const source = readFileSync('reels/compositions/connectei.html', 'utf8');
const duration = source.match(/data-duration="([\d.]+)"/)[1];
for (const [name, width, height] of [['vertical',1080,1920], ['horizontal',1920,1080]]) {
  const dest = join('.generated', name);
  mkdirSync(join(dest,'compositions'), {recursive:true});
  mkdirSync(join(dest,'assets/brand/logo'), {recursive:true});
  for (const file of ['theme.css','logo/logo2.png','logo/mark.svg']) {
    copyFileSync('video/assets/brand/' + file, join(dest,'assets/brand',file));
  }
  copyFileSync('node_modules/gsap/dist/gsap.min.js', join(dest,'gsap.min.js'));
  const dimensions = 'data-width="' + width + '" data-height="' + height + '"';
  writeFileSync(join(dest,'compositions/connectei.html'), source.replace(/data-width="\d+" data-height="\d+"/, dimensions));
  writeFileSync(join(dest,'index.html'), `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8"><title>Connectei • Vinheta</title>
  <link rel="stylesheet" href="assets/brand/theme.css">
  <script src="gsap.min.js"></script>
  <style>body{margin:0}.clip{position:absolute;inset:0}</style>
</head>
<body>
  <main data-composition-id="vinheta" ${dimensions} data-start="0" data-duration="${duration}" data-fps="30">
    <div class="clip" id="simbolo" data-composition-id="connectei" data-composition-src="compositions/connectei.html" data-start="0" data-duration="${duration}" data-track-index="0"></div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines.vinheta = gsap.timeline({paused:true});
    </script>
  </main>
</body>
</html>
`);
}

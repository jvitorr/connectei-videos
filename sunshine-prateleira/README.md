# Sunshine & MQP · Brinde de janeiro

[Vídeo final](Sunshine-MQP-Bege-Prateleira.mp4) · 29 s · 1080 × 1920 · 24 fps

![Prateleira do café, três estampas e embalagem bege](Previa.jpg)

A apresentação das xícaras começa aos 15 segundos. O rótulo bege gira para mostrar os dois mascotes. A tampa se abre sobre a foto do brinde embalado e a assinatura Sunshine & MQP encerra o vídeo.

## O que editar

- [Embalagem.blend](blender/Embalagem.blend) contém a câmera, o cenário, os pedestais e o vidro. [Caixa-Bege.blend](blender/Caixa-Bege.blend) fornece a camada da caixa. As texturas estão incorporadas aos dois arquivos.
- [Arte](arte/) reúne o vetor do rótulo e as duas versões da marca. Para mudar a impressão, substitua a textura correspondente no Blender.
- [cor.cjs](cor.cjs) aplica os tons da prateleira ao cenário, com máscaras para vidro e serigrafia. [filme.cjs](filme.cjs) controla a montagem, a aproximação da câmera sobre a caixa e a assinatura. A cor terracota aparece na composição final.
- [montar.py](montar.py) reaproveita do MP4 final os primeiros 15 segundos já montados e o áudio completo. Mantenha esse arquivo na pasta. A exportação grava uma nova cópia em `renders/`.

## Recriar a apresentação

Use Blender 4.5, Node.js 22, Python 3.12, zsh e FFmpeg com libx264 e ffprobe. Rode na pasta `sunshine-prateleira`. Se o executável do Blender estiver fora do PATH, defina a variável `BLENDER` com o caminho completo.

```sh
npm ci
python3.12 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
./preparar.sh
./exportar.sh
```

A preparação renderiza as cenas e as máscaras e interpola os movimentos lentos. Os quadros ficam em `renders/` e podem ser reutilizados ao editar a cor ou a assinatura. Depois de alterar uma cena 3D, mova a pasta `renders/` para outro local antes de rodar a preparação novamente. A exportação também gera uma folha de conferência em `testes/fim.jpg`.

#!/bin/bash
# Gera comparações a partir dos pares de vídeos usados pelo Connectei Lens.
set -eu
base="${1:-../connectei-lens}/assets/video/tecnologias"
make_pair() {
  local dir="$base/$1/portrait"
  # A divisão atravessa a tela de 1,0 a 3,4 s. A régua segue o mesmo cosseno em film.js.
  ffmpeg -hide_banner -loglevel error -y -i "$dir/antes.mp4" -i "$dir/depois.mp4" \
    -filter_complex "[0:v]fps=30,setsar=1[a];[1:v]fps=30,setsar=1[b];[a][b]blend=all_expr='if(lt(X,W*(1-cos(PI*clip((T-1)/2.4,0,1)))/2),B,A)',format=yuv420p" \
    -t 4.4 -c:v libx264 -crf 16 -an -movflags +faststart "lens/assets/$2.mp4"
}
make_pair antirreflexo/janela-close janela
make_pair tratamentos/05-antiestatico poeira
make_pair tratamentos/09-praia praia
make_pair rotacao giro

# Os dois vídeos já trazem a grade de quatro cores na ordem usada pelo app.
ffmpeg -hide_banner -loglevel error -y \
  -ss 2 -i "$base/luzazul/residuais/bloco/portrait.mp4" \
  -ss 0.4 -i "$base/luzazul/residuais/oculos/portrait.mp4" \
  -filter_complex "[0:v]fps=30,trim=end_frame=66,setpts=PTS-STARTPTS[a];[1:v]fps=30,trim=end_frame=66,setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1:a=0,scale=720:1280,format=yuv420p" \
  -c:v libx264 -crf 15 -an -movflags +faststart lens/assets/residuais.mp4

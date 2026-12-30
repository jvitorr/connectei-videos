#!/bin/zsh
set -eu
cd "$(dirname "$0")"
mkdir -p renders/{cenas,giros,intermedios,quadros,mascaras}
blender_bin="${BLENDER:-blender}"
for cena in Embalagem Caixa-Bege; do
  "$blender_bin" --background "blender/$cena.blend" --disable-autoexec --python-exit-code 1 -P blender/renderizar.py
done
"$blender_bin" --background blender/Embalagem.blend --disable-autoexec --python-exit-code 1 -P blender/vidro.py
"${PYTHON:-.venv/bin/python}" blender/movimentos.py

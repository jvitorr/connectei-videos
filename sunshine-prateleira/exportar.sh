#!/bin/zsh
set -e
cd "$(dirname "$0")"
node filme.cjs
"${PYTHON:-.venv/bin/python}" montar.py
orig=Sunshine-MQP-Bege-Prateleira.mp4
f=renders/$orig
ffprobe -v error -show_entries stream=codec_name,duration,nb_frames,width,height,avg_frame_rate,time_base:format=duration,size -of compact "$f"
ffmpeg -v error -xerror -i "$f" -f null -
ffmpeg -v error -y -ss 15 -i "$f" -vf 'fps=2,scale=192:-2,tile=7x4' -q:v 1 -frames:v 1 testes/fim.jpg
for q in "$orig" "$f";do
echo "$q"; ffmpeg -v error -i "$q" -vn -c:a pcm_f32le -f md5 -; ffmpeg -v error -i "$q" -t 15 -an -f md5 -
done

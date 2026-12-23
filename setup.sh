#!/usr/bin/env bash
# Instala o que falta para usar o motor: pacotes e modelo de voz (325 MB).
set -euo pipefail
cd "$(dirname "$0")"
command -v ffmpeg >/dev/null || { echo "Falta o ffmpeg. Instala-o primeiro."; exit 1; }
npm ci
python3 -m pip install -r requirements.txt
M=assets/voice/model.onnx
SHA=651ea8291843a92276a4a003581a215cb07d15e47dde6fcfb1b768f9a1682054
ok(){ [ -f "$1" ] && echo "$SHA  $1" | sha256sum -c --quiet - 2>/dev/null; }
if ! ok "$M"; then
  curl -fL --retry 4 -o "$M.tmp" https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX-timestamped/resolve/main/onnx/model.onnx
  ok "$M.tmp" || { echo "O modelo de voz chegou diferente do esperado."; exit 1; }
  mv "$M.tmp" "$M"
fi
echo "Pronto."

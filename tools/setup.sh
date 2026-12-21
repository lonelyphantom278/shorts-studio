#!/usr/bin/env bash
# One-time setup in a fresh session. Safe to re-run.
set -e
cd "$(dirname "$0")/.."
[ -d node_modules/three ] || npm i --silent --no-audit --no-fund three@0.170.0
python3 -c "import kokoro_onnx, soundfile, playwright, cv2" 2>/dev/null || pip install --break-system-packages -q kokoro-onnx soundfile playwright opencv-python-headless pillow numpy
mkdir -p tools/models
[ -s tools/models/kokoro.onnx ] || curl -sL -o tools/models/kokoro.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
[ -s tools/models/voices.bin ] || curl -sL -o tools/models/voices.bin https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
[ -x "${CHROME:-/usr/bin/google-chrome}" ] || python3 -m playwright install chromium
echo "setup ok"

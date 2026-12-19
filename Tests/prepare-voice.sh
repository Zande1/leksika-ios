#!/bin/bash
set -euo pipefail
mkdir -p Vendor
cd Vendor
base=https://github.com/k2-fsa/sherpa-onnx/releases/download
curl -fLSs --retry 3 "$base/v1.12.20/sherpa-onnx-v1.12.20-ios.tar.bz2" -o ios.tar.bz2
tar xjf ios.tar.bz2
for lib in sherpa-onnx onnxruntime; do
  src=$(find . -path "*/$lib.xcframework/ios-arm64/*.a" | head -1)
  test -n "$src"
  cp "$src" "lib$lib.a"
done
cp "$(find . -name c-api.h | grep sherpa-onnx | head -1)" c-api.h
curl -fLSs --retry 3 "$base/tts-models/kokoro-en-v0_19.tar.bz2" -o model.tar.bz2
tar xjf model.tar.bz2
mv kokoro-en-v0_19 Kokoro
for file in model.onnx tokens.txt voices.bin espeak-ng-data; do test -e "Kokoro/$file"; done

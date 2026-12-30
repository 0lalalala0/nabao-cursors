#!/bin/bash
set -euo pipefail
app="dist/Mac/娜宝指针.app"
bin="$app/Contents/MacOS"
res="$app/Contents/Resources"
mkdir -p "$bin" "$res" work/test
cp src/mac/Info.plist "$app/Contents/"
cp work/app-themes/*.plist "$res/"
node src/mac/icon.mjs
node src/mac/preview.mjs
iconutil -c icns work/NaBao.iconset -o "$res/NaBao.icns"
for tone in Rose Mint; do
 for role in Arrow No Help Hand AppStarting; do
  for f in "work/keyart/$tone/$role-"*.png; do
    suffix="${f##*-}"
    cp "$f" "$res/$tone-$role-$suffix"
  done
 done
done
for arch in arm64 x86_64; do
  clang -Os -arch "$arch" -fobjc-arc -fstack-protector-strong -mmacosx-version-min=12.0 -framework Cocoa -framework ServiceManagement -Wall src/mac/UI.m -o "work/test/NaBao-$arch"
done
lipo -create work/test/NaBao-arm64 work/test/NaBao-x86_64 -output "$bin/NaBao"
codesign --force --sign - --timestamp=none --identifier local.nabao.plushpointers "$app"
codesign -v --deep --strict "$app"
file "$bin/NaBao"
"$bin/NaBao" --check
"$bin/NaBao" --snapshot "$PWD/work/test"

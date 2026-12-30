"""Serialize the cursor components as public Mousecape-format binary plists."""
from pathlib import Path
import plistlib, json
out=Path('dist/Mac'); out.mkdir(parents=True,exist_ok=True)
outapp=Path('work/app-themes'); outapp.mkdir(parents=True,exist_ok=True)
for color in ('Rose','Mint'):
 for size in (32,40,48):
  folder=Path('work/packed')/(color+'-'+str(size))
  model=json.loads((folder/'dict.json').read_text())
  theme={'Author':'NaBao','CapeName':f'娜宝 · {model["color"]} {size}', 'CapeVersion':1.0, 'Cloud':False, 'HiDPI':True, 'Identifier':f'local.nabao.cursor.{color.lower()}.v1.s{size}', 'MinimumVersion':2.0,'Version':2.0}
  variants={}
  for name,entry in model['items'].items():
   sheet=[(folder/p).read_bytes() for p in entry['Representations']]
   entry.update(Representations=sheet)
   for key in ('FrameDuration','HotSpotX','HotSpotY','PointsWide','PointsHigh'):entry[key]=float(entry[key])
   variants[name]=entry
  cape={**theme,'Cursors':{ident:variants[role] for ident,role in model['dict'].items()}}
  if size==40:
   (out/f'NaBao-{color}.cape').write_bytes(plistlib.dumps(cape,fmt=plistlib.FMT_BINARY,sort_keys=False))
  # App uses 1x & 2x on its own, and leaves the system's special 30-frame
  # beach ball intact. The sleeping rabbit marks the application-busy state.
  local={**theme,'Cursors':{key:dict(entry,Representations=entry['Representations'][:2]) for key,entry in cape['Cursors'].items() if key!='com.apple.coregraphics.Wait'}}
  (outapp/f'{color}-{size}.plist').write_bytes(plistlib.dumps(local,fmt=plistlib.FMT_BINARY,sort_keys=False))
  print(color,size,len(cape['Cursors']),'identifiers',len(local['Cursors']),'native app')

from pathlib import Path
import plistlib,struct,zlib,sys,json
root=Path(sys.argv[1]) if len(sys.argv)>1 else Path('dist/Mac')
meta=json.loads(Path('work/packed/roles.json').read_text())
def checkpng(data,w,h):
 assert data[:8]==b'\x89PNG\r\n\x1a\n'
 assert struct.unpack_from('>II',data,16)==(w,h)
 assert list(data[24:26])==[8,6]
 p=8
 blk=[]
 while p<len(data):
  n=int.from_bytes(data[p:p+4],'big')
  assert int.from_bytes(data[p+8+n:p+12+n],'big')==zlib.crc32(data[p+4:p+n+8])
  if data[p+4:p+8]==b'IDAT':blk.append(data[p+8:p+8+n])
  p+=12+n
 assert p==len(data) and data[p-8:p-4]==b'IEND'
 assert len(zlib.decompress(b''.join(blk)))==(4*w+1)*h
total=0
for tone in ['Rose','Mint']:
 file=root/f'NaBao-{tone}.cape'
 app=root/'娜宝指针.app'/'Contents'/'Resources'
 a=plistlib.loads(file.read_bytes()); assert len(a['Cursors'])==44
 assert a['Cursors']['com.apple.coregraphics.Arrow']==a['Cursors']['com.apple.coregraphics.ArrowS']
 assert a['Cursors']['com.apple.coregraphics.IBeam']==a['Cursors']['com.apple.coregraphics.IBeamS']
 for size in (32,40,48):
  subjects=[app/f'{tone}-{size}.plist']+([file] if size==40 else [])
  layout=json.loads(Path(f'work/packed/{tone}-{size}/dict.json').read_text())['dict']
  for f in subjects:
   mc=plistlib.loads(f.read_bytes());count=len(mc['Cursors'])
   assert count==(44 if f.suffix=='.cape' else 43)
   for key,role in layout.items():
    if f.suffix=='.plist' and role=='Wait':continue
    data=mc['Cursors'][key];n=data['FrameCount']
    assert [data['HotSpotX'],data['HotSpotY']]==meta['hotspots'][str(size)][role]
    assert (n==12 and 0.08<data['FrameDuration']<0.09) if role in ('Wait','AppStarting') else n==1
    assert int(data['PointsWide'])==size==int(data['PointsHigh'])
    densities=(1,2,5,10) if n==1 and f.suffix=='.cape' else (1,2)
    assert len(data['Representations'])==len(densities)
    for scale,png in zip(densities,data['Representations']):
     checkpng(png,size*scale,size*n*scale)
     if n==1 and scale<=2: assert png==Path(f'work/samples/{tone}/{role}-{size*scale}-0.png').read_bytes()
     total+=1
   print(f.name,count,'identifiers verified')
print('macOS representations checked:',total)

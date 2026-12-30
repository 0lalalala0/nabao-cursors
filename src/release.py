"""Create portable archives and the local set. Never replace an existing desktop folder."""
from pathlib import Path
import shutil, sys, re, zipfile, hashlib, tempfile, subprocess, os
src = Path('dist').resolve()
out = Path(tempfile.mkdtemp(prefix='ready-',dir='work/test')).resolve()
print(out, flush=True)
ds=Path.home()/'Desktop'/'娜宝鼠标指针'
pack=out/ds.name
pack.mkdir(mode=0o755)
html='试用娜宝.html'
post='娜宝指针预览.png'
guide='使用说明.txt'
app='娜宝指针.app'
(src/post).chmod(0o644)
md=Path('src/guide.md').read_text()
intro, mac, win, roles = md.split('\n## ')
intro=intro.replace('# ','',1)
roles='''五种表情

睁眼微笑　　正常选择　　Arrow.cur
捧脸笑　　　链接选择　　Hand.cur
歪头问号　　帮助选择　　Help.cur
掉眼泪　　　不可用　　　No.cur
抱枕打盹　　后台运行　　AppStarting.ani
抱枕打盹　　忙碌　　　　Wait.ani

文本选择使用 I 形指针，精确选择用十字，调整窗口用双向箭头，点击位置都在中心。这些辅助指针比兔子小巧一些，Mac 上抓取和拖动时会出现肉垫小兔爪。'''
short='''五种表情

正常选择时娜宝睁眼微笑，指向链接时捧脸笑，查看帮助时歪头，遇到不可用的操作时掉泪，后台运行时抱着枕头睡。
文本选择使用 I 形指针，精确选择用十字，调整窗口用双向箭头，点击位置都在中心。这些辅助指针比兔子小巧一些，Mac 上抓取和拖动时会出现肉垫小兔爪。'''
def writeguide(directory,parts,windows=False):
    txt='\n\n'.join(section.strip() for section in parts)+'\n'
    txt=re.sub(r'\[([^\]]+)\]\((https://[^)]+)\)', r'\1（\2）',txt)
    (directory/guide).write_bytes(txt.replace('\n','\r\n').encode('utf-8-sig') if windows else txt.encode('utf-8'))
def cp(source,target):
    target.parent.mkdir(parents=True,exist_ok=True)
    if source.is_dir():
        shutil.copytree(source,target,ignore=shutil.ignore_patterns('.*','__MACOSX'))
    else:
        shutil.copy2(source,target)
def starter(target):
    for name in [post,html]:cp(src/name,target/name)
def checkapp(at):
    assert os.access(at/'Contents/MacOS/NaBao',os.X_OK)
    subprocess.run(['/usr/bin/codesign','--verify','--deep','--strict','--all-architectures',at], check=True)
def files(top):
    return {p.relative_to(top).as_posix():p for p in sorted(top.rglob('*')) if p.is_file() and not p.name.startswith('.')}
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def archive(folder,archivepath):
    original=files(folder)
    archivepath.parent.mkdir(exist_ok=True,parents=True)
    with zipfile.ZipFile(archivepath,'x',compression=zipfile.ZIP_DEFLATED,compresslevel=7) as fp:
        for rel,source in original.items():
            fp.write(source,folder.name+'/'+rel)
    with zipfile.ZipFile(archivepath) as fp:
        assert fp.testzip() is None
        for i in fp.infolist():
            assert not i.filename.startswith('/') and '..' not in i.filename.split('/')
            if i.filename.endswith('/MacOS/NaBao'):assert i.external_attr>>16&0o111
    verify=out/'unzipped'
    verify.mkdir(exist_ok=True)
    subprocess.run(['/usr/bin/ditto','-x','-k',archivepath,verify],check=True)
    copy=files(verify/folder.name)
    assert set(copy)==set(original),(set(copy)^set(original))
    assert all(sha(copy[k])==sha(original[k]) for k in original)
    if (folder/app).is_dir():checkapp(verify/folder.name/app)
    if (folder/'Install.cmd').is_file():
        subprocess.run(['node','src/checkwin.mjs',verify/folder.name],check=True)
    print(archivepath.name,len(copy),'files match,',archivepath.stat().st_size,'bytes',flush=True)
macdir=out/'NaBao-Mac'
windir=out/'NaBao-Windows'
cp(src/'Mac'/app,macdir/app)
for cape in (src/'Mac').glob('*.cape'):cp(cape,macdir/'Mousecape'/cape.name)
cp(src/'Windows',windir)
starter(macdir)
starter(windir)
writeguide(macdir,[intro,mac,short])
writeguide(windir,[intro,win,roles],True)
archive(macdir,pack/'更多文件'/'NaBao-Mac.zip')
archive(windir,pack/'NaBao-Windows.zip')
starter(pack)
cp(src/'Mac'/app,pack/app)
cp(macdir/'Mousecape',pack/'更多文件'/'Mousecape')
cp(src/'Assets',pack/'更多文件'/'透明PNG')
benefit='''文件位置

Mac 直接打开同一文件夹里的「娜宝指针.app」。给 Windows 电脑传「NaBao-Windows.zip」即可。
「更多文件」里有 Mac 压缩包、可选的 Mousecape 主题，以及两套 512 像素的透明 PNG。Rose 是樱花粉，Mint 是薄荷青。'''
writeguide(pack,[intro,benefit,mac,win,roles])
checkapp(pack/app)
subprocess.run([pack/app/'Contents/MacOS/NaBao','--check'],check=True)
if '--desktop' in sys.argv:
    assert not ds.exists() and not ds.is_symlink()
    cp(pack,ds)
    uploaded=files(ds)
    original=files(pack)
    assert all(sha(uploaded[k])==sha(original[k])for k in original)
    checkapp(ds/app)
    print('Desktop verified',len(original),'files in',ds,flush=True)
Path('work/latest-release.txt').write_text(str(out))

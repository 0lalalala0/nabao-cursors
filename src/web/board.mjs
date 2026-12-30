import fs from 'node:fs';
const uri=file=>'data:image/png;base64,'+fs.readFileSync(file).toString('base64');
let text=fs.readFileSync('src/web/poster.html','utf-8').split('<script>')[0];
let top=['Arrow','Hand','Help','No','AppStarting'].map((key,i)=>'<figure><img src="'+uri('dist/Assets/Rose/'+key+'.png')+'"><figcaption>'+['正常选择','悬停链接','查看帮助','不可操作','后台运行'][i]+'</figcaption></figure>').join('');
let aux=['Arrow','Hand','Wait','IBeam','Crosshair','SizeWE','SizeAll','NWPen','Grab','ZoomIn'].map(key=>'<img src="'+uri('work/samples/Mint/'+key+'-256-0.png')+'">').join('');
text=text.replace('id="poses">','id="poses">'+top).replace('class="samples">','class="samples">'+aux)+'</body></html>';
fs.writeFileSync('work/show.html',text);

// Ship the checked-in poster, and keep the generated HTML for a new capture.
fs.copyFileSync('docs/preview.png','dist/娜宝指针预览.png');

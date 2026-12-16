function scanner(){return `<section class="box practice"><small>Image laboratory · local processing</small><h2>Scan for face-like patterns</h2><p>Try the built-in illustration or choose a photo you have permission to use. Images stay in this browser. This contrast heuristic is designed for upright, front-facing patterns. It can miss real faces and highlight unrelated objects. Scores are feature contrasts, never identity or calibrated probability.</p><div class="layout"><div><canvas id="imageResult" width="600" height="360" aria-label="Scanning image with selected candidate regions"></canvas><div class="row"><button onclick="sweep()">Scan</button><button onclick="clearInterval(scanTimer)">Pause</button><button onclick="scanStep()">Step</button><button onclick="scanIndex=0;drawPhotos()">Show all</button></div></div><div><input aria-label="Choose local photo" type="file" accept="image/jpeg,image/png,image/webp" id="photoFile" onchange="loadPhoto(this)"><button onclick="samplePhoto()">Reset illustration</button><label>Minimum width <output id="sizeText"></output><input type="range" min="40" max="160" step="10" id="sizePhoto" value="80" oninput="scanPhoto()"></label><label>Score cutoff <output id="levelText"></output><input type="range" id="levelPhoto" min="0.02" max=".5" step=".01" value=".4" oninput="scanPhoto()"></label><div id="photoStats" class="result"></div></div></div><details><summary>How candidates are selected</summary><p>Convert pixels to luminance and sum rectangular regions with an integral image. Slide a square at three widths. Compare both eye bands with cheeks, the central bridge with the eyes and the mouth with the cheeks. Score = (0.55 × cheek–eye contrast + 0.25 × bridge–eye contrast + 0.20 × cheek–mouth contrast − 0.35 × eye asymmetry) / 255, clipped to [0,1]. Sort above-cutoff boxes by score, then remove boxes with IoU above 0.35 against an earlier retained box. Show up to 12. Gold outlines indicate the current scan window.</p></details></section>`}
let photoBase,scanTimer,scanIndex=0,windows=[],kept=[],hits=0;
function samplePhoto(){
 $('photoFile').value='';photoBase=document.createElement('canvas');photoBase.width=600;photoBase.height=360;
 let c=photoBase.getContext('2d');c.fillStyle='#142740';c.fillRect(0,0,600,360);
 for(let [x,y,w] of [[60,70,160],[290,160,120],[465,55,80]]){
 c.fillStyle='#b4e8da';c.beginPath();c.ellipse(x+w*.5,y+w*.5,w*.46,w*.5,0,0,7);c.fill();c.fillStyle='#152538';
 for(let u of [.19,.59])c.fillRect(x+u*w,y+.27*w,w*.22,w*.12);
 c.fillRect(x+.32*w,y+.69*w,.36*w,.09*w)}
 scanPhoto()}
async function loadPhoto(input){
 let file=input.files[0];if(!file)return;
 try{if(file.size>10000000||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error();
 let img=await createImageBitmap(file);if(!$('photoFile')||input.files[0]!==file){img.close();return}
 let scale=Math.min(600/img.width,450/img.height);
 photoBase=document.createElement('canvas');photoBase.width=Math.max(1,Math.round(img.width*scale));photoBase.height=Math.max(1,Math.round(img.height*scale));
 photoBase.getContext('2d').drawImage(img,0,0,photoBase.width,photoBase.height);img.close();scanPhoto()}
 catch{if($('photoStats'))$('photoStats').textContent='Choose a valid JPEG, PNG or WebP up to 10 MB.'}}
function scanPhoto(){
 clearInterval(scanTimer);scanIndex=0;let b=photoBase,w=b.width,h=b.height,raw=b.getContext('2d').getImageData(0,0,w,h).data,W=w+1,I=new Float64Array(W*(h+1));
 for(let y=0;y<h;y++){let line=0;for(let x=0;x<w;x++){let z=4*(y*w+x);line+=.299*raw[z]+.587*raw[z+1]+.114*raw[z+2];I[(y+1)*W+x+1]=I[y*W+x+1]+line}}
 let size=+$('sizePhoto').value,cut=+$('levelPhoto').value;
 $('sizeText').textContent=size+' px';$('levelText').textContent=cut.toFixed(2);
 windows=[];kept=[];
 for(let l of [size,Math.round(1.5*size),size*2]){
 let step=Math.max(4,Math.round(l/12));
 for(let y=0;y<=h-l;y+=step)for(let x=0;x<=w-l;x+=step){
 function rect(a,b,c,d){let i=x+Math.round(a*l),j=y+Math.round(b*l),u=x+Math.round(c*l),v=y+Math.round(d*l);return (I[v*W+u]-I[v*W+i]-I[j*W+u]+I[j*W+i])/((u-i)*(v-j))}
 let left=rect(.18,.26,.41,.4),right=rect(.59,.26,.82,.4),eyes=(left+right)/2,cheeks=rect(.19,.44,.81,.62),bridge=rect(.44,.27,.56,.4),mouth=rect(.31,.68,.69,.8);
 let score=clamp((.55*(cheeks-eyes)+.25*(bridge-eyes)+.2*(cheeks-mouth)-.35*Math.abs(left-right))/255,0,1);windows.push({x,y,l,score})}}
 let pool=windows.filter(o=>o.score>=cut).sort((a,b)=>b.score-a.score);hits=pool.length;
 for(let a of pool){if(kept.every(b=>{let overlap=['x','y'].reduce((s,j)=>s*Math.max(0,Math.min(a[j]+a.l,b[j]+b.l)-Math.max(a[j],b[j])),1);return overlap/(a.l*a.l+b.l*b.l-overlap)<=.35}))kept.push(a)}
 drawPhotos()}
function drawPhotos(){
 let canvas=$('imageResult');if(!canvas)return;let c=canvas.getContext('2d');canvas.width=photoBase.width;canvas.height=photoBase.height;c.drawImage(photoBase,0,0);
 function outline({x,y,l,score},color){c.lineWidth=2;c.strokeStyle=color;c.strokeRect(x+1,y+1,l-2,l-2);c.fillStyle='#071526';c.fillRect(x+2,y+2,39,17);c.font='13px monospace';c.fillStyle=color;c.fillText(score.toFixed(2),x+4,y+15)}
 if(scanIndex)outline(windows[scanIndex-1],'#ffdb75');else kept.slice(0,12).forEach(o=>outline(o,'#58f8c1'));
 $('photoStats').textContent=!windows.length?'No window fits. Reduce the minimum width.':scanIndex?'Candidate '+scanIndex+' of '+windows.length+' · score '+fmt(windows[scanIndex-1].score):windows.length+' windows · '+hits+' above cutoff · '+kept.length+' retained · '+Math.min(12,kept.length)+' shown'}
function scanStep(){clearInterval(scanTimer);if(windows.length){scanIndex=(scanIndex+1)%(windows.length+1);drawPhotos()}}
function sweep(){clearInterval(scanTimer);if(!windows.length)return;scanTimer=setInterval(()=>{scanIndex+=Math.max(1,Math.ceil(windows.length/190));if(scanIndex>windows.length){scanIndex=0;clearInterval(scanTimer)}drawPhotos()},55)}
function csvStudio(){return `<section class="banner"><small>Data laboratory · local CSV</small><h3>From raw sales to a forecast</h3><p>Choose a UTF-8 comma-separated CSV with a header row and one observation per row, ordered oldest first. Select a numeric column. Blanks, NA, null and N/A are treated as missing. No upload leaves your device.</p><div class="row"><input type="file" id="csvIn" accept=".csv,text/csv" aria-label="Choose CSV" onchange="readLocal(this)"><button onclick="demoCSV()">Use sample sales</button><label>Column <select id="chooseField" onchange="analyze()"></select></label></div><div id="csvBody"></div></section>`}
let sheet=[];
function demoCSV(){$('csvIn').value='';parseSheet('Week,Sales\n1,21\n2,24\n3,NA\n4,27\n5,30\n6,35\n7,32\n8,38\n9,41\n10,43',1)}
async function readLocal(input){let file=input.files[0];if(!file)return;try{if(file.size>1500000)throw Error('Maximum file size is 1.5 MB.');let t=await file.text();if(input.isConnected)parseSheet(t,0)}catch(e){if(input.isConnected){$('chooseField').replaceChildren();$('csvBody').textContent=e.message}}}
function parseSheet(text,field){
 let rows=[],row=[],v='',inside=false;
 for(let j=0;j<text.length;j++){let char=text[j];if(char==='"'){if(inside&&text[j+1]==='"'){v+='"';j++}else inside=!inside}
 else if(!inside&&(char===','||char==='\n'||char==='\r')){row.push(v.trim());v='';if(char!==','){if(char==='\r'&&text[j+1]==='\n')j++;rows.push(row);row=[]}}
 else v+=char}
 if(v||row.length)rows.push([...row,v.trim()]);
 if(inside||rows.length<6||rows.length>10001||rows[0].length>100||rows.some(a=>a.length!==rows[0].length))throw Error('Use 5–10,000 data rows with matching columns, up to 100 fields, and balanced quotes.');
 sheet=rows;let select=$('chooseField');select.replaceChildren();rows[0].forEach((v,i)=>select.add(new Option(v||'Column '+(i+1),i)));select.selectedIndex=field;analyze()}
function analyze(){
 let i=$('chooseField').selectedIndex,raw=sheet.slice(1).map(r=>r[i]),a=raw.map(v=>/^(NA|N\/A|null)?$/i.test(v)?null:Number(v)),n=Math.floor(.8*a.length),valid=a.slice(0,n).filter(v=>v!==null);
 let out=$('csvBody');if(!valid.length||a.some(v=>v!==null&&(!Number.isFinite(v)||Math.abs(v)>1e12))){out.textContent='Choose a numeric column with training observations and magnitudes below 10¹².';return}
 let mu=avg(valid),x=a.map(v=>v??mu),sd=Math.sqrt(avg(x.slice(0,n).map(v=>(v-mu)**2))),z=x.map(v=>(v-mu)/(sd||1));
 function trend(data){let h=(data.length-1)/2,m=avg(data),b=sum(data.map((v,j)=>(j-h)*(v-m)))/sum(data.map((v,j)=>(j-h)**2));return t=>m+b*(t-h)}
 let pred=trend(x.slice(0,n)),errors=seq(a.length).filter(j=>j>=n&&a[j]!==null),mae=f=>errors.length?fmt(avg(errors.map(j=>Math.abs(f(j)-a[j])))):'No observed test values';
 let forecasts=x.map((_,j)=>pred(j)),lo=Math.min(...x,...forecasts),hi=Math.max(...x,...forecasts),X=j=>20+j*560/(a.length-1),Y=v=>154-130*(v-lo)/(hi-lo||1);
 out.innerHTML=`<div class="result">${a.length} rows · ${a.filter(v=>v===null).length} missing · training mean ${fmt(mu)} · SD ${fmt(sd)}</div><svg viewBox="0 0 600 184" width="720" role="img" aria-label="Cleaned series and fitted trend, vertical test split"><path d="M${X(n-.5)} 10V162" stroke="#d8e4ff" stroke-dasharray="4 4"/><polyline points="${x.map((v,j)=>X(j)+','+Y(v)).join(' ')}" fill="none" stroke="#63e7d8" stroke-width="2"/><path d="M20 ${Y(pred(0))} L580 ${Y(pred(a.length-1))}" stroke="#ffc478" stroke-width="2"/><g fill="#e8f5ff" font-size="12"><text x="20" y="178">Training · ${n} rows</text><text x="500" y="178">Test</text></g></svg><p>Mint shows the mean-filled series. Gold shows a trend fitted on the first ${n} rows. Mean absolute error on ${errors.length} observed test rows is <b>${mae(pred)}</b> versus <b>${mae(()=>x[n-1])}</b> for repeating the last training value. The last 20% is rounded up. Missing targets are excluded.</p><p>Next period after refitting on the complete filled series · <b>${fmt(trend(x)(x.length))}</b>. Training-only mean filling can hide variation. Trend assumes evenly spaced periods and does not account for seasonality.</p><button id="exportClean">Export cleaned data and predictions</button>`;
 $('exportClean').onclick=()=>saveText('series-analysis.csv',['row,split,observed,filled,standardized,training_trend',...x.map((v,j)=>[j+1,j<n?'train':'test',a[j]??'',v,z[j],forecasts[j]])].join('\n'))}

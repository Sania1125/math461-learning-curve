function showTrace(){
 let el=$('visualTrace');if(!el)return;el.innerHTML='';
 if(id===10||id===11){
 let history=model.curve,top=Math.max(...history,1e-8);
 el.innerHTML=`<svg viewBox="0 0 440 92" aria-label="Training loss by iteration"><text x="6" y="15" fill="#a1bedc" font-size="12">Training ${id===10?'MSE':'cross-entropy'} · ${fmt(history[0])} → ${fmt(history.at(-1))}</text><path d="M10 23V72H422" stroke="#456182" fill="none"/><polyline points="${history.map((v,j)=>[10+410*j/maxFrame(),72-v/top*47]).join(' ')}" stroke="#71ead5" stroke-width="2.5" fill="none"/><text x="10" y="88" fill="#a1bedc" font-size="11">0</text><text x="342" y="88" fill="#a1bedc" font-size="11">${maxFrame()} updates</text></svg>`
 }
 if(id===13){
 let root=model.roots[0],shapes='';
 function node(tree,x,y,space,level){
  if(!tree)return;
  if(tree.children&&level<2)tree.children.forEach((child,j)=>{let xx=x+(j?1:-1)*space;
  shapes+=`<path d="M${x} ${y} L${xx} ${y+54}" stroke="#4f7994" stroke-width="2"/>`;node(child,xx,y+54,space/2,level+1)});
  let txt=tree.children?'x'+(tree.axis+1)+' < '+tree.cut.toFixed(2):'p='+tree().toFixed(2);
  shapes+=`<rect x="${x-55}" y="${y-15}" width="110" height="30" rx="9" fill="#122d43" stroke="${tree.children?'#88b8ff':'#6eebd1'}"/><text x="${x}" y="${y+5}" fill="#eefbff" text-anchor="middle" font-size="15">${esc(txt)}</text>`
 }
 node(root,240,20,120,0);el.innerHTML='<svg viewBox="0 0 480 150" aria-label="Tree split rules">'+shapes+'</svg><p>First three levels · true goes left, false goes right. Leaf p is the class 1 fraction.</p>'
 }
 if(id===14){let v=model.roots.map(t=>+(t(.5,-.5)>=.5));el.innerHTML='<p>Individual votes at (0.5, −0.5) · '+sum(v)+' of '+v.length+' positive</p>'+v.map(z=>'<span style="display:inline-block;margin:2px;border-radius:4px;padding:2px 8px;background:'+palette[z]+';color:#08182e">'+z+'</span>').join('')}
}
function inspectPoint(e){
 if(three||id===18||hero||!$('readout'))return;
 let r=$('plot').getBoundingClientRect(),s=Math.min(r.width,r.height)/5.2,x=(e.clientX-r.left-r.width/2)/s,y=(r.top+r.height/2-e.clientY)/s;
 let [a,b]=id===16?['map 1','map 2']:id===10?['x₁','adjusted target']:['x₁','x₂'];
 let detail=model.kind==='class'?' · '+(id===12?'score':'p₁ / vote')+' '+fmt(model.f(x,y)):id===10?' · fitted at x₂=0 '+fmt(model.f(x,0)):id===15?' · PC1 '+fmt(model.f(x,y)):id===17?' · center distance '+fmt(model.f(x,y)):'';
 $('readout').textContent=a+' '+fmt(x)+' · '+b+' '+fmt(y)+detail}
function helpAxes(){
 if(!$('readout'))return;if(three&&id===12&&params.kernel==='Radius lift'){$('readout').textContent='z = (x₁² + x₂²) / 2 − 1 · blue lift, gold decision plane';return}
 $('readout').textContent=id===18?'Box number follows the scan order.':!three?'Point to the chart for coordinates.':[
 'Height = 2 × vote share − 1.','Height = 2 × posterior − 1.','Height = fitted target. Orange lines show residuals.','Height = 2p − 1. The cutoff changes class color.','Height = decision score clipped to ±2.','Height = 2 × leaf fraction − 1.','Height = 2 × vote share − 1.','Height = first principal component score.','Original coordinates (x₁, x₂, x₃). Switch to 2D for the map.','Height = distance to nearest center.'][id-8]}

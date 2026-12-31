'use strict';
const {films,imgs}=DATA;
const publicBase='https://jakob52123.github.io/day03-aigc-ad-picker/';
const streamedURL = f => DATA.mode==='web'&&location.protocol==='file:' ? new URL(f.file, publicBase).href : f.file;
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const pages=[10,11,12,13,14,15,16,18],selectable=[10,13,14,15,16,18],slots=['A','B'];
const P={10:'转化型广告',11:'三帧拆解',12:'形式总览',13:'产品展示',14:'卖点直推',15:'体验分享',16:'剧情演绎',18:'UGC 风格广告'};
const tips={11:'跟随第 10 页左框',12:'表现形式目录'};
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fmt=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+(t%60).toFixed(2).padStart(5,'0'),img=path=>imgs[path]||path;
const items=(p,k)=>films.filter(f=>f.page===p&&f.code[0]===k),get=(p,c)=>films.find(f=>f.page===p&&f.code===c);
const picks={},view={},key=p=>'d03_shortlist_lecturer_p'+p+'_r1',current=(p,k)=>get(p,view[p][k]),saved=(p,k)=>get(p,picks[p][k]);
const emptyText={11:'跟随 P10',12:'目录'},now=()=>selectable.reduce((sum,p)=>sum+slots.filter(k=>saved(p,k)).length,0);
const loc=(p,k)=>(p===10?(k==='A'?'左框 · 下单':'右框 · 其他转化'):(k==='A'?'右侧第一框 · 国内':'右侧第二框 · 海外'));
const heat=f=>f.heatText||(f.likeText+' 赞');
const nameOnly=f=>f.name.split('｜')[0];
const goBy=(p,d)=>pages[pages.indexOf(p)+d];

let n=10,flash,backup=false,mode='';
function read(p,init=true){
 let d={};try{
  const old=localStorage.getItem(key(p));d=JSON.parse(old||'{}')||{};
  if(p===10){
    const actual={};
    for(const id of Object.values(d)){const f=films.find(c=>c.page===10&&c.id===id);if(f)actual[f.code[0]]=id}
    d=actual;
  }
 }catch{}
 picks[p]={};if(init)view[p]={};
 for(const k of slots){const hit=items(p,k).find(f=>f.id===d[k]);if(hit)picks[p][k]=hit.code;if(init)view[p][k]=picks[p][k]||items(p,k)[0].code}
}
for(const p of selectable)read(p);
const stop=except=>$$('video').forEach(v=>{if(v!==except)v.pause()});
document.addEventListener('play',e=>{if(e.target.tagName==='VIDEO')stop(e.target)},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
function tell(t){$('#message').textContent=t;clearTimeout(flash);flash=setTimeout(()=>$('#message').textContent='',2300)}
function video(f) {
  return '<div class="film-player" data-key="'+f.id+'"><video controls playsinline preload="metadata"  aria-label="'+esc(f.name)+'" poster="'+img(f.pic)+'" src="'+esc(streamedURL(f))+'"></video>'+
    '<button class="start-film" aria-label="播放 '+esc(f.name)+'" title="播放"><img class="posterwash" src="'+img(f.pic)+'" alt=""><img class="poster" src="'+img(f.pic)+'" alt=""><span class="disc"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.8v16.4c0 .9 1 1.4 1.8 1l13.1-8.3c.7-.4.7-1.4 0-1.8L7.8 2.8c-.8-.5-1.8.1-1.8 1z"/></svg></span><span class="duration">'+f.time+'</span></button>'+
    '<span class="loading-film" role="status">正在加载…</span><div class="play-error" role="alert">视频未加载完成<button class="retry-film">重新播放</button>'+
    '<a href="'+esc(f.origin)+'" target="_blank" rel="noopener noreferrer">查看原帖 ↗</a></div></div>';
}
function play(v,t) {
  if(!v)return;
  stop(v);
  const wrap=v.closest('.film-player');
  if(v.error){wrap.classList.remove('failed');v.load()}
  // Play in the click handler so mobile browsers retain the user's gesture.
  if(t!=null) {
    if(v.readyState>0 || t===0) v.currentTime=t;
    else v.addEventListener('loadedmetadata',()=>{if(v.isConnected)v.currentTime=t},{once:true});
  }
  const promise=v.play();
  if(promise)promise.catch(error=>{
    if(!v.isConnected||error.name==='AbortError')return;
    wrap.classList.remove('buffering');
    if(error.name==='NotAllowedError'){wrap.classList.remove('started');return}
    wrap.classList.add('failed');
  });
}
document.addEventListener('click',e=>{
  const start=e.target.closest('.start-film,.retry-film');
  if(start)play(start.closest('.film-player').querySelector('video'),0);
});
for(const event of ['play','playing','waiting','canplay','ended','pause','error']) {
  document.addEventListener(event, e=>{
    const v=e.target;
    if(v.tagName!=='VIDEO')return;
    const wrap=v.closest('.film-player');
    if(!wrap)return;
    if(event==='playing'||event==='play')wrap.classList.add('started');
    if(event==='ended')wrap.classList.remove('started');
    if(event==='waiting'&&!v.paused)wrap.classList.add('buffering');
    if(['playing','canplay','ended','pause','error'].includes(event))wrap.classList.remove('buffering');
    if(event==='error')wrap.classList.add('failed');
    if(event==='playing')wrap.classList.remove('failed');
  },true);
}
const copybook={
13:['用镜头展现产品的外观和材质，<br>演示它的功能和使用效果。','产品是画面的主角，注重细节和质感。'],
14:['通过口播、旁白或字幕，<br>直接告诉观众产品好在哪儿，<br>能带来什么好处。','开门见山，卖点突出，信息密度高。'],
15:['从使用者的角度出发，<br>结合具体的使用场景，<br>分享自己的经历和感受。','用具体的生活细节，带来真实感和代入感。'],
16:['以人物的经历为线索，<br>通过故事情节吸引观众。','把产品卖点或品牌理念融入人物的行动和选择。']};
const coord={10:[[19,53,158,89],[182,53,158,89]],11:[[19,53,104,89],[128,53,103,89],[236,53,104,89]],portrait:[[182,29,76,135],[264,29,76,135]]};
const style=(x,y,w,h)=>'left:'+100*x/360+'%;top:'+100*y/202+'%;'+(w?'width:'+100*w/360+'%;':'')+(h?'height:'+100*h/202+'%;':'');
function nav(){
  $('#list').textContent='已选 '+now()+' / 12';
  $('#list').setAttribute('aria-label','已选清单 '+now()+' / 12');
  $('#pages').innerHTML=pages.map(p=>{
    const count=picks[p]?slots.filter(k=>saved(p,k)).length:0;
    const progress=count===2?' ✓':count===1?' •':'';
    return '<button data-page="'+p+'"'+(n===p?' class="active" aria-current="page"':'')+'><span>'+p+'</span>'+P[p]+'<i>'+progress+'</i></button>';
  }).join('');
  const on=$('#pages .active'),bar=$('#pages');
  if(on && bar.scrollWidth>bar.clientWidth)bar.scrollLeft=Math.max(0,on.offsetLeft-bar.offsetLeft-(bar.clientWidth-on.offsetWidth)/2);
  $('#prev').disabled=n===pages[0];$('#next').disabled=n===pages.at(-1);
}
function focusFilm(side){
  const el=$('#slot'+side);if(!el)return;
  const box=el.getBoundingClientRect();
  if(box.top<0||box.bottom>window.innerHeight)el.scrollIntoView({block:'center'});
}
function shot(p,k){
  const f=current(p,k);
  const pos=(coord[p]||coord.portrait)[k==='A'?0:1];
  return '<div class="slot film-slot" id="slot'+k+'" style="'+style(...pos)+'">'+video(f)+'</div>';
}
function still(c,i){
  const [time,pic,cap]=c.frames[i];
  return '<button class="slot still" style="'+style(...coord[11][i])+'" data-watch="'+esc(c.id)+'" data-seek="'+time+'" aria-label="回放 '+esc(cap)+'">'+
          '<img class="posterwash" src="'+img(pic)+'" alt=""><img class="poster" src="'+img(pic)+'" alt="'+esc(cap)+'"><span class="duration">'+fmt(time)+'</span></button>';
}
function slide(p){
  const section=p<=11?'1.2　商业广告的类型':p<=16?'1.3　常见的表现形式':'拓展　广告行业名词';
  const tabs=p>=13&&p<=16?[13,14,15,16].map(x=>x===p?'<b>'+P[x]+'</b>':P[x]).join('　/　')+'　':'';
  const head='<div class="shead"><em>'+section+'</em><small>'+tabs+p+' / 50</small></div>';
  let body='',foot='';
  if(p===10){
    body='<div class="sbody"><strong>转化型</strong>广告</div>'+slots.map((k,i)=>shot(p,k)+'<div class="scap" style="left:'+coord[10][i][0]/3.6+'%">广告'+['一','二'][i]+'</div>').join('');
    foot='看完这两条广告，商家分别希望你做什么？';
  }else if(p===11){
    const c=current(10,'A');
    body='<div class="sbody">这条广告是<i>怎么说服你</i>的？</div>'+['什么吸引了你？','为什么值得买？','想买，去哪儿买？'].map((t,i)=>still(c,i)+'<div class="scap ind" style="left:'+coord[p][i][0]/3.6+'%"><code>0'+(i+1)+'</code>'+t+'</div>').join('');
    foot='如果你是编导，你会给这条广告加一句什么话？';
  }else if(p===12){
    body='<div class="sbody">商业广告的四种<i>常见表现形式</i></div>'+['用画面呈现产品本身和使用效果','直接讲清产品的好处','从使用者的角度讲经历和感受','通过人物和故事传递广告信息'].map((v,i)=>'<button class="sitem" data-page="'+(13+i)+'" style="top:'+(29+i*12.86)+'%"><code>0'+(i+1)+'</code><b>'+P[13+i]+'</b>'+v+'</button>').join('');
    foot='同一条广告可以同时运用多种表现手法。';
  }else{
    if(p===18){
      body='<div class="sbody ugc">什么是 UGC 广告？</div><div class="ssub" style="top:30.1%"><span>User-Generated Content</span>　用户生成内容</div><div class="ssub" style="top:41.2%"><b>把分享变成广告</b><p>用户把自己的视频发到网上，<br>品牌取得授权后，用它做广告。</p></div><div class="ssub" style="top:62.4%"><b>把广告拍得像分享</b><p>编导借鉴用户日常分享的口吻和拍法，<br>制作 UGC 风格广告。</p></div>';
      foot='UGC 说的是“谁创作的”，体验分享说的是“怎么表达的”。';
    }else{
      body='<div class="snum">0'+(p-12)+'</div><div class="sbody big">'+P[p]+'</div><div class="sinfo">'+copybook[p][0]+'</div>';
      foot='<small>特点</small>'+copybook[p][1];
    }
    body+=slots.map(k=>shot(p,k)).join('');
  }
  return '<div class="stage" data-slide="'+p+'"><div class="slide">'+head+body+'<div class="sfoot">'+foot+'</div></div></div>';
}
function mark(k){
  const el=$('#'+k),sel=saved(n,k),c=current(n,k),on=sel===c;
  if(!el)return;
  const button=el.querySelector('.action');
  button.textContent=on?'✓ 已选 '+c.code:'选这条 '+c.code;
  button.title=on?'取消选择':'确认当前片子';
  button.setAttribute('aria-pressed',String(on));
  const back=el.querySelector('.restore');
  back.hidden=!sel||on;
  back.textContent=sel?'回到 '+sel.code:'';
  el.querySelectorAll('[data-id]').forEach(b=>{
    const chosen=sel?.code===b.dataset.id;b.classList.toggle('yes',chosen);
    b.querySelector('.id').textContent=b.dataset.id+(chosen?' ✓':'');
    b.setAttribute('aria-current',b.dataset.id===c.code?'true':'false');
  });
}
function choose(k){
  const c=current(n,k),remove=saved(n,k)===c;
  if(remove)delete picks[n][k];else picks[n][k]=c.code;
  try{localStorage.setItem(key(n),JSON.stringify(Object.fromEntries(slots.map(z=>[z,saved(n,z)?.id]))));backup=false}catch{backup=true}
  mark(k);nav();tell(backup?'请导出片单保存结果':(remove?'已取消 ':'已选 ' )+'P'+n+' · '+c.code+' '+nameOnly(c));
}
function swap(k,code,autoplay=true){
  if(!get(n,code)||code[0]!==k)return;
  stop();const old=current(n,k);view[n][k]=code;
  const box=$('#slot'+k);
  if(old!==current(n,k)){box.innerHTML=video(current(n,k));dock(k)}
  if(autoplay){play(box.querySelector('video'),0);focusFilm(k)}
}
function dock(k){
  const panel=$('#'+k),f=current(n,k);
  const label=n===10?(k==='A'?'下单':'其他转化'):(k==='A'?'国内':'海外');
  const side=k==='A'?'左':'右';
  const cards=items(n,k).map(c=>'<button class="option" data-id="'+c.code+'" aria-label="播放 '+c.code+' '+esc(c.name)+'" title="'+esc(c.name)+' · '+c.time+' · '+esc(c.strength)+'"><img src="'+img(c.pic)+'" alt=""><span class="desc"><b>'+esc(nameOnly(c))+'</b><span class="meta"><span class="id">'+c.code+'</span><span class="liketag">'+esc(heat(c))+'</span></span></span></button>').join('');
  panel.innerHTML='<div class="row"><span class="pos">'+side+' · '+label+'</span><b class="name" title="'+esc(f.name)+'">'+esc(f.name)+'</b>'+
      '<button class="restore" hidden></button><button class="action"></button></div><div class="options">'+cards+'</div>'+
      '<div class="info"><button class="jump" title="'+esc(f.strength)+'">▶ '+esc(f.cta)+' <time>'+fmt(f.cue)+'</time></button><a class="original" href="'+esc(f.origin)+'" target="_blank" rel="noopener noreferrer">'+esc(f.source)+'原帖 ↗</a></div>';
  panel.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>swap(k,b.dataset.id));
  panel.querySelector('.action').onclick=()=>choose(k);
  panel.querySelector('.restore').onclick=()=>{if(saved(n,k))swap(k,saved(n,k).code,false)};
  panel.querySelector('.jump').onclick=()=>{play($('#slot'+k+' video'),f.cue);focusFilm(k)};
  mark(k);
}
function frameBar(){
  const c=current(10,'A');
  return '<section class="framebar"><div><button data-page="10">← 广告一</button><b>'+esc(c.name)+'</b><button class="jump" data-watch="'+c.id+'" data-seek="'+c.cue+'">▶ 揭晓后续</button></div><div>'+c.frames.map(([t,pic,cap],i)=>'<a download="P11-'+c.code+'-'+(i+1)+'.jpg" title="'+esc(cap)+'" href="'+img(pic)+'">存图 '+(i+1)+' ↓</a>').join('')+'</div></section>';
}
function draw(){
  stop();nav();document.title='P'+n+' '+P[n]+' · Day 03 商业广告';
  $('#paper').innerHTML=slide(n);
  if(selectable.includes(n)){
    $('#pool').innerHTML=slots.map(k=>'<section class="col" id="'+k+'"></section>').join('');
    slots.forEach(dock);
  }else $('#pool').innerHTML=n===11?frameBar():'';
}
function go(p){
  if(!pages.includes(p))return;
  if($('#modal').open)$('#modal').close();
  if($('#player').open)$('#player').close();
  n=p;draw();
  if(location.hash!=='#p'+p)location.hash='p'+p;window.scrollTo(0,0);
}
function showList(){
 mode='list';stop();$('#title').textContent='已选清单 · '+now()+' / 12';
 $('#tools').innerHTML='<button id="copy">复制选择</button><button id="export" class="go">导出清单 ↓</button>';
 $('#pan').innerHTML='<div class="listing"><div id="clipboardstatus">'+(backup?'当前浏览器无法持久保存，请导出清单。':'只记录已确认的片子。选完请复制或导出清单，发回给课程制作人。')+'</div>'+pages.map(p=>{
 const st='<button data-page="'+p+'">P'+p+'　'+P[p]+'</button>';
 if(!picks[p])return '<div class="lsrow note">'+st+'<span>'+(p===11?(saved(10,'A')?'跟随 '+saved(10,'A').code+' · '+nameOnly(saved(10,'A'))+'，共三帧':'等待第 10 页左框选片'):tips[p])+'</span></div>';
 return '<div class="lsrow">'+st+slots.map(k=>{const c=saved(p,k);return '<button data-back="'+p+k+'" class="film '+(c?'':'empty')+'">'+(c?'<img src="'+img(c.pic)+'" alt=""><div><b>'+c.code+'　'+esc(c.name)+'</b><small>'+loc(p,k)+' · '+c.time+'</small></div>':loc(p,k)+'　＋ 去选片')+'</button>'}).join('')+'</div>'
 }).join('')+'<textarea id="exporttext" readonly hidden></textarea></div>';
 if(!$('#modal').open)$('#modal').showModal()
}
function output(){
 const lines=['Day 03 · 讲师选片回执　'+now()+' / 12','未确认的位置标记为待选。'];
 for(const p of selectable){
 lines.push('','P'+p+'　'+P[p]);for(const k of slots){const c=saved(p,k);lines.push(loc(p,k)+'　'+(c?c.code+'　'+c.name+'　'+c.source+' · '+heat(c):'待选'));if(c)lines.push(c.origin)}
 if(p===10&&saved(p,'A'))lines.push('','P11　三帧拆解',...saved(p,'A').frames.map(([t,f,cap])=>fmt(t)+'　'+cap))}
 return lines.join('\n')
}
function showSources(){
 mode='sources';stop();$('#title').textContent='作品来源 · '+films.length+' 条';
 $('#tools').innerHTML='<button id="csv" class="go">下载来源表 ↓</button>';
 $('#pan').innerHTML='<div class="pageSources"><p>每个位置按热度优先排列（公开点赞优先，官方示例标明出处）。点击片名回到课件，点击平台到原帖观看。数据核对于 2026-12-31，平台显示的「万」为约数。</p>'+selectable.map(p=>'<div class="sourceSect"><b>P'+p+'　'+P[p]+'</b><small>'+(p===10?'A 下单　/　B 其他转化':'A 国内　/　B 海外')+'</small></div>'+films.filter(f=>f.page===p).map(f=>'<div class="sourceRow"><span class="oid">P'+p+' '+f.code+'</span><img src="'+img(f.pic)+'" alt=""><button data-film="'+p+f.code+'"><b>'+esc(f.name)+'</b><small>'+esc(f.author)+' · '+f.time+'</small></button><span class="hits">'+esc(heat(f))+'</span><a href="'+esc(f.origin)+'" rel="noopener noreferrer" target="_blank">'+esc(f.source)+' ↗</a></div>').join('')).join('')+'</div>';$('#modal').showModal()
}
function sourceFile(){
 const r=[['课件页','类别','位置','编号','片名','分组','平台','作者','赞数（按显示值折算）','作品页热度/出处','时长','关键位置','来源','采集日期'],...films.map(f=>['P'+f.page,P[f.page],loc(f.page,f.code[0]),f.code,f.name,f.market,f.source,f.author,f.likes,heat(f),f.time,fmt(f.cue),f.origin,'2026-12-31'])];
 const txt=r.map(row=>row.map(v=>'"'+String(v).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob(['\ufeff',txt],{type:'text/csv;charset=utf-8'}));a.href=url;a.download='Day03_影片来源.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-film]');if(!b)return;const p=Number(b.dataset.film.slice(0,2)),code=b.dataset.film.slice(2);view[p][code[0]]=code;go(p);focusFilm(code[0])});

async function copy(){const s=output();try{await navigator.clipboard.writeText(s);if(!$('#clipboardstatus'))return;$('#clipboardstatus').textContent='已复制片名、位置和来源，可直接发回'}catch{const el=$('#exporttext');if(!el)return;el.hidden=false;el.value=s;el.select();$('#clipboardstatus').textContent='已选中文字，请按 Ctrl+C 或 ⌘C 复制'}}
function download(){const a=document.createElement('a'),url=URL.createObjectURL(new Blob(['\ufeff',output()],{type:'text/plain;charset=utf-8'}));a.href=url;a.download='Day03_已选片单.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);$('#clipboardstatus').textContent='请把下载的 TXT 清单发回给课程制作人'}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.page)go(+d.page);
  else if(d.back){
    const p=+d.back.slice(0,2),k=d.back[2];if(saved(p,k))view[p][k]=saved(p,k).code;
    go(p);focusFilm(k);
  }else if(d.watch){
    const f=films.find(x=>x.id===d.watch);
    stop();$('#ptitle').textContent=f.name;$('#screen').innerHTML=video(f);
    $('#player').showModal();play($('#screen video'),+d.seek)
  }else if(b.id==='origins')showSources();
  else if(b.id==='csv')sourceFile();
  else if(b.id==='list')showList();
  else if(b.id==='prev')go(goBy(n,-1));
  else if(b.id==='next')go(goBy(n,1));
  else if(b.id==='copy')copy();
  else if(b.id==='export')download();
  else if(b.id==='close')$('#modal').close();
  else if(b.id==='dismiss')$('#player').close();
});
$('#player').onclose=()=>{stop();$('#screen').replaceChildren()};
$('#modal').onclose=()=>{$('#pan').replaceChildren();$('#tools').replaceChildren()};
document.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||e.target.matches('video,input,textarea,select')||$('#player').open||$('#modal').open||document.fullscreenElement)return;
  const step=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
  if(step)go(goBy(n,step));
});
window.addEventListener('storage',e=>{
  for(const p of selectable)if(e.key===key(p)){
    read(p,false);nav();if(p===n)slots.forEach(mark);
    if($('#modal').open&&mode==='list')showList();
  }
});
const pageFromUrl=()=>Number(location.hash.replace(/^#p/i,''));
window.addEventListener('hashchange',()=>{const p=pageFromUrl();if(p!==n&&pages.includes(p))go(p)});
if(pages.includes(pageFromUrl()))n=pageFromUrl();
if(location.protocol==='file:'&&$('#saveHTML'))$('#saveHTML').hidden=true;
draw();

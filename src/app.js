'use strict';
const {films,imgs}=DATA;
const publicBase='https://jakob52123.github.io/day03-aigc-ad-picker/';
const streamedURL = f => location.protocol==='file:' ? new URL(f.file, publicBase).href : f.file;
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const pages=[10,11,12,13,14,15,16,18],selectable=[10,13,14,15,16,18],slots=['A','B'];
const P={10:'转化型广告',11:'三帧拆解',12:'形式总览',13:'产品展示',14:'卖点直推',15:'体验分享',16:'剧情演绎',18:'UGC 风格广告'};
const tips={10:'让学生找出画面里的行动提示。观众看完要买什么、去哪里搜、怎样参加活动？',11:'按第 10 页左片截取。先看三张，再揭晓广告的下一步。',12:'这页是目录，点四种表现形式即可进入对应选片页。',13:'看产品本身。哪一条用画面就能让人感到它的质地、温度或重量？',14:'看卖点多久出现，学生看一遍能不能说出产品的好处。',15:'看使用前后有哪些变化。这里选的是用场景讲体验的 AI 广告。',16:'先停在情节转折前，猜一猜品牌要怎样进入故事。',18:'AI 生成的 UGC 风格样片。留意哪些动作让广告看起来像日常分享。'};
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fmt=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+(t%60).toFixed(2).padStart(5,'0'),img=path=>imgs[path]||path;
const items=(p,k)=>films.filter(f=>f.page===p&&f.code[0]===k),get=(p,c)=>films.find(f=>f.page===p&&f.code===c);
const picks={},view={},key=p=>'d03_shortlist_lecturer_p'+p+'_r1',current=(p,k)=>get(p,view[p][k]),saved=(p,k)=>get(p,picks[p][k]);
const emptyText={11:'跟随 P10',12:'目录'},now=()=>selectable.reduce((sum,p)=>sum+slots.filter(k=>saved(p,k)).length,0);
const loc=(p,k)=>(p===10?(k==='A'?'左框':'右框'):(k==='A'?'右侧第一框 · 国内':'右侧第二框 · 海外'));
const nameOnly=f=>f.name.split('｜')[0],fn=f=>f.file.split('/').at(-1);
const goBy=(p,d)=>pages[pages.indexOf(p)+d];

let n=10,flash,backup=false,project=false,mode='',mockPage=10,previewSaved=false;
function read(p,init=true){
 let d={};try{
  const old=localStorage.getItem(key(p));d=JSON.parse(old||'{}')||{};
 }catch{}
 picks[p]={};if(init)view[p]={};
 for(const k of slots){const hit=items(p,k).find(f=>f.id===d[k]);if(hit)picks[p][k]=hit.code;if(init)view[p][k]=picks[p][k]||items(p,k)[0].code}
}
for(const p of selectable)read(p);
const stop=except=>$$('video').forEach(v=>{if(v!==except)v.pause()});
document.addEventListener('play',e=>{if(e.target.tagName==='VIDEO')stop(e.target)},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
function tell(t){$('#message').textContent=t;clearTimeout(flash);flash=setTimeout(()=>$('#message').textContent='',2300)}
function nav(){
 $('#amount').textContent='AIGC　/　'+films.length+' 条'+' · 在线播放';
 $('#list').textContent='已选清单  '+now()+' / 12';
 $('#pages').innerHTML=pages.map(p=>{
 const done=picks[p]&&slots.filter(k=>saved(p,k)).length;
 return '<button data-page="'+p+'" class="'+(n===p?'active':'')+'" '+(n===p?'aria-current="page"':'')+'><i>P'+p+'<small class="'+(done===2?'filled':'')+'">'+(emptyText[p]||done+'/2')+'</small></i>'+P[p]+'</button>'}).join('');
 const on=$('#pages .active'),box=$('#pages');if(on&&box.scrollWidth>box.clientWidth)box.scrollLeft=Math.max(0,on.offsetLeft-box.offsetLeft-(box.clientWidth-on.offsetWidth)/2);
}
function mark(k){
 const el=$('#'+k);if(!el)return;const sel=saved(n,k),c=current(n,k),is=sel===c;
 const label=el.querySelector('.pending');label.textContent=sel?'✓ 已选 '+sel.code+' · '+nameOnly(sel)+(is?'':' ↩'):'待选 · '+items(n,k).length+' 条';
 label.disabled=!sel||is;label.title=sel&&!is?'回到已选影片':'';
 const a=el.querySelector('.action');a.textContent=is?'✓ 已选 '+c.code+' · 取消':'选这条 '+c.code;a.setAttribute('aria-pressed',String(is));
 el.querySelectorAll('[data-id]').forEach(b=>{const yes=b.dataset.id===sel?.code;b.classList.toggle('yes',yes);b.querySelector('span').textContent=b.dataset.id+(yes?' ✓':'')});
}
function choose(k){
 const c=current(n,k);const remove=saved(n,k)===c;if(remove)delete picks[n][k];else picks[n][k]=c.code;
 try{localStorage.setItem(key(n),JSON.stringify(Object.fromEntries(slots.map(z=>[z,saved(n,z)?.id]))));backup=false}catch{backup=true}
 mark(k);nav();tell(backup?'浏览器未允许本地保存，请导出清单':(remove?'已取消 ':'已保存 ' )+'P'+n+' · '+c.code+'  '+nameOnly(c));
}
function video(f) {
  return '<div class="film-player"><video controls playsinline preload="metadata" aria-label="'+esc(f.name)+'" poster="'+img(f.pic)+'" src="'+esc(streamedURL(f))+'"></video>'+
    '<button class="start-film" aria-label="播放 '+esc(f.name)+'" title="播放"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.8v16.4c0 .9 1 1.4 1.8 1l13.1-8.3c.7-.4.7-1.4 0-1.8L7.8 2.8c-.8-.5-1.8.1-1.8 1z"/></svg></button>'+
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
function swap(k,code,autoplay=true){
 if(!get(n,code)||code[0]!==k)return;
 stop();view[n][k]=code;side(k);if(autoplay)play($('#'+k+' video'),0)
}
function side(k){
 const el=$('#'+k),c=current(n,k),opts=items(n,k),title=n===10?(k==='A'?'到店与下单':'抢购、搜索与抽免单'):(k==='A'?'国内候选':'海外候选');
 el.innerHTML='<div class="row"><h2><span class="label">'+k+' · '+(k==='A'?'左':'右')+'</span>'+title+'</h2><button class="pending"></button></div>'+video(c)+
 '<div class="bar"><div class="name"><b class="filmcode">'+c.code+'</b>'+esc(c.name)+'</div><button class="action"></button></div>'+
 '<div class="info"><span>'+esc(c.sell)+'</span><small class="nums">'+'<b>'+esc(c.likeText)+' 赞</b> · '+esc(c.source)+' · '+c.time+'</small></div>'+
 '<p class="taste">'+esc(c.strength)+' <em>'+esc(c.caveat)+'</em></p><div class="grid '+(opts.length<5?'few':'')+'" style="--cols:'+opts.length+'">'+
 opts.map(f=>'<button data-id="'+f.code+'" title="播放 '+esc(f.name)+' · '+f.time+'" aria-label="播放 '+f.code+' '+esc(f.name)+'" class="'+(c===f?'on':'')+'"><img src="'+img(f.pic)+'" alt=""><span>'+f.code+'</span><b class="liketag">'+esc(f.likeText)+' 赞</b><strong>'+esc(nameOnly(f))+'<i class="order">'+f.time+'</i></strong></button>').join('')+'</div>'+
 '<div class="ctl"><button class="jump">▶ '+esc(c.cta)+'　'+fmt(c.cue)+'</button><button class="again">从头看</button><a class="original" href="'+esc(c.origin)+'" target="_blank" rel="noopener noreferrer">'+esc(c.source)+'原帖 ↗</a></div>'+
 '<details class="src"><summary>'+esc(c.proof)+' · '+esc(c.author)+'</summary><p><a href="'+esc(c.origin)+'" target="_blank" rel="noopener noreferrer">'+esc(c.title)+' ↗</a></p><p>'+esc(c.dim)+'　·　作品点赞量记录于 2026-12-30</p></details>';
 const v=el.querySelector('video');el.querySelector('.pending').onclick=()=>{if(saved(n,k))swap(k,saved(n,k).code,false)};
 el.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>swap(k,b.dataset.id));
 if(v){el.querySelector('.jump').onclick=()=>play(v,c.cue);el.querySelector('.again').onclick=()=>play(v,0)}
 el.querySelector('.action').onclick=()=>choose(k);mark(k);
}
const copybook={
13:['用镜头展现产品的外观和材质，<br>演示它的功能和使用效果。','产品是画面的主角，注重细节和质感。'],
14:['通过口播、旁白或字幕，<br>直接告诉观众产品好在哪儿，<br>能带来什么好处。','开门见山，卖点突出，信息密度高。'],
15:['从使用者的角度出发，<br>结合具体的使用场景，<br>分享自己的经历和感受。','用具体的生活细节，带来真实感和代入感。'],
16:['以人物的经历为线索，<br>通过故事情节吸引观众。','把产品卖点或品牌理念融入人物的行动和选择。']};
const coord={10:[[19,53,158,89],[182,53,158,89]],11:[[19,53,104,89],[128,53,103,89],[236,53,104,89]],portrait:[[182,29,76,135],[264,29,76,135]]};
const style=(x,y,w,h)=>'left:'+100*x/360+'%;top:'+100*y/202+'%;'+(w?'width:'+100*w/360+'%;':'')+(h?'height:'+100*h/202+'%;':'');
function onDeck(p,k,locked=false){return locked&&saved(p,k)||current(p,k)}
function shot(p,k,c,fr=-1,wide=false){
 const ix=fr>=0?fr:(k==='A'?0:1),arr=fr>=0?c.frames[fr]:null,box=wide?'':style(...(coord[p]||coord.portrait)[ix]);
 const id=arr?['左图','中图','右图'][ix]:p===10?'广告'+(k==='A'?'一':'二'):k+' · '+c.market;
 return '<button class="slot '+(ix===1?'b ':'')+(arr?'still':'')+'" style="'+box+'" data-watch="'+c.id+'" data-seek="'+(arr?arr[0]:0)+'" aria-label="'+esc(id)+'"><img src="'+img(arr?arr[1]:c.pic)+'" alt=""><span class="ident">'+id+'</span>'+(arr?'':'<span class="play"></span>')+'<span class="len">'+(arr?fmt(arr[0]):c.time)+'</span></button>'
}
function stage(p,wide=false,locked=false){
 const small=p<=11?'1.2　商业广告的类型':p<=16?'1.3　常见的表现形式':'拓展　广告行业名词';
 const section=p>=13&&p<=16?[13,14,15,16].map(x=>x===p?'<b>'+P[x]+'</b>':P[x]).join(' / ')+'　':'';
 let head='<div class="shead"><em>'+small+'</em><small>'+section+'P'+p+'</small></div>',body='',foot='';
 if(p===10){body='<div class="sbody"><strong>转化型</strong>广告</div>'+slots.map((k,i)=>shot(p,k,onDeck(p,k,locked))+'<div class="scap" style="left:'+coord[10][i][0]/3.6+'%">广告'+['一','二'][i]+'</div>').join('');foot='看完这两条广告，商家分别希望你做什么？'}
 else if(p===11){
  const c=onDeck(10,'A',locked),spa=c.id==='7714778922872802575',qs=spa?['什么吸引了你？','他发现了什么？','他会去哪儿？']:c.id==='dj_Ytf3HE2U'?['她看上了什么？','为什么要等？','价格会变吗？']:['什么吸引了你？','为什么值得买？','想买，去哪儿买？'];
  body='<div class="sbody">这条广告是<i>怎么说服你</i>的？</div>'+qs.map((q,i)=>shot(11,'A',c,i)+'<div class="scap ind" style="left:'+coord[11][i][0]/3.6+'%"><code>0'+(i+1)+'</code>'+q+'</div>').join('');
  foot=spa?'如果你是编导，你会把店名放在哪个画面里？':'如果你是编导，你会给这条广告加一句什么话？'
 }else if(p===12){
 body='<div class="sbody">商业广告的四种<i>常见表现形式</i></div>'+['用画面呈现产品本身和使用效果','直接讲清产品的好处','从使用者的角度讲经历和感受','通过人物和故事传递广告信息'].map((v,i)=>'<button class="sitem" data-page="'+(13+i)+'" style="top:'+(29+i*12.86)+'%"><code>0'+(i+1)+'</code><b>'+P[13+i]+'</b>'+v+'</button>').join('');
 foot='同一条广告可以同时运用多种表现手法。'
 }else{
 if(p===18){
 body='<div class="sbody ugc">什么是 UGC 广告？</div><div class="ssub" style="top:30.1%"><span>User-Generated Content</span>　用户生成内容</div><div class="ssub" style="top:41.2%"><b>把分享变成广告</b><p>用户把自己的视频发到网上，<br>品牌取得授权后，用它做广告。</p></div><div class="ssub" style="top:62.4%"><b>把广告拍得像分享</b><p>编导借鉴用户日常分享的口吻和拍法，<br>制作 UGC 风格广告。</p></div>';foot='UGC 说的是“谁创作的”，体验分享说的是“怎么表达的”。'
 body+=slots.map(k=>shot(p,k,onDeck(p,k,locked))).join('');
 }else if(wide){
 body='<div class="sbody"><i>0'+(p-12)+'</i>　'+P[p]+'</div><div class="twocol">'+slots.map(k=>shot(p,k,onDeck(p,k,locked),-1,true)).join('')+'</div><div class="lead">'+copybook[p][0].replaceAll('<br>','')+'</div>';foot='<small>特点</small>'+copybook[p][1]
 }else{
 body='<div class="snum">0'+(p-12)+'</div><div class="sbody big">'+P[p]+'</div><div class="sinfo">'+copybook[p][0]+'</div>'+slots.map(k=>shot(p,k,onDeck(p,k,locked))).join('');foot='<small>特点</small>'+copybook[p][1]
 }}
 return '<div class="stage"><div class="slide">'+head+body+'<div class="sfoot">'+foot+'</div></div></div>'
}
function notes(p){
 if(p===11){
 const c=current(10,'A'),confirm=saved(10,'A')===c;
 return '<div class="smalllabel">P10 左框 · '+c.code+(confirm?' 已选':' 试放')+'</div><h3>'+esc(c.name)+'</h3><p>'+'点图从这一帧开始播放。每张图都可以单独保存。'+'</p>'+
 c.frames.map(([t,f,cap])=>'<div class="snap"><button data-watch="'+c.id+'" data-seek="'+t+'"><img alt="从这里回放" src="'+img(f)+'"></button><div><b>'+fmt(t)+'</b><span>'+esc(cap)+'</span></div><a href="'+img(f)+'" download="P11-'+t+'s.jpg">存图 ↓</a></div>').join('')+
 '<div class="ctl asideactions"><button class="go" data-watch="'+c.id+'" data-seek="'+c.cue+'">'+'▶ 揭晓后续'+'</button><button data-page="10">换左片</button></div>'+(saved(10,'A')&&!confirm?'<p>清单保留了 '+saved(10,'A').code+'。<button data-restore="10">看已选</button></p>':'')
 }
 if(p===12)return '<div class="smalllabel">P12 · 目录</div><h3>四种表现形式</h3><p>这页保留原稿。接下来每页都有国内、海外两组片子，点左侧标题或下方按钮换页。</p><div class="ctl">'+[13,14,15,16].map(p=>'<button data-page="'+p+'">'+P[p]+'　'+films.filter(f=>f.page===p).length+' 条</button>').join('')+'</div>';
 return '';
}
function draw(){
 stop();nav();document.title='P'+n+' '+P[n]+' · Day 03 AIGC 广告选片';
 const sel=selectable.includes(n);$('#pool').hidden=!sel;$('#paper').hidden=sel;
 $('#pagehead').innerHTML='<h2><b>P'+n+'</b>'+P[n]+'</h2><p class="hint">'+tips[n]+'</p><div class="buttonset">'+(n===10?'<button data-window="true">'+'看车窗片'+'</button><button data-page="11">查看三帧 →</button>':sel?'<button data-restore="'+n+'">回到已选</button>':'')+'</div>';
 $('#pool').innerHTML=sel?'<section class="col" id="A"></section><section class="col" id="B"></section>':'';
 if(sel){$('#paper').replaceChildren();slots.forEach(side)}else $('#paper').innerHTML=stage(n)+'<aside>'+notes(n)+'</aside>';
 $('#prev').disabled=n<=10;$('#next').disabled=n>=18;
 $('#method').textContent='赞数采集于 2026-12-30，按各平台作品页显示值排序。含 AI 概念样片。';
 $('#show').textContent=sel?'看课件效果 ↗':'放大看本页 ↗';
}
function go(p){
 if(!pages.includes(p))return;
 if($('#modal').open)$('#modal').close();if($('#player').open)$('#player').close();
 n=p;draw();if(location.hash!=='#p'+p)location.hash='p'+p;window.scrollTo(0,0)
}
function projectPage(p){
 mode='project';mockPage=p;stop();const can=p>=13&&p<=16,root=p===11?10:p,ls=p===11?['A']:slots;
 const differs=picks[root]&&ls.some(k=>saved(root,k)&&current(root,k)!==saved(root,k));
 $('#title').textContent='P'+p+' · '+P[p];
 $('#tools').innerHTML=(differs?'<button data-toggle="saved">'+(previewSaved?'看试放':'看已选')+'</button>':'')+(can?'<button data-format="original" class="'+(!project?'on':'')+'">原稿竖框</button><button data-format="wide" class="'+(project?'on':'')+'">双横屏</button>':'')+'<button data-step="-1" '+(p<=10?'disabled':'')+'>←</button><button data-step="1" '+(p>=18?'disabled':'')+'>→</button>';
 const s=picks[root]?ls.map(k=>{const c=onDeck(root,k,previewSaved);return (c===saved(root,k)?'已选 ':'试放 ')+c.code+' '+nameOnly(c)}).join('　/　'):'保留原稿';
 $('#pan').innerHTML=stage(p,project&&can,previewSaved)+'<div class="cap">'+esc(s)+(can?'　·　'+(project?'横片并排试放，原稿未改动':'保留原框，画面完整显示'):'')+'</div>';
 if(!$('#modal').open)$('#modal').showModal()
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
 lines.push('','P'+p+'　'+P[p]);for(const k of slots){const c=saved(p,k);lines.push(loc(p,k)+'　'+(c?c.code+'　'+c.name+'　'+c.source+' · '+c.likeText+' 赞':'待选'));if(c)lines.push(c.origin)}
 if(p===10&&saved(p,'A'))lines.push('','P11　三帧拆解',...saved(p,'A').frames.map(([t,f,cap])=>fmt(t)+'　'+cap))}
 return lines.join('\n')
}
function showSources(){
 mode='sources';stop();$('#title').textContent='作品来源 · '+films.length+' 条';
 $('#tools').innerHTML='<button id="csv" class="go">下载来源表 ↓</button>';
 $('#pan').innerHTML='<div class="pageSources"><p>同一位置按作品赞数降序排列。点击片名返回选片，点击平台到原帖观看。赞数记录于 2026-12-30，平台显示的「万」为约数。</p>'+selectable.map(p=>'<div class="sourceSect"><b>P'+p+'　'+P[p]+'</b><small>'+(p===10?'购买与其他行动':'A 国内　/　B 海外')+'</small></div>'+films.filter(f=>f.page===p).map(f=>'<div class="sourceRow"><span class="oid">P'+p+' '+f.code+'</span><img src="'+img(f.pic)+'" alt=""><button data-film="'+p+f.code+'"><b>'+esc(f.name)+'</b><small>'+esc(f.author)+' · '+f.time+'</small></button><span class="hits">'+esc(f.likeText)+' 赞</span><a href="'+esc(f.origin)+'" rel="noopener noreferrer" target="_blank">'+esc(f.source)+' ↗</a></div>').join('')).join('')+'</div>';$('#modal').showModal()
}
function sourceFile(){
 const r=[['课件页','类别','位置','编号','片名','分组','平台','作者','赞数（按显示值折算）','作品页显示','时长','关键位置','来源','采集日期'],...films.map(f=>['P'+f.page,P[f.page],loc(f.page,f.code[0]),f.code,f.name,f.market,f.source,f.author,f.likes,f.likeText,f.time,fmt(f.cue),f.origin,'2026-12-30'])];
 const txt=r.map(row=>row.map(v=>'"'+String(v).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob(['\ufeff',txt],{type:'text/csv;charset=utf-8'}));a.href=url;a.download='Day03_影片来源.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-film]');if(!b)return;const p=Number(b.dataset.film.slice(0,2)),code=b.dataset.film.slice(2);view[p][code[0]]=code;go(p);$('#'+code[0]).scrollIntoView({block:'nearest'})});

async function copy(){const s=output();try{await navigator.clipboard.writeText(s);if(!$('#clipboardstatus'))return;$('#clipboardstatus').textContent='已复制片名、位置和来源，可直接发回'}catch{const el=$('#exporttext');if(!el)return;el.hidden=false;el.value=s;el.select();$('#clipboardstatus').textContent='已选中文字，请按 Ctrl+C 或 ⌘C 复制'}}
function download(){const a=document.createElement('a'),url=URL.createObjectURL(new Blob(['\ufeff',output()],{type:'text/plain;charset=utf-8'}));a.href=url;a.download='Day03_已选片单.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);$('#clipboardstatus').textContent='请把下载的 TXT 清单发回给课程制作人'}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.page)go(+d.page);
 else if(d.back){const p=+d.back.slice(0,2),k=d.back[2];if(saved(p,k))view[p][k]=saved(p,k).code;go(p);$('#'+k).scrollIntoView({block:'nearest'})}
 else if(d.window){const f=films.find(x=>x.id==='7714778922872802575');if(f){swap('A',f.code);}}
 else if(d.restore){let seen=false;const p=+d.restore;for(const k of slots)if(saved(p,k)){seen=true;view[p][k]=saved(p,k).code}if(seen)draw();else tell('本页还没有确认的片子')}
 else if(d.watch){const c=films.find(f=>f.id===d.watch);stop();$('#ptitle').textContent=c.name;$('#screen').innerHTML=video(c);$('#player').showModal();play($('#screen video'),+d.seek)}
 else if(d.format){project=d.format==='wide';projectPage(mockPage)}
 else if(d.step)projectPage(goBy(mockPage,+d.step));
 else if(d.toggle){previewSaved=!previewSaved;projectPage(mockPage)}
 else if(b.id==='origins')showSources();else if(b.id==='csv')sourceFile();else if(d.list||b.id==='list')showList();
 else if(b.id==='prev')go(goBy(n,-1));
 else if(b.id==='next')go(goBy(n,1));
 else if(b.id==='show'){previewSaved=false;projectPage(n)}
 else if(b.id==='copy')copy();else if(b.id==='export')download();else if(b.id==='close')$('#modal').close();else if(b.id==='dismiss')$('#player').close()
});
$('#player').onclose=()=>{stop();$('#screen').replaceChildren()};
$('#modal').onclose=()=>{stop();$('#pan').replaceChildren();$('#tools').replaceChildren()};
document.addEventListener('keydown',e=>{if(e.altKey||e.metaKey||e.ctrlKey||e.target.matches('video,input,textarea,select')||$('#player').open)return;const delta=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!delta)return;if($('#modal').open){if(mode==='project'&&pages.includes(goBy(mockPage,delta)))projectPage(goBy(mockPage,delta))}else go(goBy(n,delta))});
window.addEventListener('storage',e=>{for(const p of selectable)if(e.key===key(p)){read(p,false);nav();if(p===n)slots.forEach(mark);if($('#modal').open&&mode==='list')showList()}});
const pageFromUrl=()=>Number(location.hash.replace(/^#p/i,''));
window.addEventListener('hashchange',()=>{const p=pageFromUrl();if(p!==n&&pages.includes(p))go(p)});
if(pages.includes(pageFromUrl()))n=pageFromUrl();
if(location.protocol==='file:' && $('#saveHTML'))$('#saveHTML').hidden=true;
draw();

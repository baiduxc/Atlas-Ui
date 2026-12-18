/* Atlas UI · 可组合的播放器、直播、日历、卡片与购物流程。 */
(()=>{
'use strict';
function melody(notes){
  const rate=16000,step=rate*3/8,n=step*notes.length*2;
  const data=new DataView(new ArrayBuffer(44+n*2));
  function tag(i,s){[...s].forEach((c,j)=>data.setUint8(i+j,c.charCodeAt(0)));}
  tag(0,'RIFF');data.setUint32(4,36+2*n,true);tag(8,'WAVEfmt ');
  data.setUint32(16,16,true);data.setUint16(20,1,true);data.setUint16(22,1,true);
  data.setUint32(24,rate,true);data.setUint32(28,2*rate,true);data.setUint16(32,2,true);data.setUint16(34,16,true);
  tag(36,'data');data.setUint32(40,2*n,true);
  for(let i=0;i<n;i++){
    const t=(i%step)/rate,f=440*2**((notes[Math.floor(i/step)%notes.length]-69)/12);
    const a=2*Math.PI*f*t;
    data.setInt16(44+2*i,7200*(Math.sin(a)+.28*Math.sin(a*2))*Math.exp(-6*t)*Math.min(1,120*t,(step-i%step)/240),true);
  }
  return new Blob([data],{type:'audio/wav'});
}

function player(root,{variant='bar',tracks,position='inline',side='right',collapsed=false,onChange}={}){
  const {icon,esc}=UI;
  const defaults=[
    {title:'清晨回声',artist:'Atlas · Echo',cover:'assets/echo.svg',src:'assets/echo.wav',lyrics:[[0,'晨雾刚刚散开'],[2,'风穿过空白的站台'],[5,'听见第一声回响'],[8,'让清晨慢慢醒来']]},
    {title:'潮汐轨道',artist:'Atlas · Orbit',cover:'assets/orbit.svg',lyrics:[[0,'从一颗星到另一颗星'],[3,'在潮汐里等你'],[6,'沿着光的轨迹']]},
    {title:'夜航',artist:'Atlas · Nocturne',cover:'assets/night.svg',lyrics:[[0,'夜色漫过灯塔'],[3,'船帆掠过星河'],[6,'把回忆留在岸边'],[9,'向远处的微光出发']]}
  ];
  // 本地示例使用两段原创音序，业务曲目直接传 src。
  if(!tracks){
    tracks=defaults;
    tracks[1].src=melody([57,64,69,71,72,71,64,60,62,69,74,76,74,69,67,64]);
    tracks[2].src=melody([52,59,64,67,71,67,64,59,48,55,60,64,67,64,59,55]);
  }
  if(!tracks.length)throw new Error('请提供至少一首曲目');
  tracks=tracks.map((t,i)=>{
    const src=t.src||t.url;
    if(!src)throw new Error('第 '+(i+1)+' 首歌曲缺少音频地址');
    return {...t,src,title:t.title||'音轨 '+(i+1)};
  });
  const audio=new Audio(),bubble=variant==='bubble',bar=variant==='bar',mini=variant==='mini';
  const owner=root.ownerDocument;
  const view=owner.createElement('div');
  view.className='at-deck deck-'+variant;
  const btn=(key,label,name)=>`<button type="button" data-${key} aria-label="${label}" title="${label}">${icon(name)}</button>`;
  const disc='<span class="de-vinyl"><img class="de-art" alt=""></span>';
  view.innerHTML=`${bubble?'<button type="button" class="de-orb" aria-expanded="false" aria-label="展开播放器">'+disc+'</button>':''}
    <section class="de-panel" aria-label="音乐播放器" ${bubble?'hidden':''}>
    <div class="de-stage">
      <img class="de-art de-back" alt="">
      <div class="de-top"><span>${icon('music')} <span class="de-index"></span></span>${btn('pin','悬浮播放','upRight')}${bubble?btn('close','收起','x'):''}</div>
      <div class="de-visual">${variant==='record'||bubble?disc:'<img class="de-art de-cover" alt="">'}<div class="de-bars" aria-hidden="true">${'<i></i>'.repeat(36)}</div></div>
      <div class="de-info"><div><strong></strong><small></small></div><span class="de-lyric"></span></div>
      <label class="de-seek"><output>0:00</output><input type="range" min="0" max="1" step=".01" value="0" aria-label="播放进度"><output>0:00</output></label>
      <div class="de-keys">${btn('prev','上一首','chevronLeft')}${btn('play','播放','play')}${btn('next','下一首','chevronRight')}${btn('queue','歌曲列表','list')}${bar?btn('float','悬浮播放','upRight'):''}</div>
    </div><div class="de-queue" hidden>${tracks.map((t,i)=>`<button type="button" data-track="${i}"><span>${String(i+1).padStart(2,'0')}</span>${esc(t.title)}<small>${esc(t.artist||'')}</small></button>`).join('')}</div></section>`;
  if(bar||mini)view.querySelector('.de-top').remove();
  root.replaceChildren(view);
  const q=s=>view.querySelector(s),panel=q('.de-panel'),queue=q('.de-queue'),seek=q('input'),play=q('[data-play]');
  const pin=q('[data-pin],[data-float]'),orb=q('.de-orb');
  let current=0,url,ended=false;
  const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  function sync(){
    const t=audio.currentTime||0,d=Number.isFinite(audio.duration)?audio.duration:0;
    seek.disabled=!d;seek.max=d||1;seek.value=t;
    seek.previousElementSibling.value=clock(t);seek.nextElementSibling.value=clock(d);
    const {lyrics,artist}=tracks[current];
    const line=typeof lyrics==='string'?lyrics:lyrics?.filter(l=>l[0]<=t).at(-1)?.[1];
    q('.de-lyric').textContent=line||artist||'纯音乐';
    view.style.setProperty('--played',(d?t/d*100:0)+'%');
  }
  function state(){
    view.classList.toggle('playing',!audio.paused);
    play.innerHTML=icon(audio.paused?'play':'pause');
    play.title=audio.paused?'播放':'暂停';play.setAttribute('aria-label',play.title);
  }
  function start(){audio.play().catch(e=>{if(!ended&&e.name!=='AbortError')UI.toast('无法播放该音频','warn');});}
  function select(i,autoplay=true){
    audio.pause();
    if(url)URL.revokeObjectURL(url);
    current=(i+tracks.length)%tracks.length;
    const track=tracks[current];
    url=track.src instanceof Blob?URL.createObjectURL(track.src):null;
    audio.src=url||track.src;
    view.querySelectorAll('.de-art').forEach(img=>img.src=track.cover||'assets/echo.svg');
    q('strong').textContent=track.title;q('.de-info small').textContent=track.artist||'';
    if(mini)q('.de-cover').title=track.title;
    else if(!bar)q('.de-index').textContent='NOW PLAYING  /  '+String(current+1).padStart(2,'0');
    [...queue.children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k===current)));
    sync();state();onChange?.(track,current);
    if(autoplay)start();
  }
  function expand(open){
    panel.hidden=!open;orb.hidden=open;orb.setAttribute('aria-expanded',String(open));
    if(!open)list(false);
    (open?q('[data-close]'):orb).focus({preventScroll:true});
  }
  function list(open){queue.hidden=!open;q('[data-queue]').setAttribute('aria-expanded',String(open));}
  function floating(active,edge=side){
    if(mini)view.dataset.side=edge==='left'?'left':'right';
    if(active)owner.body.append(view);else root.append(view);
    view.classList.toggle('de-floating',active);
    if(pin){
      pin.setAttribute('aria-pressed',String(active));
      pin.title=active?'返回原位':'悬浮播放';pin.setAttribute('aria-label',pin.title);
      pin.innerHTML=icon(active?'arrowLeft':'upRight');
    }
  }
  function collapse(value=true){
    if(!mini)return;
    const toggle=q('.de-toggle');
    if(value)list(false);
    view.classList.toggle('de-folded',value);
    toggle.setAttribute('aria-expanded',String(!value));
    toggle.title=value?'展开播放条':'收起为唱片';
    toggle.setAttribute('aria-label',toggle.title);
  }
  if(mini){
    view.dataset.side=side==='left'?'left':'right';
    const visual=q('.de-visual'),toggle=owner.createElement('button');
    toggle.type='button';toggle.className='de-toggle';
    toggle.innerHTML=disc;
    visual.append(toggle);
    q('.de-stage').onclick=e=>{
      // 只有封面、文案和留白触发折叠，操作按钮和拖动进度不改变形态。
      if(e.target.closest('.de-keys button,.de-seek,input'))return;
      collapse(!view.classList.contains('de-folded'));
      toggle.focus({preventScroll:true});
    };
    const skip='<svg class="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 5.7a1 1 0 0 1 1.5-.9L17 11.1a1 1 0 0 1 0 1.8L6.5 19.2a1 1 0 0 1-1.5-.9Z"/><rect x="17" y="5" width="2.4" height="14" rx="1.2"/></svg>';
    q('[data-next]').innerHTML=q('[data-prev]').innerHTML=skip;
    collapse(collapsed);
  }
  if(orb){orb.onclick=()=>expand(true);q('[data-close]').onclick=()=>expand(false);}
  if(pin)pin.onclick=()=>{floating(!view.classList.contains('de-floating'));pin.focus({preventScroll:true});};
  q('[data-queue]').onclick=()=>list(queue.hidden);
  queue.onclick=e=>{const b=e.target.closest('button');if(b)select(+b.dataset.track);};
  q('[data-prev]').onclick=()=>select(current-1);
  q('[data-next]').onclick=()=>select(current+1);
  play.onclick=()=>audio.paused?start():audio.pause();
  seek.oninput=()=>{audio.currentTime=+seek.value;sync();};
  audio.onplay=audio.onpause=state;audio.onloadedmetadata=audio.ontimeupdate=sync;
  audio.onended=()=>select(current+1);
  view.onkeydown=e=>{
    if(e.key!=='Escape')return;
    if(!queue.hidden){list(false);q('[data-queue]').focus();}
    else if(orb&&!panel.hidden)expand(false);
    else if(mini&&!view.classList.contains('de-folded')){collapse(true);q('.de-toggle').focus();}
    else if(pin&&view.classList.contains('de-floating'))floating(false);
  };
  list(false);select(0,false);
  if(position==='fixed')floating(true);
  return {audio,select,floating,collapse,play:()=>audio.play(),pause:()=>audio.pause(),destroy(){
    ended=true;audio.onended=audio.ontimeupdate=audio.onloadedmetadata=audio.onplay=audio.onpause=null;
    audio.pause();audio.removeAttribute('src');audio.load();if(url)URL.revokeObjectURL(url);view.remove();
  }};
}

// 单曲直接传地址或配置对象，多曲传 tracks。两种方式共用播放与销毁逻辑。
function miniPlayer(root,options={}){
  if(typeof root==='string')root=document.querySelector(root);
  if(!root)throw new Error('未找到迷你播放器容器');
  if(typeof options==='string')options={src:options};
  const tracks=options.tracks||((options.src||options.url)?[options]:undefined);
  return player(root,{...options,variant:'mini',tracks});
}

function live(root,{src,stream,sidebar=true,demo=!src&&!stream,onSend,poster='assets/orbit.svg'}={}){
  const {icon}=UI;
  root.classList.add('at-live');
  root.innerHTML=`<div class="li-room"><div class="li-stage">
    <video playsinline muted controls poster="${UI.esc(poster)}"></video>
    <b class="li-badge">${demo?'直播演示':'连接中'}</b><div class="li-overlay" aria-hidden="true"></div>
    </div><aside ${sidebar?'':'hidden'}><strong>实时弹幕</strong><div role="log" aria-label="弹幕记录"></div></aside></div>
    <form><button type="button" aria-label="显示弹幕" aria-pressed="true">弹</button>
    <input type="text" aria-label="弹幕内容" maxlength="60" placeholder="发一条弹幕…" required>
    <button type="submit" class="btn sm">${icon('send')}发送</button></form>`;
  const q=s=>root.querySelector(s),video=q('video'),log=q('[role=log]'),overlay=q('.li-overlay'),toggle=q('[aria-pressed]'),badge=q('.li-badge');
  let lane=0,timer;
  function push(text,author='观众'){
    text=String(text).trim().slice(0,60);if(!text)return;
    const p=document.createElement('p'),name=document.createElement('b');
    name.textContent=author;p.append(name,' ',text);log.append(p);
    if(log.children.length>100)log.firstChild.remove();
    log.scrollTop=log.scrollHeight;
    if(overlay.hidden)return;
    const line=document.createElement('span');line.textContent=text;
    line.style.top=(lane++%4)*19+4+'%';overlay.append(line);
    if(overlay.children.length>12)overlay.firstChild.remove();
    line.onanimationend=()=>line.remove();
  }
  if(stream)video.srcObject=stream;
  else if(src||demo)video.src=src||'assets/orbit.webm';
  video.loop=demo;video.autoplay=true;
  video.onplaying=()=>badge.textContent=demo?'直播演示':'直播中';
  video.onpause=()=>badge.textContent='已暂停';
  video.onwaiting=()=>badge.textContent='缓冲中';
  video.onended=()=>badge.textContent='已结束';
  video.onerror=()=>badge.textContent='视频源不可用';
  toggle.onclick=()=>{
    overlay.hidden=!overlay.hidden;overlay.replaceChildren();
    toggle.setAttribute('aria-pressed',String(!overlay.hidden));
  };
  q('form').onsubmit=e=>{
    e.preventDefault();const input=q('input'),text=input.value.trim();if(!text)return;
    push(text,'我');input.value='';onSend?.(text);input.focus();
  };
  if(demo){
    const chat=[['这段波纹好舒服','林月'],['耳机准备好了！','小舟'],['今晚的配色很棒','山川'],['正在手机上看','小满'],['下一首想听夜航','冬青']];
    push(...chat[0]);push(...chat[1]);let i=2;
    timer=setInterval(()=>{
      if(!root.isConnected||!root.contains(video))return clearInterval(timer);
      if(!video.paused&&!document.hidden)push(...chat[i++%chat.length]);
    },2900);
  }
  return {video,push,destroy(){clearInterval(timer);video.onerror=null;video.pause();video.srcObject=null;video.removeAttribute('src');video.load();root.replaceChildren();root.classList.remove('at-live');}};
}

function datePicker(input){
  if(input._atlasDate)return input._atlasDate;
  const {icon}=UI;
  const trigger=document.createElement('button'),panel=document.createElement('div');
  trigger.type='button';trigger.className='at-date-trigger';
  trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-expanded','false');
  trigger.setAttribute('aria-label',input.getAttribute('aria-label')||input.closest('label')?.textContent.trim()||'选择日期');
  panel.className='at-calendar';panel.setAttribute('role','dialog');panel.setAttribute('aria-label','选择日期');
  panel.innerHTML=`<header><button type="button" data-by="-1" aria-label="上个月">${icon('chevronLeft')}</button>
    <input type="number" aria-label="年份" min="1" max="9999">年<select aria-label="月份">${Array.from({length:12},(_,i)=>`<option value="${i+1}">${i+1} 月</option>`).join('')}</select>
    <button type="button" data-by="1" aria-label="下个月">${icon('chevronRight')}</button></header>
    <div class="cal-week">${[...'一二三四五六日'].map(c=>'<span>'+c+'</span>').join('')}</div>
    <div class="cal-days"></div><footer><button type="button" data-clear>清空</button><button type="button" data-today>今天</button></footer>`;
  const year=panel.querySelector('input'),month=panel.querySelector('select'),grid=panel.querySelector('.cal-days');
  const iso=d=>[String(d.getFullYear()).padStart(4,'0'),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const valid=s=>!(input.min&&s<input.min||input.max&&s>input.max);
  let cursor;
  function sync(){
    trigger.innerHTML=icon('calendar')+'<span>'+UI.esc(input.value||'选择日期')+'</span>'+icon('chevron');
    trigger.disabled=input.disabled||input.readOnly;
    trigger.setAttribute('aria-label',trigger.getAttribute('aria-label').split('，')[0]+'，'+(input.value||'未选择'));
  }
  function draw(){
    const first=new Date(cursor);first.setDate(1);
    year.value=first.getFullYear();month.value=first.getMonth()+1;
    const start=(first.getDay()+6)%7,days=new Date(first);days.setMonth(days.getMonth()+1,0);
    grid.innerHTML=Array.from({length:days.getDate()},(_,i)=>{
      const d=new Date(first);d.setDate(i+1);const s=iso(d);
      return `<button type="button" data-day="${s}" aria-label="${s}" ${i?'':`style="grid-column-start:${start+1}"`} aria-pressed="${s===input.value}" ${s===iso(new Date())?'aria-current="date"':''} ${valid(s)?'':'disabled'}>${i+1}</button>`;
    }).join('');
    panel.querySelector('[data-today]').disabled=!valid(iso(new Date()));
    panel.querySelector('[data-clear]').disabled=input.required;
    locate();
  }
  function locate(){
    const r=trigger.getBoundingClientRect(),w=panel.offsetWidth,h=panel.offsetHeight;
    panel.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left))+'px';
    panel.style.top=Math.max(8,Math.min(innerHeight-h-8,r.bottom+h+8<=innerHeight?r.bottom+5:r.top-h-5))+'px';
  }
  function close(focus=true){
    panel.remove();trigger.setAttribute('aria-expanded','false');
    document.removeEventListener('pointerdown',outside,true);document.removeEventListener('focusin',outside);
    window.removeEventListener('resize',locate);window.removeEventListener('scroll',locate,true);
    if(focus)trigger.focus({preventScroll:true});
  }
  function outside(e){if(!panel.contains(e.target)&&!trigger.contains(e.target))close(false);}
  function focusDay(){(grid.querySelector(`[data-day="${iso(cursor)}"]:enabled`)||grid.querySelector(':enabled')||year).focus({preventScroll:true});}
  function open(){
    if(trigger.disabled)return;
    if(panel.isConnected)return close();
    let s=input.value||iso(new Date());
    if(!valid(s))s=s<input.min?input.min:input.max;
    cursor=new Date(s+'T12:00:00');
    (input.closest('dialog[open]')||document.body).append(panel);
    trigger.setAttribute('aria-expanded','true');draw();focusDay();
    document.addEventListener('pointerdown',outside,true);document.addEventListener('focusin',outside);
    window.addEventListener('resize',locate);window.addEventListener('scroll',locate,true);
  }
  function choose(value){
    if(value&&!valid(value))return;
    input.value=value;sync();close();
    for(const type of ['input','change'])input.dispatchEvent(new Event(type,{bubbles:true}));
  }
  function shift(y,m){
    const d=new Date(cursor);d.setDate(1);d.setFullYear(y,m-1);
    if(d.getFullYear()>0&&d.getFullYear()<10000)cursor=d;
    draw();
  }
  year.onchange=month.onchange=()=>shift(Math.max(1,Math.min(9999,+year.value||cursor.getFullYear())),+month.value);
  panel.onclick=e=>{
    const b=e.target.closest('button');if(!b||b.disabled)return;
    if(b.dataset.by)shift(+year.value,+month.value+(+b.dataset.by));
    else choose(b.dataset.day||('today'in b.dataset?iso(new Date()):''));
  };
  panel.onkeydown=e=>{
    if(e.key==='Escape'){e.stopPropagation();close();return;}
    const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];
    if(!delta||!e.target.dataset.day)return;
    e.preventDefault();const d=new Date(e.target.dataset.day+'T12:00:00');d.setDate(d.getDate()+delta);
    if(valid(iso(d))&&d.getFullYear()>0&&d.getFullYear()<10000){cursor=d;draw();focusDay();}
  };
  input.classList.add('at-date-native');input.after(trigger);
  const tab=input.getAttribute('tabindex');input.tabIndex=-1;
  const nativeClick=e=>{e.preventDefault();open();};
  const reset=()=>queueMicrotask(sync);
  const observer=new MutationObserver(sync);
  observer.observe(input,{attributes:true,attributeFilter:['value','disabled','readonly']});
  trigger.onclick=open;input.addEventListener('click',nativeClick);input.addEventListener('input',sync);input.addEventListener('change',sync);
  input.form?.addEventListener('reset',reset);sync();
  return input._atlasDate={open,close,sync,destroy(){
    close(false);observer.disconnect();trigger.remove();input.classList.remove('at-date-native');delete input._atlasDate;
    if(tab==null)input.removeAttribute('tabindex');else input.setAttribute('tabindex',tab);
    input.removeEventListener('click',nativeClick);input.removeEventListener('input',sync);input.removeEventListener('change',sync);input.form?.removeEventListener('reset',reset);
  }};
}

function kinetic(root,{effect='jelly',title='心动时刻',subtitle='ATLAS / INTERACTION'}={}){
  root.className='at-kinetic fx-'+effect;
  root.tabIndex=0;root.setAttribute('role','button');root.setAttribute('aria-label',title+'，触发动效');
  root.innerHTML=`<div class="fx-face"><span class="fx-ink"></span><small>${UI.esc(subtitle)}</small><strong>${UI.esc(title)}</strong>${UI.icon('upRight')}</div><div class="fx-back">${UI.icon('sparkle')} 再见一面</div>`;
  const ink=root.querySelector('.fx-ink');
  if(effect==='mosaic'){
    const c=document.createElement('canvas');c.width=360;c.height=88;
    const ctx=c.getContext('2d');ctx.font='bold 66px sans-serif';ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillText(title,180,44,350);
    const data=ctx.getImageData(0,0,360,88).data;
    for(let y=2;y<88;y+=5)for(let x=2;x<360;x+=5)if(data[(y*360+x)*4+3]>90){
      const cell=document.createElement('i');cell.style.cssText=`left:${x/3.6}%;top:${y/.88}%;transition-delay:${Math.random()*260}ms`;
      ink.append(cell);
    }
  }
  let last=0;
  function point(e){
    const r=root.getBoundingClientRect(),x=e?e.clientX-r.left:r.width/2,y=e?e.clientY-r.top:r.height/2;
    root.style.setProperty('--mx',x+'px');root.style.setProperty('--my',y+'px');
    if(effect!=='rain'||performance.now()-last<100)return;
    last=performance.now();
    const ring=document.createElement('i');ring.style.left=x+'px';ring.style.top=y+'px';ink.append(ring);
    ring.onanimationend=()=>ring.remove();
    if(ink.children.length>12)ink.firstChild.remove();
  }
  const enter=e=>{root.classList.add('fx-on');point(e);};
  root.onpointerenter=e=>{if(e.pointerType==='mouse')enter(e);};
  root.onpointermove=point;
  root.onpointerleave=root.onblur=e=>{if(e.pointerType!=='touch')root.classList.remove('fx-on');};
  root.onclick=e=>{if(e.pointerType!=='mouse')root.classList.toggle('fx-on');else enter(e);point();};
  root.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();root.click();}};
  return {destroy(){root.onpointerenter=root.onpointermove=root.onpointerleave=root.onblur=root.onclick=root.onkeydown=null;root.removeAttribute('tabindex');root.removeAttribute('role');root.removeAttribute('aria-label');root.className='';root.replaceChildren();}};
}

function store(root,{view='product',items,initial={},onOrder,onChange}={}){
  const {icon,esc}=UI;
  items=items||[
    {id:'night',name:'夜航 · 限定黑胶',price:12800,stock:6,cover:'assets/night.svg',detail:'12 英寸 / 33 RPM'},
    {id:'echo',name:'清晨回声 · 数字专辑',price:2800,stock:10,cover:'assets/echo.svg',detail:'无损音质 / 12 首'},
    {id:'orbit',name:'潮汐轨道 · 海报',price:4900,stock:0,cover:'assets/orbit.svg',detail:'A3 / 艺术纸'}
  ];
  const counts=items.map(t=>Math.min(t.stock,Math.max(0,Math.floor(initial[t.id])||0)));
  const money=n=>'¥'+(n/100).toFixed(2),sum=()=>counts.reduce((n,c,i)=>n+c*items[i].price,0),qty=()=>counts.reduce((a,b)=>a+b,0);
  let step=view,shipping=0,note='',pending=false,order,disposed=false;
  const escText=x=>esc(String(x??''));
  const snapshot=()=>items.flatMap((t,i)=>counts[i]?[{id:t.id,quantity:counts[i],price:t.price}]:[]);
  root.classList.add('at-shop');
  const action=(key,label,i='',disabled=false,cls='btn sm')=>`<button type="button" class="${cls}" data-op="${key}" data-item-index="${i}" ${disabled?'disabled':''}>${label}</button>`;
  function product(t,i){
    const count=counts[i],available=t.stock>count;
    const cover=`<img alt="" src="${escText(t.cover)}">`;
    const title=`<div class="sh-title"><b>${escText(t.name)}</b><small>${escText(t.detail)}</small><strong>${money(t.price)}</strong></div>`;
    if(step==='product')return `<article>${cover}${title}<div>${action('add',available?'加入购物车':t.stock?'已达上限':'已售罄',i,!available,'btn secondary sm')}${available?action('buy','购买',i):''}</div></article>`;
    if(!count)return '';
    return `<div class="sh-line">${cover}${title}${step==='order'?'<span>× '+count+'</span>':`<div class="sh-count">${action('less','−',i,count===1,'')}<output>${count}</output>${action('more','+',i,!available,'')}${action('remove',icon('trash'),i,false,'')}</div>`}</div>`;
  }
  function draw(){
    if(disposed)return;
    const cart=step==='cart',pay=step==='order';
    if(step==='complete'){
      root.innerHTML=`<div class="sh-complete">${icon('checkCircle','xl')}<b>${onOrder?'订单已提交':'演示订单已生成'}</b><small>${escText(order.id)} · ${qty()} 件 · ${money(order.total)}</small>${action('again','继续购物')}</div>`;
      return;
    }
    const empty=!qty()&&(pay||cart);
    root.innerHTML=`<header><strong>${cart?'购物车':pay?'确认订单':'声音商店'}</strong>${action(cart?'shop':pay?'cart':'cart',cart?'继续选购':pay?'返回购物车':'购物车 · '+qty(),'',false,'btn ghost sm')}</header>
      <div class="${step==='product'?'sh-grid':'sh-list'}">${empty?'<p class="muted">购物车还是空的</p>'+action('shop','去选购'):items.map(product).join('')}</div>
      ${pay&&!empty?`<label class="at-row">配送方式<select aria-label="配送方式"><option value="0">到店自取 · 免费</option><option value="800" ${shipping?'selected':''}>快递 · ¥8.00</option></select></label>
      <label>订单备注<input type="text" maxlength="100" value="${escText(note)}" placeholder="选填，请勿填写个人信息"></label>
      <small>${onOrder?'提交后由商家处理':'本地演示，不产生真实订单或扣款'}</small>`:''}
      ${(cart||pay)&&!empty?`<footer><span>共 ${qty()} 件 · 合计 <b>${money(sum()+(pay?shipping:0))}</b></span>${action(pay?'submit':'order',pay?'提交订单':'去结算')}</footer>`:''}
      <div role="status"></div>`;
    const labels={less:'减少',more:'增加',remove:'移除'};
    for(const b of root.querySelectorAll('.sh-count button'))b.setAttribute('aria-label',labels[b.dataset.op]+items[b.dataset.itemIndex].name);
  }
  root.oninput=e=>{if(e.target.tagName==='INPUT')note=e.target.value;};
  root.onchange=e=>{if(e.target.tagName==='SELECT'){shipping=+e.target.value;draw();root.querySelector('select').focus();}};
  root.onclick=async e=>{
    const b=e.target.closest('button[data-op]');if(!b||pending||b.disabled)return;
    const {op,itemIndex}=b.dataset,i=+itemIndex;
    if(op==='submit'){
      if(!qty())return;
      pending=true;root.querySelectorAll('input,select,button').forEach(n=>n.disabled=true);b.textContent='提交中…';
      order={id:'DEMO-'+Date.now().toString().slice(-8),items:snapshot(),shipping,note,total:sum()+shipping};
      try{
        const result=await onOrder?.(order);
        if(result?.id)order.id=result.id;
        step='complete';draw();
      }catch{
        if(!disposed){draw();root.querySelector('[role=status]').textContent='未能提交，请重试';}
      }finally{pending=false;}
      return;
    }
    if(op==='again'){counts.fill(0);shipping=0;note='';step='product';}
    else if(op==='shop')step='product';
    else if(op==='cart'||op==='order')step=op;
    else {
      counts[i]=op==='remove'?0:Math.min(items[i].stock,Math.max(0,counts[i]+(op==='less'?-1:1)));
      if(op==='buy')step='order';
    }
    onChange?.(snapshot());draw();
    if(op==='add')root.querySelector('[role=status]').textContent='已加入购物车';
    root.querySelector(`[data-op="${op}"][data-item-index="${itemIndex}"]:enabled`)?.focus({preventScroll:true});
  };
  draw();
  return {snapshot,destroy(){disposed=true;root.oninput=root.onchange=root.onclick=null;root.replaceChildren();root.classList.remove('at-shop');}};
}
Object.assign(Atlas,{player,miniPlayer,live,kinetic,store});
UI.datePicker=datePicker;
})();

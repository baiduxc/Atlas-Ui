/* Atlas UI · 原生 DOM 组合组件。所有实例只持有自己的根节点。 */
const Atlas = (() => {
  const {esc, icon, fmtSize} = UI;
  const event = (root, detail) => root.dispatchEvent(new CustomEvent('atlas:change',{bubbles:true,detail}));
  function files(root,{items=[],readonly=false,view="list"}={}) {
    const entries = items.map(file=>({file,name:file.name,star:false}));
    let starred=false;
    const views={list:['list','列表'],tiles:['dashboard','卡片'],icons:['grid','纯图标']};
    root.classList.add('at-files');
    root.innerHTML = '<div class="inline"><div class="search grow">'+icon('search')+'<input type="search" placeholder="搜索文件" aria-label="搜索文件"></div>'+
      '<button class="btn ash sm" aria-pressed="false">星标</button><div class="file-views" role="group" aria-label="文件视图">'+
      Object.entries(views).map(([key,[glyph,label]])=>`<button class="btn ghost sm icon-btn" data-file-view="${key}" aria-label="${label}" title="${label}">${icon(glyph)}</button>`).join('')+'</div>'+
      (readonly?'':'<input type="file" multiple hidden><button class="btn sm">'+icon('plus')+'添加文件</button>')+
      '</div><div class="at-entries"></div><small class="muted" role="status"></small>';
    const filter=root.querySelector('button'), add=root.querySelector('input[type=file]+button');
    const list=root.querySelector('.at-entries'), [search,pick]=root.querySelectorAll('input');
    const op=(id,label)=>'<button class="btn ghost sm icon-btn" data-act="'+id+'" title="'+label+'" aria-label="'+label+'">'+icon(id)+'</button>';
    function draw(){
      const visible=entries.filter(e=>(!starred||e.star)&&e.name.toLowerCase().includes(search.value.trim().toLowerCase()));
      list.className='at-entries '+view;
      root.querySelectorAll('[data-file-view]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.fileView===view));
      list.innerHTML=visible.map(e=>'<div class="at-entry" '+(view==='icons'?'tabindex="0" ':'')+'data-i="'+entries.indexOf(e)+'">'+icon(({image:'image',video:'video',audio:'music'})[e.file.type.split('/')[0]]||'file','lg')+
        '<div class="grow"><b>'+esc(e.name)+'</b><small>'+fmtSize(e.file.size)+'</small></div><div class="inline">'+
        op('star',e.star?'取消星标':'添加星标').replace('data-act','aria-pressed="'+e.star+'" data-act')+
        op('download','下载')+(readonly?'':op('edit','重命名')+op('trash','移出列表'))+'</div></div>').join('')||'<div class="empty">没有匹配的文件</div>';
      root.querySelector('[role=status]').textContent=visible.length+' 个文件 · '+fmtSize(visible.reduce((sum,e)=>sum+e.file.size,0));
    }
    function changed(){draw(); event(root,entries.map(e=>({...e})));}
    function insert(files){for(const file of files)entries.push({file,name:file.name,star:false});changed();}
    if(add){
      add.onclick=()=>pick.click();
      pick.onchange=()=>{insert(pick.files);pick.value='';};
      root.ondragover=e=>e.preventDefault();
      root.ondrop=e=>{e.preventDefault();insert(e.dataTransfer.files);};
    }
    search.oninput=draw;
    function setView(mode){view=Object.hasOwn(views,mode)?mode:'list';draw();}
    root.querySelectorAll('[data-file-view]').forEach(btn=>btn.onclick=()=>setView(btn.dataset.fileView));
    filter.onclick=()=>{starred=!starred;filter.setAttribute('aria-pressed',starred);draw();};
    list.onclick=async ev=>{
      const cmd=ev.target.closest('[data-act]');
      if(!cmd)return;
      const entry=entries[+cmd.closest('[data-i]').dataset.i];
      switch(cmd.dataset.act){
        case 'star':entry.star=!entry.star;changed();break;
        case 'trash':
          if(await UI.confirm({title:'移出文件',message:'仅从当前列表移出，保留本地原件。确定移出吗？',danger:true,okText:'移出'})){
            entries.splice(entries.indexOf(entry),1);changed();
          }break;
        case 'download':{
          const a=document.createElement('a');
          a.href=URL.createObjectURL(entry.file);a.download=entry.name;a.click();
          setTimeout(()=>URL.revokeObjectURL(a.href),30000);break;
        }
        case 'edit':
          UI.modal({title:'重命名',narrow:true,body:'<input aria-label="文件名" type="text" maxlength="160">',onMount(box){
            const field=box.querySelector('input');field.value=entry.name;
            field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)box.querySelector('[data-action]').click();};
          },actions:[{label:'保存',onClick(){
            const name=document.querySelector('.modal-box input').value.trim();
            if(!name)return UI.toast('请填写文件名','err');
            entry.name=name;UI.closeModal();changed();
          }}]});
      }
    };
    setView(view);return {insert,setView};
  }

  function media(root,{kind='audio',src,title='本地媒体',picker=true,cover,poster}={}){
    const video=kind==='video';
    root.classList.add('at-media');
    root.innerHTML='<div class="inline">'+icon(video?'video':'music','lg')+'<b class="grow"></b>'+
      (picker?'<input type="file" hidden accept="'+(video?'video':'audio')+'/*"><button type="button" class="btn secondary xs">打开文件</button>':'')+
      '</div><'+(video?'video playsinline':'audio')+' controls preload="metadata"></'+(video?'video':'audio')+'><small role="status"></small>';
    const player=root.querySelector('audio,video'), input=root.querySelector('input'), info=root.querySelector('small');
    let url,coverURL,image;
    function setCover(value){
      image?.remove();
      if(video)player.removeAttribute('poster');
      if(coverURL)URL.revokeObjectURL(coverURL);
      coverURL=value instanceof Blob?URL.createObjectURL(value):null;
      image=null;
      if(!value)return;
      const art=image=new Image();
      art.alt='';
      art.className='at-media-cover';
      art.onerror=()=>{if(art===image)setCover(null);};
      art.src=coverURL||value;
      if(video)player.poster=art.src;
      else root.prepend(art);
    }
    function load(source,label,art){
      if(url)URL.revokeObjectURL(url);
      url=source instanceof Blob?URL.createObjectURL(source):null;
      info.textContent='';
      const name=label||source.name||title;
      root.querySelector('b').textContent=name;
      player.setAttribute('aria-label',name);
      setCover(art);
      player.src=url||source;
      event(root,{player});
    }
    if(input){
      root.querySelector('button').onclick=()=>input.click();
      input.onchange=()=>{if(input.files.length)load(input.files[0]);input.value='';};
    }
    player.onerror=()=>{info.textContent='无法播放，请选择浏览器支持的媒体格式。';};
    if(src)load(src,title,cover??poster);
    else {
      setCover(cover??poster);
      root.querySelector('b').textContent=title;
      info.textContent='选择本地文件开始播放';
    }
    return {player,load,setCover,destroy(){
      if(input)input.onchange=root.querySelector('button').onclick=null;
      player.onerror=null;
      player.pause();player.removeAttribute('src');player.load();
      if(url)URL.revokeObjectURL(url);
      url=null;
      setCover(null);
    }};
  }

  function discussion(root,{messages=[],author='我',readonly=false}={}){
    const rows=messages.map(m=>({...m}));
    root.classList.add('at-comments');
    root.innerHTML='<div aria-live="polite"></div>'+(readonly?'':'<form class="inline"><input type="text" class="grow input sm" placeholder="写下评论…" maxlength="500" aria-label="评论" required><button class="btn sm">发布</button></form>');
    const list=root.firstElementChild, form=root.querySelector('form');
    function draw(){
      list.innerHTML=rows.map((m,i)=>'<div class="at-comment"><span class="avatar">'+esc(Array.from(m.author)[0])+'</span><div class="grow"><b>'+esc(m.author)+'</b><div>'+esc(m.text)+'</div></div>'+
      '<button class="btn ghost xs" data-id="'+i+'" aria-label="点赞" aria-pressed="'+!!m.liked+'">'+icon('heart')+((m.likes||0)+Number(!!m.liked))+'</button></div>').join('')||'<p class="muted">还没有评论</p>';
    }
    list.onclick=e=>{
      const b=e.target.closest('button');if(!b)return;
      const m=rows[b.dataset.id];m.liked=!m.liked;
      b.setAttribute('aria-pressed',m.liked);
      b.lastChild.textContent=(m.likes||0)+Number(m.liked);
      event(root,{...m});
    };
    function append(m){rows.push({...m});draw();event(root,{...m});}
    if(form)form.onsubmit=e=>{
      e.preventDefault();
      const text=form.elements[0].value.trim();if(!text)return;
      append({author,text});form.reset();
    };
    draw();return {append};
  }

  function rating(root,{max=5,value=0,readonly=false}={}){
    root.classList.add('at-rating');
    root.innerHTML=Array.from({length:max},(_,i)=>'<button type="button" aria-label="'+(i+1)+' 分" '+(readonly?'disabled':'')+'>'+icon('star','xl')+'</button>').join('');
    const buttons=Array.from(root.children);
    function set(n){value=Math.min(max,Math.max(0,n));buttons.forEach((b,i)=>{b.classList.toggle('filled',i<value);b.setAttribute('aria-pressed',value===i+1);});}
    buttons.forEach((b,i)=>b.onclick=()=>{set(value===i+1?0:i+1);event(root,value);});
    set(value);return {set};
  }

  function split(root,{value=36,min=20,max=80}={}){
    root.classList.add('at-split');
    const handle=document.createElement('div');
    handle.tabIndex=0;handle.setAttribute('role','separator');handle.setAttribute('aria-orientation','vertical');
    handle.setAttribute('aria-label','调整左栏宽度');
    handle.setAttribute('aria-valuemin',min);handle.setAttribute('aria-valuemax',max);
    root.firstElementChild.after(handle);
    function set(n){
      value=Math.max(min,Math.min(n,max));root.style.gridTemplateColumns=value+'% 12px minmax(0,1fr)';
      handle.setAttribute('aria-valuenow',Math.round(value));
    }
    handle.onpointerdown=e=>handle.setPointerCapture(e.pointerId);
    handle.onpointermove=e=>{if(handle.hasPointerCapture(e.pointerId)){set((e.clientX-root.getBoundingClientRect().left)/root.clientWidth*100);event(root,value);}};
    handle.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();set(value+(e.key==='ArrowLeft'?-2:2));event(root,value);}};
    set(value);return {set};
  }

  function table(root,{columns,rows,pageSize=5,search=true}){
    let page=1,by=null,dir=1;
    const classes=c=>[c.numeric?'right':'',['sm','md'].includes(c.hideBelow)?'col-'+c.hideBelow:''].join(' ').trim();
    function cell(row,c){
      const text=esc(row[c.key]??'');
      if(!c.thumbnail)return text;
      const src=row[c.thumbnail], detail=c.subtitle&&row[c.subtitle];
      return '<div class="at-record"><span class="at-thumb'+(c.wide?' wide':'')+'">'+icon('image')+
        (src?'<img alt="" src="'+esc(src)+'">':'')+'</span><div><b>'+text+'</b>'+
        (detail?'<small>'+esc(detail)+'</small>':'')+'</div></div>';
    }
    root.innerHTML=(search?'<div class="search">'+icon('search')+'<input type="search" placeholder="搜索记录" aria-label="搜索记录"></div>':'')+
      '<div class="table-wrap"><table><thead><tr>'+columns.map(c=>'<th class="'+classes(c)+'"><button type="button" class="at-sort">'+esc(c.label)+icon('sort','sm')+'</button></th>').join('')+
      '</tr></thead><tbody></tbody></table></div><div class="table-meta"><span role="status"></span><div></div></div>';
    const field=root.querySelector('input'), heads=[...root.querySelectorAll('th')];
    function draw(){
      const q=field?field.value.trim().toLowerCase():'';
      const result=rows.filter(r=>columns.some(c=>[r[c.key],c.subtitle&&r[c.subtitle]].some(v=>String(v??'').toLowerCase().includes(q))));
      if(by)result.sort((a,b)=>dir*String(a[by]).localeCompare(String(b[by]),'zh',{numeric:true}));
      root.querySelector('tbody').innerHTML=result.slice((page-1)*pageSize,page*pageSize).map(row=>'<tr>'+columns.map(c=>'<td class="'+classes(c)+(c.numeric?' mono':'')+'">'+cell(row,c)+'</td>').join('')+'</tr>').join('')||'<tr><td colspan="'+columns.length+'">没有匹配记录</td></tr>';
      root.querySelectorAll('.at-thumb img').forEach(img=>{img.onerror=()=>img.remove();});
      const meta=root.lastElementChild;
      meta.firstElementChild.textContent='共 '+result.length+' 条';
      UI.pager(meta.lastElementChild,{page,total:result.length,pageSize,onChange(p){page=p;draw();event(root,{page,by,dir});}});
    }
    heads.forEach((h,i)=>h.querySelector('button').onclick=()=>{
      dir=by===columns[i].key?-dir:1;by=columns[i].key;page=1;
      heads.forEach(n=>n.removeAttribute('aria-sort'));h.setAttribute('aria-sort',dir===1?'ascending':'descending');
      draw();event(root,{page,by,dir});
    });
    if(field)field.oninput=()=>{page=1;draw();};
    draw();return {update(data){rows=data;page=1;draw();}};
  }


  function board(root,{items=[],columns=['待处理','进行中','已完成'],readonly=false}={}){
    const tasks=items.map(({title,column=0})=>({title,column}));
    const snapshot=()=>tasks.map(t=>({...t}));
    let dragging=null;
    root.classList.add('at-board');
    function render(){
      root.innerHTML=columns.map((label,col)=>{
        const group=tasks.filter(t=>t.column===col);
        return `<section data-col="${col}"><strong>${esc(label)} · ${group.length}</strong>${group.map(t=>
          `<article class="at-panel" data-task="${tasks.indexOf(t)}" draggable="${!readonly}"><b>${esc(t.title)}</b>${readonly?'':`<div class="inline">
            <button type="button" class="btn ash xs" data-move="-1" aria-label="移到上一栏" ${col===0?'disabled':''}>${icon('arrowLeft')}</button>
            <button type="button" class="btn ash xs" data-move="1" aria-label="移到下一栏" ${col===columns.length-1?'disabled':''}>${icon('arrowRight')}</button>
            <span class="grow"></span><button type="button" class="btn ghost xs" data-remove aria-label="删除任务">${icon('trash')}</button>
          </div>`}</article>`).join('')||'<small class="muted">暂无任务</small>'}</section>`;
      }).join('');
    }
    function update(){render();event(root,snapshot());}
    function move(task,col){if(task&&columns[col]!=null&&task.column!==col){task.column=col;update();}}
    if(!readonly){
      root.onclick=async e=>{
        const btn=e.target.closest('button');if(!btn)return;
        const id=+btn.closest('article').dataset.task,task=tasks[id];
        if(btn.hasAttribute('data-move')){
          move(task,task.column+Number(btn.dataset.move));
          root.querySelector('[data-task="'+id+'"] button:not(:disabled)')?.focus();
        }else if(await UI.confirm({title:'删除任务',message:'任务将从看板中移除，确认删除吗？',danger:true,okText:'删除'})){
          tasks.splice(id,1);update();
        }
      };
      function clear(){root.querySelectorAll('.over').forEach(x=>x.classList.remove('over'));}
      root.ondragstart=e=>{
        const el=e.target.closest('article');if(!el)return;
        dragging=tasks[el.dataset.task];e.dataTransfer.setData('text/plain',dragging.title);
      };
      root.ondragover=e=>{
        const col=e.target.closest('[data-col]');if(!dragging||!col)return;
        e.preventDefault();clear();col.classList.add('over');
      };
      root.ondrop=e=>{
        const col=e.target.closest('[data-col]');if(!dragging||!col)return;
        e.preventDefault();clear();move(dragging,+col.dataset.col);dragging=null;
      };
      root.ondragend=()=>{clear();dragging=null;};
    }
    render();
    return {items:snapshot,add(title){if(!readonly&&title.trim()){tasks.push({title:title.trim(),column:0});update();}}};
  }
  return {files,media,discussion,rating,split,table,board};
})();

Atlas.stickers=[
  {src:'assets/cat-love.svg',alt:'比心'},
  {src:'assets/cat-yes.svg',alt:'好耶'},
  {src:'assets/cat-sleep.svg',alt:'晚安'},
  '🥳','❤️','🐱','👍','✨','🌻','🫶','😂'
];
function stickerHTML(value){
  return value?.src?'<img src="'+UI.esc(value.src)+'" alt="'+UI.esc(value.alt||'表情包')+'">':UI.esc(value);
}

/* 将单条消息追加到容器。调用方持有原始 File，不需要上传。 */
Atlas.bubble=function(root,message,{style='tail',name='对方',onQuote,index=0,timeMode='inline'}={}){
  const {icon,esc}=UI;
  const m=message;
  const line=document.createElement('div');
  const user=m.self?'我':m.author||name;
  const timestamp=m.time||'';
  const status=m.status??(m.self?(style==='round'?'✓✓':'已发送'):'');
  const label=m.file?.name||m.text||(m.audio?'语音消息':m.image?'[图片]':m.sticker?'[表情] '+(m.sticker.alt||m.sticker):'');
  let stamp,preview;
  line.dataset.style=style;
  line.className='im-line'+(m.self?' mine':'');
  let sound,objectURL;
  if(m.system){
    line.classList.add('im-system');
    line.textContent=m.text;
  }else{
    const content=m.audio?`<button type="button" class="im-voice" aria-label="播放语音">${icon('play')}<span class="im-wave" aria-hidden="true">${Array.from({length:22},(_,i)=>'<i style="height:'+(6+Math.round(16*Math.abs(Math.sin(i*1.29))))+'px"></i>').join('')}</span><span>0:00</span></button>`:
      m.file?`<button type="button" class="im-file" data-file="${index}">${icon('file')}<span>${esc(m.file.name)} · ${UI.fmtSize(m.file.size)}</span>${icon('download')}</button>`:esc(m.text||'');
    line.innerHTML=`<span class="im-avatar" aria-label="${esc(user)}">${esc(Array.from(user)[0]||'·')}</span>
      <div class="im-block">${m.author||timestamp&&timeMode==='inline'?'<small class="im-by">'+esc(user)+(timestamp&&timeMode==='inline'?'<time>'+esc(timestamp)+'</time>':'')+'</small>':''}
        <div class="im-bubble">${m.quote?'<blockquote>'+esc(m.quote)+'</blockquote>':''}${m.image?'<button type="button" class="im-photo" aria-label="查看图片"><img alt="聊天图片"></button>':m.sticker?'<span class="im-sticker">'+stickerHTML(m.sticker)+'</span>':content}</div>
        ${status?'<small class="im-delivery">'+esc(status)+'</small>':''}
      </div>${onQuote?'<button type="button" class="im-reply" aria-label="引用第 '+(index+1)+' 条消息" title="引用" data-quote="'+index+'">'+icon('arrowLeft')+'</button>':''}`;
    const quote=line.querySelector('.im-reply'),file=line.querySelector('.im-file'),voice=line.querySelector('.im-voice');
    if(quote)quote.onclick=()=>onQuote(label,m);
    if(timestamp&&timeMode==='row'){
      stamp=document.createElement('time');stamp.className='im-stamp';stamp.textContent=timestamp;root.append(stamp);
    }
    if(m.sticker)line.classList.add('im-has-sticker');
    if(m.image){
      const button=line.querySelector('.im-photo'),img=button.firstElementChild;
      img.src=m.image instanceof Blob?(objectURL=URL.createObjectURL(m.image)):m.image;
      img.onerror=()=>{button.textContent='图片加载失败';button.disabled=true;};
      button.onclick=()=>{
        preview=document.createElement('dialog');preview.className='im-lightbox';
        preview.innerHTML='<button type="button" class="btn sm" aria-label="关闭图片">'+icon('x')+'</button>';
        preview.append(img.cloneNode());document.body.append(preview);
        preview.onclick=()=>preview.close();
        preview.onclose=()=>{preview.remove();button.focus({preventScroll:true});};
        preview.showModal();
      };
    }
    if(file)file.onclick=()=>{
      const link=document.createElement('a');
      link.href=URL.createObjectURL(m.file);link.download=m.file.name;link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    };
    if(voice){
      const duration=voice.lastElementChild;
      const bars=voice.querySelectorAll('i');
      const format=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
      sound=new Audio();
      sound.preload='metadata';
      sound.onloadedmetadata=()=>{if(Number.isFinite(sound.duration))duration.textContent=format(sound.duration);};
      sound.ontimeupdate=()=>{
        if(!Number.isFinite(sound.duration))return;
        duration.textContent=format(sound.ended?sound.duration:sound.currentTime);
        bars.forEach((bar,i)=>bar.classList.toggle('played',i<bars.length*sound.currentTime/sound.duration));
      };
      const state=()=>{
        voice.setAttribute('aria-label',sound.paused?'播放语音':'暂停语音');
        voice.firstElementChild.outerHTML=icon(sound.paused?'play':'pause');
      };
      sound.onplay=sound.onpause=state;
      sound.onerror=()=>{duration.textContent='不可用';voice.disabled=true;};
      sound.src=m.audio instanceof Blob?(objectURL=URL.createObjectURL(m.audio)):m.audio;
      voice.onclick=()=>{
        if(!sound.paused)return sound.pause();
        sound.play().catch(err=>{if(err.name!=='AbortError')UI.toast('语音无法播放','err');});
      };
    }
  }
  root.append(line);
  return {el:line,destroy(){
    if(sound){sound.pause();sound.onerror=null;sound.removeAttribute('src');sound.load();}
    if(objectURL)URL.revokeObjectURL(objectURL);
    stamp?.remove();preview?.remove();line.remove();
  }};
};

/* 独立会话，每个联系人保留自己的草稿、引用和未读状态。 */
Atlas.messenger=function(root,{style='tail',contacts=[],sidebar=true,reply,onSend,timeMode='inline',stickers=Atlas.stickers}={}){
  const {icon,esc}=UI;
  const threads=contacts.map(c=>({...c,messages:(c.messages||[]).map(m=>({...m})),draft:'',quote:'',unread:c.unread||0}));
  if(!threads.length)threads.push({name:'新会话',draft:'',messages:[]});
  const timers=new Set();
  let current=threads[0];
  root.classList.add('at-im');
  root.dataset.style=style;
  root.innerHTML=`${sidebar?'<div class="im-threads" aria-label="会话"></div>':''}
    <div class="im-main"><header><strong></strong><small role="status"></small></header>
    <div class="im-history" role="log" aria-label="消息记录"></div>
    <div class="im-compose"><button type="button" class="im-quote" aria-label="取消引用" hidden></button>
      <div><input type="file" hidden><button class="btn ghost sm icon-btn" type="button" title="发送文件" aria-label="发送文件">${icon('paperclip')}</button>
      <textarea rows="1" aria-label="消息" placeholder="写消息…"></textarea>
      <button type="button" class="btn sm icon-btn" aria-label="发送">${icon('send')}</button></div></div></div>`;
  const find=sel=>root.querySelector(sel);
  const list=find('.im-threads'),log=find('.im-history'),input=find('textarea'),picker=find('input'),quote=find('.im-quote');
  const avatar=name=>'<span class="im-avatar">'+esc(Array.from(name)[0]||'·')+'</span>';
  const now=()=>new Date().toTimeString().slice(0,5);
  const summary=m=>m?.image?'[图片]':m?.sticker?'[表情] '+(m.sticker.alt||m.sticker):m?.file?.name||m?.text||(m?.audio?'语音消息':'');
  const tray=document.createElement('section');
  tray.className='im-tray';tray.hidden=true;
  const smile=document.createElement('button');
  smile.type='button';smile.className='im-smile';smile.setAttribute('aria-label','表情包');smile.textContent='☺';
  function toggleTray(open){tray.hidden=!open;smile.setAttribute('aria-expanded',String(open));}
  if(stickers.length){
    tray.innerHTML=stickers.map((s,i)=>'<button type="button" data-sticker="'+i+'">'+stickerHTML(s)+'</button>').join('');
    input.before(smile);quote.after(tray);toggleTray(false);
    smile.onclick=()=>toggleTray(tray.hidden);
    tray.onclick=e=>{const b=e.target.closest('[data-sticker]');if(b){send(null,stickers[+b.dataset.sticker]);toggleTray(false);}};
    tray.onkeydown=e=>{if(e.key==='Escape'){toggleTray(false);smile.focus();}};
  }
  function contactsView(){
    if(!list)return;
    list.innerHTML=threads.map((t,i)=>`<button type="button" data-thread="${i}" aria-label="${esc(t.name)}" title="${esc(t.name)}" aria-pressed="${t===current}">${avatar(t.name)}
       <span><b>${esc(t.name)}</b><small>${esc(summary(t.messages.at(-1)))}</small></span>
       ${t.unread?'<em>'+esc(String(t.unread))+'</em>':''}</button>`).join('');
  }
  function showQuote(){
    quote.hidden=!current.quote;
    quote.textContent='引用 · '+(current.quote||'')+'   ×';
  }
  function status(){
    find('header small').textContent=current.pending?'对方正在输入…':current.status||'本地会话';
  }
  const bubbles=[];
  function clearHistory(){
    bubbles.splice(0).forEach(b=>b.destroy());
    log.replaceChildren();
  }
  function renderMessage(m,index){
    bubbles.push(Atlas.bubble(log,m,{style,index,name:current.name,timeMode:timeMode==='row'&&index&&current.messages[index-1].time===m.time?'none':timeMode,onQuote(label){
      current.quote=label;showQuote();input.focus();
    }}));
  }
  function draw(){
    current.unread=0;
    contactsView();status();showQuote();
    find('header strong').textContent=current.name;
    clearHistory();
    current.messages.forEach(renderMessage);
    if(!bubbles.length)log.innerHTML='<div class="empty">还没有消息</div>';
    log.scrollTop=log.scrollHeight;
  }
  function open(i){
    if(!threads[i])return;
    current.draft=input.value;
    current=threads[i];input.value=current.draft;
    draw();
  }
  function append(message,thread=current){
    thread.messages.push({time:now(),...message});
    if(thread===current){
      const follow=message.self||log.scrollHeight-log.scrollTop-log.clientHeight<64;
      if(!bubbles.length)log.replaceChildren();
      renderMessage(thread.messages.at(-1),thread.messages.length-1);
      contactsView();status();showQuote();
      if(follow)log.scrollTop=log.scrollHeight;
    }
    else {thread.unread++;contactsView();}
  }
  function send(file,sticker){
    const thread=current, text=file||sticker?'':input.value.trim();
    if(!text&&!file&&!sticker)return;
    const m={text,file,sticker,self:true,quote:thread.quote,time:now()};
    if(file?.type.startsWith('image/'))m.image=file;
    if(file?.type.startsWith('audio/'))m.audio=file;
    if(!file&&!sticker)input.value='';
    toggleTray(false);
    thread.quote='';append(m);
    onSend?.(m,thread);
    input.focus();
    if(!reply)return;
    thread.pending=(thread.pending||0)+1;status();
    const timer=setTimeout(()=>{
      timers.delete(timer);
      thread.pending--;
      const result=reply(m,thread);
      if(result)append(typeof result==='string'?{text:result}:result,thread);
      status();
    },1050);
    timers.add(timer);
  }
  if(list)list.onclick=e=>{
    const b=e.target.closest('[data-thread]');
    if(b){open(+b.dataset.thread);list.querySelector('[aria-pressed=true]').focus({preventScroll:true});}
  };
  quote.onclick=()=>{current.quote='';showQuote();input.focus();};
  picker.nextElementSibling.onclick=()=>picker.click();
  picker.onchange=()=>{if(picker.files.length)send(picker.files[0]);picker.value='';};
  input.nextElementSibling.onclick=()=>send();
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();send();}};
  draw();
  return {open,append,destroy(){timers.forEach(clearTimeout);clearHistory();root.replaceChildren();root.classList.remove('at-im');}};
};

Atlas.sideNav=function(root,{items=[],collapsed=false,onChange}={}){
  const {esc,icon}=UI;
  root.classList.add('at-side');
  root.innerHTML=`<nav aria-label="侧栏导航" class="v3-nav"><button type="button" data-collapse>${icon('columns')}<span>收起侧栏</span></button>
    ${items.map((t,i)=>`<button type="button" data-item="${i}" title="${esc(t.name)}" aria-label="${esc(t.name)}" ${t.children?'aria-expanded="false"':''}>${icon(t.icon||'folder')}<span>${esc(t.name)}</span>${t.children?icon('chevronRight'):''}</button>${t.children?'<div hidden>'+t.children.map((name,j)=>`<button type="button" data-item="${i}" data-child="${j}">${esc(name)}</button>`).join('')+'</div>':''}`).join('')}</nav>
    <div class="side-content" aria-live="polite"></div>`;
  const bar=root.querySelector('nav'),toggle=bar.firstElementChild,panel=bar.nextElementSibling;
  function fold(value){
    collapsed=value;
    toggle.setAttribute('aria-expanded',!value);
    toggle.title=value?'展开侧栏':'收起侧栏';
    toggle.setAttribute('aria-label',toggle.title);
    root.classList.toggle('collapsed',value);
  }
  function activate(btn){
    const item=items[btn.dataset.item];
    const child=btn.dataset.child;
    if(item.children&&child===undefined){
      const show=collapsed||btn.nextElementSibling.hidden;
      fold(false);
      btn.nextElementSibling.hidden=!show;btn.setAttribute('aria-expanded',show);
      return;
    }
    bar.querySelectorAll('[aria-current]').forEach(b=>b.removeAttribute('aria-current'));
    btn.setAttribute('aria-current','page');
    const name=child===undefined?item.name:item.children[child];
    panel.textContent=name;
    onChange?.(name,panel,item);
  }
  bar.onclick=e=>{
    const btn=e.target.closest('button');
    if(btn===toggle)fold(!collapsed);else if(btn)activate(btn);
  };
  const first=bar.querySelector('[data-item]');
  if(first){activate(first);if(first.hasAttribute('aria-expanded'))activate(first.nextElementSibling.firstChild);}
  fold(collapsed);
  return {fold,panel};
};

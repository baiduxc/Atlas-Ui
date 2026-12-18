(() => {
  const {groups,all,get}=Catalog, {icon:I,esc}=UI;
  const q=new URLSearchParams(location.search);
  // 旧组件页的场景顺序与合并后的顺序不同，保留分享链接的定位。
  const mediaAliases=new Map([
    ['music',{id:'audio',samples:[8,9,3,7],name:'音乐控制台'}],
    ['player',{id:'audio',samples:[3,5,6,4,7],name:'音乐播放器'}],
    ['live',{id:'video',samples:[3,4],name:'直播与弹幕'}]
  ]);
  const legacy=mediaAliases.get(q.get('c'));
  let legacyAnchor;
  if(legacy){
    const index=Number(location.hash.match(/^#sample-(\d+)$/)?.[1]||0);
    legacyAnchor='sample-'+(legacy.samples[index]??legacy.samples[0]);
    q.set('c',legacy.id);
    const url=new URL(location.href);
    url.search=q.toString();url.hash=legacyAnchor;
    history.replaceState(history.state,'',url);
  }
  const current=get(q.get('c')), app=Scenes.find(s=>s.id===q.get('app'));
  const category=groups.find(g=>g.id===q.get('group'));
  const page=app?'apps':current||category?'home':['tokens','start','apps'].includes(q.get('page'))?q.get('page'):'home';
  const fav=q.has('saved'), rail=document.querySelector('#rail'), main=document.querySelector('main');
  const storage={
    getItem(key){try{return localStorage.getItem(key);}catch{return null;}},
    setItem(key,value){try{localStorage.setItem(key,value);}catch{UI.toast('暂时无法保存浏览器偏好','warn');}}
  };
  const saved=new Set((storage.getItem('atlas.saved')||'').split(',').map(id=>mediaAliases.get(id)?.id||id).filter(id=>get(id)));
  const title=current?.name||app?.name||category?.name||({tokens:'设计令牌',apps:'应用示例',start:'快速开始'}[page])||(fav?'我的收藏':'组件总览');
  document.title=title+' · Atlas UI';
  const active=document.querySelector('[data-page="'+page+'"]');
  active.classList.add('active');active.setAttribute('aria-current','page');
  const link=(path,icon,name,count='',on=false)=>`<a href="${path}" ${on?'aria-current="page"':''}>${I(icon)}${name}<small>${count}</small></a>`;
  const home=link('index.html','grid','组件总览','',!current&&!category&&!fav&&page==='home');
  const section=(str)=>'<h3>'+str+'</h3>';
  const header=(name,desc)=>`<div class="doc-title"><h1>${name}</h1><p>${desc}</p></div>`;
  const star=c=>`<button class="save" data-save="${c.id}" aria-pressed="${saved.has(c.id)}" title="收藏或取消收藏" aria-label="收藏${c.name}">${I('star')}</button>`;
  function menu(){
    if(page==='home'){
      const selected=current?.category||category;
      const expanded=new Set((storage.getItem('atlas.open')||'').split(',').filter(Boolean));
      if(selected){
        expanded.add(selected.id);
        storage.setItem('atlas.open',[...expanded].join(','));
      }
      const children=g=>g.items.map(c=>link('?c='+c.id,c.icon,c.name,'',current===c)).join('');
      rail.innerHTML=home+link('?saved','star','我的收藏','<span id="saved-count">'+saved.size+'</span>',fav)+
        groups.map((g,j)=>(j===0?section('基础组件'):g.id==='motion'?section('扩展组件'):'')+
          `<div class="menu-group ${g===selected?'selected':''}"><div class="menu-line">${link('?group='+g.id,g.icon,g.name,g.items.length,g===category)}
          <button aria-label="展开或折叠${g.name}" data-group="${g.id}" aria-expanded="${expanded.has(g.id)}" aria-controls="sub-${g.id}">${I('chevronRight')}</button></div>
          <div class="menu-sub" id="sub-${g.id}" ${expanded.has(g.id)?'':'hidden'}>${children(g)}</div></div>`).join('');
      if(selected){
        const strip=document.createElement('nav');
        strip.className='mobile-sub';strip.setAttribute('aria-label',selected.name);
        strip.innerHTML=children(selected);rail.after(strip);
        const here=strip.querySelector('[aria-current]');
        if(here)strip.scrollLeft=here.offsetLeft-32;
      }
      rail.addEventListener('click',e=>{
        const toggle=e.target.closest('[data-group]');
        if(!toggle)return;
        const id=toggle.dataset.group;
        if(expanded.has(id))expanded.delete(id);else expanded.add(id);
        toggle.setAttribute('aria-expanded',expanded.has(id));
        document.getElementById('sub-'+id).hidden=!expanded.has(id);
        storage.setItem('atlas.open',[...expanded].join(','));
      });
      rail.addEventListener('click',e=>{
        if(e.target.closest('a'))storage.setItem('atlas.scroll',String(rail.scrollTop));
      });
    } else if(page==='apps')rail.innerHTML=link('?page=apps','grid','全部示例','',!app)+section('应用场景')+Scenes.map(s=>link('?app='+s.id,s.icon,s.name,'',s===app)).join('');
    else rail.innerHTML=section('设计系统')+link('?page=start','book','快速开始','',page==='start')+link('?page=tokens','layers','设计令牌','',page==='tokens')+home+link('?page=apps','dashboard','应用示例')+section('常用资源')+link('?c=icon','star','图标库')+link('?c=typography','type','排版')+link('?group=motion','motion','动效');
    rail.className='v3-nav doc-menu';
    if(matchMedia('(max-width:760px)').matches){const a=rail.querySelector('.selected')||rail.querySelector('[aria-current]');if(a)rail.scrollLeft=a.offsetLeft-24;}
    else if(page==='home'&&(category||current)){
      rail.scrollTop=Number(storage.getItem('atlas.scroll'));
      const a=rail.querySelector('[aria-current]');
      if(a && (a.offsetTop<rail.scrollTop || a.offsetTop+a.offsetHeight>rail.scrollTop+rail.clientHeight))
        rail.scrollTop=a.offsetTop-rail.clientHeight/3;
    }
  }
  function find(){
    if(document.querySelector('.modal'))return;
    UI.modal({title:'搜索组件',body:'<div class="search">'+I('search')+'<input type="search" aria-label="搜索组件" placeholder="搜索组件、分类或示例名称"></div><div class="find-results"></div>',onMount(box){
      const input=box.querySelector('input'),list=box.querySelector('.find-results');
      input.oninput=()=>{
        const v=input.value.toLowerCase().trim();
        list.innerHTML=all.map(c=>{
          if([c.name,c.en,c.id,c.category.name].some(name=>name.toLowerCase().includes(v)))
            return link('?c='+c.id,c.icon,c.name,c.en);
          if((c.id==='audio'||c.id==='video')&&(c.name+'播放器').includes(v))
            return link('?c='+c.id,c.icon,c.name,c.en);
          for(const [key,alias] of mediaAliases){
            if(c.id===alias.id&&(key.includes(v)||alias.name.includes(v)))
              return link('?c='+c.id+'#sample-'+alias.samples[0],c.icon,c.name,alias.name);
          }
          const index=c.examples.findIndex(ex=>ex.label.toLowerCase().includes(v));
          return index<0?'':link('?c='+c.id+'#sample-'+index,c.icon,c.name,esc(c.examples[index].label));
        }).join('')||'<p class="muted">找不到组件，试试其他关键词。</p>';
        list.scrollTop=0;
      };
      input.oninput();input.focus();
      box.addEventListener('keydown',e=>{
        const items=[input,...list.querySelectorAll('a')],idx=items.indexOf(e.target);
        if(e.isComposing)return;
        if(e.key==='Enter'&&idx===0)items[1]?.click();
        if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();items[(idx+(e.key==='ArrowDown'?1:-1)+items.length)%items.length].focus();}
      });
    }});
  }
  document.querySelector('#find').onclick=find;
  document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();find();}});
  document.addEventListener('click',e=>{
    const btn=e.target.closest('[data-save]');if(!btn)return;
    const id=btn.dataset.save;
    if(saved.has(id))saved.delete(id);else saved.add(id);
    storage.setItem('atlas.saved',[...saved].join(','));
    btn.setAttribute('aria-pressed',saved.has(id));
    document.querySelector('#saved-count').textContent=saved.size;
    if(fav)fill();
  });

  // A generated wire surface. The colour follows the active theme.
  function wave(){
    let paths='';
    for(let j=0;j<70;j++){
      const t=j/69;
      const y=115+90*t;
      paths+=`<path stroke-width="${j%6===0?1.25:.78}" opacity="${.27+.48*(1-t)}" d="M-25 ${y} C110 ${190-184*t},170 ${12+234*t},310 ${100+64*t} S490 ${-93+273*t},633 ${42+90*t} S780 ${188-238*t},920 ${31+70*t}"/>`;
    }
    return `<svg aria-hidden="true" viewBox="0 0 850 210" preserveAspectRatio="none" class="wave"><defs><linearGradient id="ink"><stop stop-color="var(--color-accent)" stop-opacity="0"/><stop offset=".33" stop-color="var(--color-accent)" stop-opacity=".55"/><stop offset=".76" stop-color="var(--color-accent)"/><stop offset="1" stop-color="var(--color-accent)" stop-opacity=".6"/></linearGradient></defs><g stroke="url(#ink)" fill="none">${paths}</g></svg>`;
  }
  const equalizer=Array.from({length:33},(_,i)=>`<i style="height:${8+Math.abs(Math.sin(i*1.4)*Math.cos(i*.21))*37}px"></i>`).join('');
  const glyphs=(...names)=>names.map(n=>I(n,'xl')).join('');
  const plot=`<svg viewBox="0 0 180 70" width="174" fill="none"><path d="M3 58Q15 57 26 42T50 36T72 31T99 22T124 30T149 16T177 12V68H3Z" fill="var(--color-accent-soft)"/><path d="M3 58Q15 57 26 42T50 36T72 31T99 22T124 30T149 16T177 12" stroke="var(--color-accent)" stroke-width="2.5"/><circle cx="176" cy="12" r="4" fill="var(--color-accent)"/></svg>`;
  const bar='<div class="mini-bar"><i></i></div>';
  const thumbs={
    button:'<span class="btn sm">'+I('plus')+' 新建项目</span><span class="btn secondary sm">取消</span>',
    switch:'<span class="switch"><input type="checkbox" checked><span class="track"></span></span><span class="switch"><input type="checkbox"><span class="track"></span></span>',
    avatar:'<div class="faces"><b>林</b><b>J</b><b>苏</b><b>+8</b></div>',
    chart:plot,slider:bar,progress:'<div class="ring" style="--pct:72;--ring-size:70px"><span>72%</span></div>',
    audio:'<img class="at-thumb" src="assets/echo.svg" alt=""><span class="sound">'+I('play','lg')+'</span><div class="mini-eq">'+equalizer+'</div>',
    chat:'<div class="mini-ai">'+I('sparkle','lg')+'<span>问问 AI …</span><b>'+I('arrowRight')+'</b></div>',
    input:'<div class="mini-ai">'+I('search')+'搜索内容…</div>',
    icon:glyphs('sun','heart','star','bell'),typography:'<span class="type-spec">Aa <small>文</small></span>',
    link:'<span class="at-link">查看详情 '+I('upRight')+'</span>',
    tabs:'<div class="mini-tabs"><b>全部</b> 进行中　完成</div>',navigation:'<div class="mini-tabs"><b>概览</b> 成员　设置</div>',
    grid:'<span class="mini-grid"><i></i><i></i><i></i><i></i><i></i><i></i></span>',
    tag:'<span class="tag accent">已发布</span><span class="tag pill">设计</span><span class="tag solid">前端</span>',
    rating:'<span class="stars">'+glyphs('star','star','star','star','star')+'</span>',
    otp:'<span class="mono type-spec">3 6 8 2</span>',badge:I('bell','xl')+'<span class="badge">12</span>',
    statistic:'<span class="type-spec">38.6<small>%</small></span>',
    video:'<span class="mini-film mini-orbit">'+I('play','xl')+'</span>',files:glyphs('folder','file','image'),
    number:'<div class="mini-ai">'+I('minus')+'<span class="center">12</span>'+I('plus')+'</div>',
    date:'<div class="mini-ai">'+I('calendar')+'2026 / 12 / 16</div>',
    checkbox:'<label class="check"><input type="checkbox" checked><span class="box"></span>产品</label><label class="check"><input type="checkbox"><span class="box"></span>设计</label>',
    glow:'<span class="btn ink sm glow-btn">'+I('sparkle')+'生成摘要</span>',
    upload:'<span class="mini-drop">'+I('upload','lg')+' 选择文件</span>',
    console:'<span class="mono mini-film">~ $ status</span>',divider:'<hr class="at-divider" style="width:55%">',
    login:'<span class="btn sm ink">'+I('phone')+'一键登录</span>',checkout:'<b class="type-spec">¥ 99</b>',
    skeleton:'<div class="mini-sk"><i class="sk"></i><i class="sk"></i><i class="sk"></i></div>'
  };
  function thumb(c){return thumbs[c.id]||previews[c.id]||`<span class="mini-glyph">${I(c.icon,'xl')}</span>`;}
  const popular=['button','palette','switch','avatar','chart','input','slider','audio','chat','tabs','progress','icon','date','typography','link','grid','video'];
  const ordered=[...popular.map(get),...all.filter(c=>!popular.includes(c.id))];
  function fill(){
    const items=fav?all.filter(c=>saved.has(c.id)):category?category.items:ordered;
    const deck=main.querySelector('.deck');
    main.querySelector('#visible-count').textContent=items.length;
    deck.innerHTML=items.map(c=>`<article class="catalog-card" data-spotlight="var(--color-accent)"><a href="?c=${c.id}"><div class="specimen" inert aria-hidden="true"><div>${thumb(c)}</div></div><div class="tile-name">${c.name} <small>${c.en}</small>${I('upRight')}</div></a>${star(c)}</article>`).join('')||'<div class="empty"><p>还没有收藏。点击组件右上角的星标，即可在这里找到它。</p><a class="at-link" href="index.html">浏览组件</a></div>';
  }
  function gallery(){
    main.innerHTML=`<section class="view"><div class="hero">${wave()}<div><h1>${title}</h1>
      <p>${fav?'常用组件保存在当前浏览器中。':category?'查看'+category.name+'组件的交互示例、使用方式与代码。':'覆盖 '+groups.length+' 个分类的 '+all.length+' 个组件，原生构建，零运行时依赖。'}</p></div></div>
      <div class="toolbar"><h2>${category?'分类组件':fav?'收藏列表':'全部组件'} <small id="visible-count"></small></h2>
      <div class="view-mode"><button title="网格视图" aria-label="网格视图">${I('grid')}</button><button title="列表视图" aria-label="列表视图">${I('list')}</button></div></div>
      <div class="deck"></div></section>`;
    fill();
    const modes=main.querySelectorAll('.view-mode button');
    function mode(list){
      main.querySelector('.deck').classList.toggle('list',list);
      modes.forEach((b,j)=>b.setAttribute('aria-pressed',list===!!j));
    }
    modes.forEach((b,j)=>b.onclick=()=>{mode(!!j);storage.setItem('atlas.list',j);});mode(storage.getItem('atlas.list')==='1');
  }
  const css=['tokens','base','components','motion','advanced','statusbar','ai','v3','atlas','studio'];
  const scripts=['icons','ui',...css.slice(3)];
  const setup=css.map(n=>`<link rel="stylesheet" href="assets/${n}.css?v=4.5.4">`).join('\n')+'\n'+scripts.map(n=>`<script src="assets/${n}.js?v=4.5.4"></script>`).join('\n');
  const boot='UI.init(document);\nMotion.init(document);\nAdvanced.init(document);';
  const code=SourceView.box;
  main.addEventListener('click',e=>{
    const btn=e.target.closest('.source-tools button');
    if(!btn)return;
    const box=btn.closest('.source');
    if(btn.hasAttribute('data-wrap')){
      const wrap=btn.getAttribute('aria-pressed')!=='true';
      btn.setAttribute('aria-pressed',String(wrap));
      box.classList.toggle('nowrap-code',!wrap);
      return;
    }
    const fragment=SourceView.fragment(box);
    if(!btn.hasAttribute('data-full'))return UI.copy(fragment);
    UI.copy('<!doctype html>\n<html lang="zh-CN" data-theme="'+UI.theme()+'" data-palette="'+UI.palette()+'">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>'+title+'</title>\n'+setup+'\n</head>\n<body>\n<script>UI.init(document);</script>\n'+fragment+'\n</body>\n</html>');});
  const mount=[];
  function detail(c){
    const specs=c.examples.map(({label,html,mount:fn},index)=>{
      const id=c.id+'-'+index;
      const source=`<section id="${id}" class="at-flow">\n${html}\n</section>\n<script>\n{\n  const root = document.getElementById("${id}");\n  UI.bindAll(root);\n  Motion.init(root);\n  Advanced.init(root);${fn?'\n  ('+fn.toString()+')(root);':''}\n}\n</script>`;
      if(fn)mount.push(()=>fn(document.getElementById(id)));
      return `<section class="sample" id="sample-${index}"><h2>${label}</h2><div class="playground"><div class="at-flow" id="${id}">${html}</div></div>${code(source,true)}</section>`;
    }).join('');
    const index=all.indexOf(c);
    main.innerHTML=`<section class="view"><div class="inline"><a href="?group=${c.category.id}" class="back-link">${I('arrowLeft')} ${c.category.name}</a><div class="grow"></div>${star(c)}<button class="btn secondary xs" id="permalink">${I('link')}复制链接</button></div>
    ${header(c.name+' <small>'+c.en+'</small>',c.desc)}
    <nav class="sample-index" aria-label="场景示例">${c.examples.map(({label},j)=>`<a href="#sample-${j}">${esc(label)}</a>`).join('')}</nav>
    <div class="inline gap-lg"><small class="muted">预览密度</small><div id="density" class="tabs raised"><button data-tab="compact">紧凑</button><button class="active" data-tab="">默认</button><button data-tab="comfortable">宽松</button></div>
    <a href="?page=start" class="back-link">引入方式 ${I('upRight')}</a></div>
    ${specs}<section class="sample"><h2>使用参数</h2><div class="at-panel table-wrap"><table><thead><tr><th>接口 / 标记</th><th>说明</th></tr></thead><tbody>${c.api.split('|').map(line=>{const pos=line.indexOf(' ',line.startsWith('设定 ')?3:line.includes('(')&&line.includes(')')?line.indexOf(')'):line.includes(' / ')?line.lastIndexOf(' / ')+3:0);return '<tr><td class="mono">'+esc(line.slice(0,pos))+'</td><td>'+esc(line.slice(pos+1))+'</td></tr>';}).join('')}</tbody></table></div></section>
    <div class="next">${[all[index-1],all[index+1]].map((n,j)=>n?`<a href="?c=${n.id}">${j?'':I('arrowLeft')} ${n.name} ${j?I('arrowRight'):''}</a>`:'<span></span>').join('')}</div></section>`;
    main.querySelector('#permalink').onclick=()=>{
      const url=new URL(location.href);
      url.searchParams.set('theme',UI.theme());
      url.searchParams.set('palette',UI.palette());
      UI.copy(url.href);
    };
    UI.tabs('#density',{onChange(v){main.querySelectorAll('.playground').forEach(box=>{box.dataset.density=v;
      SourceView.density(box.nextElementSibling.querySelector('.source'),v);
    });}});
  }
  function tokens(){
    const keys=Array.from(getComputedStyle(document.documentElement)).filter(k=>k.startsWith('--')).sort();
    const sets=[['颜色与表面',/^--(color|surface|action|line|nd-|glass|media|track)/],['字号与字体',/^--(font|text)/],['圆角与间距',/^--(radius|space|density|control|doc|page|composer|bubble)/],['动效',/^--(ease|dur|spot|reveal|motion)/],['状态栏',/^--sb-/],['层级与其它',/.*/]];
    const taken=new Set();
    main.innerHTML=header('设计令牌','当前主题下的计算值。点击名称复制 CSS 变量，切换主题可对照深浅色。')+sets.map(([label,re])=>{
      const list=keys.filter(k=>!taken.has(k)&&re.test(k));list.forEach(k=>taken.add(k));
      return `<section class="sample"><h2>${label}</h2><div class="tokens">${list.map(k=>`<button data-token="${k}"><span>${k}</span><code></code></button>`).join('')}</div></section>`;
    }).join('');
    const buttons=main.querySelectorAll('[data-token]');
    function paint(){const styles=getComputedStyle(document.documentElement);buttons.forEach(b=>{const k=b.dataset.token,v=styles.getPropertyValue(k).trim();b.lastElementChild.textContent=v;if(CSS.supports('color',v))b.style.borderLeft='12px solid var('+k+')';b.onclick=()=>UI.copy('var('+k+')');});}
    paint();new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','data-palette']});
  }
  function start(){
    main.innerHTML=header('快速开始','将 assets 目录复制到项目根目录，和入口 HTML 放在一起。无需包管理器或构建步骤。')+
      '<section class="sample"><h2>01　创建最小页面</h2>'+code('<!doctype html>\n<html lang="zh-CN">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>Atlas</title>\n'+[...css.slice(0,3)].map(n=>'<link rel="stylesheet" href="assets/'+n+'.css">').join('\n')+'\n<body>\n<button class="btn"><span data-icon="plus"></span>新建项目</button>\n<script src="assets/icons.js"></script>\n<script src="assets/ui.js"></script>\n<script>\nUI.init(document);\ndocument.querySelector("button").onclick = () => UI.toast("已创建");\n</script>\n</body></html>')+
      '</section><section class="sample"><h2>02　使用完整组件集</h2><p>将以下资源放在 head 中，替换最小示例的资源引用。将组件页中的示例代码放入 body。也可以点击「复制完整页面」，保存为 assets 同级的 HTML 文件直接打开。重复实例需要修改 ID。</p>'+code(setup)+'</section><section class="sample"><h2>03　初始化</h2><p>页面加载后运行一次。组件示例已包含局部绑定，动态插入时使用 UI.bindAll(root)。浮层的 HTML 参数只接收可信内容，用户输入需用 UI.esc 转义。</p>'+code(boot,false,true)+'<p><a class="at-link" href="?c=button">查看按钮示例 '+I('arrowRight')+'</a></p></section>';
  }
  menu();
  if(current)detail(current);
  else if(page==='tokens')tokens();
  else if(page==='start')start();
  else if(page==='apps'){
    if(app){
      main.dataset.app=app.id;
      main.innerHTML='<section class="view"><a class="back-link" href="?page=apps">'+I('arrowLeft')+' 全部示例</a>'+header(app.name,app.desc)+app.html()+'</section>';
      mount.push(()=>app.mount(main));
    }else main.innerHTML=header('应用示例','在完整工作流中体验组件组合。所有数据都在本地演示。')+'<div class="scene-index">'+Scenes.map(s=>`<a href="?app=${s.id}"><div class="scene-cover" aria-hidden="true"><div>${({analytics:plot,board:previews.board,drive:previews.drive,review:thumbs.video,creative:thumbs.chat,messenger:thumbs.messenger})[s.id]}</div></div><div class="inline">${I(s.icon,'xl')}<h2>${s.name}</h2>${I('upRight')}</div><p>${s.desc}</p><div class="inline">${s.tags.map(tag=>'<span class="tag">'+tag+'</span>').join('')}</div></a>`).join('')+'</div>';
  }else gallery();
  UI.init(document);
  UI.palettePicker(document.getElementById('palette-picker'));
  // 带配色的分享链接在站内导航时沿用该选择。手动切换后同步更新已有参数。
  if(q.has('palette'))UI.palette(UI.palette());
  if(q.has('theme'))UI.theme(UI.theme());
  if(q.has('theme')||q.has('palette')){
    const syncUrl=()=>{
      const url=new URL(location.href);
      for(const key of ['palette','theme']){
        if(url.searchParams.has(key))url.searchParams.set(key,document.documentElement.dataset[key]);
      }
      if(url.href!==location.href)history.replaceState(history.state,'',url);
    };
    syncUrl();
    new MutationObserver(syncUrl).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','data-palette']});
  }
  Motion.init(document);Advanced.init(document);mount.forEach(fn=>fn());
  if(legacyAnchor)document.getElementById(legacyAnchor)?.scrollIntoView();
})();

/* Compact, noninteractive previews share colour, radius and spacing tokens. */
const previews = (() => {
  const i=UI.icon;
  const field=(icon,label,action='')=>`<div class="mini-field"><span>${i(icon)}${label}<span class="grow"></span>${action?i(action):''}</span></div>`;
  const dialog=(name,action)=>`<div class="mini-dialog"><b>${name}</b><i></i><i style="width:65%"></i><small>${action}</small></div>`;
  const stack=(items)=>`<div class="mini-stack">${items.map(([icon,label,detail])=>`<span>${i(icon)}<b class="grow">${label}</b>${detail}</span>`).join('')}</div>`;
  const note=(icon,s)=>`<span class="mini-note">${i(icon)}${s}</span>`;
  const cloud=(...icons)=>`<div class="mini-cloud">${icons.map(k=>i(k,'xl')).join('')}</div>`;
  const layout=(cls='')=>`<div class="mini-layout">${cls||'<i></i><i></i><i></i>'}</div>`;
  const message=(icon,s)=>`<div class="mini-notice">${i(icon)}${s}</div>`;
  const row='<span class="avatar sm accent">林</span>';
  return {
    palette:['pine','sprout','ink','sky'].map(name=>'<span data-swatch="'+name+'"><span class="at-swatch"></span></span>').join(''),
    ambient:'<div class="at-panel at-contours">山谷回响　　</div>',
    loading:'<div class="at-copy"><small>正在加载…</small><span class="at-scan" style="width:8rem"></span></div>',
    space:'<span class="btn secondary xs">返回</span>'+i('drag')+'<span class="btn ink xs">下一步</span>',
    split:layout('<i></i>'+i('drag')+'<i class="wide"></i>'),
    card:dialog('设计资源','查看详情'),board:layout(),
    table:stack([['user','成员','任务'],['user','林知远',12],['user','苏晚',8]]),
    timeline:stack([['checkCircle','已发布','12:30'],['clock','评审通过','09:30']]),
    description:stack([['file','项目','Atlas'],['clock','周期','14 天']]),
    tree:stack([['folder','工作区',i('chevron')],['file','　设计稿',''],['file','　更新记录','']]),
    collapse:field('help','常见问题','chevron'),form:'<div class="mini-field"><span>团队名称</span><span>负责人</span></div>',
    textarea:'<div class="mini-dialog"><i></i><i></i><i style="width:53%"></i><small>36 / 140</small></div>',
    search:field('search','搜索项目','x'),password:field('lock','••••••••','eyeOff'),
    select:field('user','管理员','chevron'),listbox:stack([['check','华东区',12],['minus','华南区',8],['minus','华北区',6]]),
    radio:'<label class="radio"><input type="radio" checked><span class="dot"></span>按月</label><label class="radio"><input type="radio"><span class="dot"></span>按年</label>',
    time:field('clock','09 : 30','chevron'),tags:'<span class="tag">研发 ×</span><span class="tag">市场 ×</span>'+i('plus'),
    alert:message('info','检测到新版本'),toast:note('check','已保存修改'),modal:dialog('创建项目','取消　确定'),confirm:dialog('确认删除草稿？','取消　删除'),
    drawer:layout('<i class="wide"></i><i></i>'),tooltip:note('help','复制项目链接'),popover:dialog('同步完成','查看全部'),
    empty:message('folder','文件夹为空'),pager:'<div class="mini-page">'+i('chevronLeft')+'<span>1</span><b>2</b><span>3</span>'+i('chevronRight')+'</div>',
    dropdown:'<span class="btn secondary sm">更多操作 '+i('chevron')+'</span>',steps:cloud('checkCircle','minus','checkCircle','minus','clock'),
    spotlight:'<div class="mini-notice">'+i('sun')+' 指针追光</div>',expand:field('maximize','展开详情'),reveal:cloud('motion','layers'),
    carousel:layout('<i></i><i class="wide"></i><i></i>'),overview:cloud('layers','arrowRight','grid'),
    dock:'<div class="mini-notice">'+i('grid')+i('folder','xl')+i('settings')+i('user')+'</div>',
    preview:field('file','笔记.md','eye'),
    studio:'<span class="btn sm glow-btn">'+i('sparkle')+'生成图片</span>',art:cloud('image','wand'),markdown:dialog('Aa　Markdown','预览'),
    agents:message('bot','研究助理'),models:field('sliders','Atlas Image','chevron'),
    comments:row+message('heart','赞同　12'),profile:row+'<span class="btn xs">关注</span>',
    statusbar:note('activity','3 节点　12:30'),orb:'<span class="sound">'+i('bell')+'</span>',
    window:dialog('随手记','收起　展开'),pricing:dialog('Pro　¥ 99','选择套餐'),
    ripple:note('pointer','点击涟漪'),magnet:field('compass','Follow','plus'),tilt:note('layers','Atlas Pass'),
    flip:dialog('正面　/　背面','翻转'),countup:note('chart','12,800'),scramble:note('code','A7F019'),
    like:cloud('heart','sparkle'),success:note('checkCircle','保存完成'),shake:cloud('bell','activity'),
    wipe:field('crop','第二章','arrowRight'),ticker:note('arrowRight','ATLAS　·　UI'),
    wave:cloud('activity','music','activity'),typing:message('more','正在输入'),pulse:cloud('rss','activity'),
    bubble:message('message','下午见。'),messenger:message('message','周六去看展吗？'),sidenav:stack([['folder','项目','›'],['settings','设置','›']]),
    cardfx:cloud('pointer','sparkle'),
    stickers:message('image','新封面 🥳'),product:note('tag','夜航 · ¥128'),
    cart:stack([['music','清晨回声','× 1'],['tag','夜航','× 2']]),order:note('orders','确认订单'),
    drive:cloud('folder','folder','file')
  };
})();

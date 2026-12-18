/* Each specimen is the single source for its DOM and copyable snippet.
   Mount callbacks must only use the passed root, platform APIs and public modules. */
const Catalog = (() => {
  const groups=[], all=[], t=Templates;
  const group=(id,name,icon)=>groups.push({id,name,icon,items:[]});
  function add(id,name,en,icon,desc,api,...examples){
    const category=groups.at(-1);
    const entry={id,name,en,icon,desc,api,examples,category};
    all.push(entry);category.items.push(entry);
  }
  const ex=(label,html,mount=null)=>({label,html,mount});
  const i=n=>`<span data-icon="${n}"></span>`;
  const b=(s,c='sm')=>`<button type="button" class="btn ${c}">${s}</button>`;
  const row=(...a)=>`<div class="at-row">${a.join('\n')}</div>`;
  const panel=s=>`<div class="at-panel">${s}</div>`;
  const tiles=(...items)=>`<div class="at-grid">${items.map(panel).join('')}</div>`;
  const field=(label,attrs='',extra='')=>`<label class="field"><span>${label}</span><input class="input" type="text" ${attrs}>${extra}</label>`;
  const check=(label,attrs='',kind='check')=>`<label class="${kind}"><input type="${kind==='radio'?'radio':'checkbox'}" ${attrs}><span class="${kind==='radio'?'dot':'box'}"></span><span class="${kind}-text">${label}</span></label>`;
  const sw=(label,attrs='',size='')=>`<label class="switch ${size}"><input type="checkbox" ${attrs}><span class="track"></span><span class="txt">${label}</span></label>`;
  const target='<div data-target></div>';
  const clickDemo=root=>root.querySelectorAll('button').forEach(btn=>btn.onclick=()=>UI.toast(btn.textContent.trim()||btn.title));
  const tags=(...names)=>row(...names.map(n=>`<span class="tag">${n}</span>`));
  const ava=(s,c='')=>`<span class="avatar ${c}">${s}</span>`;
  const metric=(k,v,s)=>`<div class="card metric"><div class="k">${k}</div><div class="v">${v}</div><div class="s">${s}</div></div>`;
  const ring=(v,size=86)=>`<div class="ring" style="--pct:${v};--ring-size:${size}px"><span>${v}%</span></div>`;
  const meter=(n,c='')=>`<div class="meter" role="progressbar" aria-label="进度" aria-valuenow="${n}"><i class="${c}" style="width:${n}%"></i></div>`;
  const nav=(labels,cls='tabs raised')=>`<div class="${cls}">${labels.map((l,j)=>`<button data-tab="${j}" class="${j?'':'active'}">${l}</button>`).join('')}</div>`;
  const tabInit=root=>UI.tabs(root.firstElementChild,{onChange(_,btn){root.querySelector('output').textContent='当前选择 · '+btn.textContent;}});
  group('general','通用','cube');
  add('button','按钮','Button','pointer','触发提交、创建和二次操作。使用主按钮标明当前最重要的动作。','.btn 主操作|.secondary / .ghost 次要与弱化|.xs / .sm 32、38 像素，默认 48|disabled 禁用原生交互',
    ex('操作层级',row(b('主要按钮',''),b('次要按钮','secondary'),b('文字按钮','ghost'),b('危险操作','danger-ghost')),clickDemo),
    ex('尺寸与图标',row(...['xs','sm',''].map((c,n)=>b(i('plus')+['小尺寸','中尺寸','大尺寸'][n],c+' ink'))),clickDemo),
    ex('禁用与忙碌',row('<button class="btn sm" disabled>不可用</button>',b('保存修改')),root=>{
      const btn=root.querySelector('button:last-child');
      btn.onclick=()=>{btn.disabled=true;btn.setAttribute('aria-busy','true');btn.textContent='保存中…';
        setTimeout(()=>{btn.disabled=false;btn.removeAttribute('aria-busy');btn.textContent='保存修改';UI.toast('已保存');},1100);};
    }),
    ex('灰阶与流光',row(b('墨黑','ink'),b('白纸','paper'),b('浅灰','ash'),b(i('sparkle')+'生成','glow-btn')),clickDemo));
  add('icon','图标','Icon','star','24 单位网格的线性图标。按名称筛选，点击图标复制标记。','data-icon 图标名称|data-icon-class sm、lg、xl|UI.icon(name) 返回内联 SVG',
    ex('不同尺寸',row(...['sm','','lg','xl'].map(c=>`<span data-icon="layers" data-icon-class="${c}"></span>`))),
    ex('全部图标 · 点击复制','<input type="search" placeholder="搜索图标名称" aria-label="搜索图标"><div class="at-grid"></div>',root=>{
      const input=root.querySelector('input'),box=root.lastElementChild;
      input.oninput=()=>{box.innerHTML=Object.keys(ICONS).filter(n=>n.toLowerCase().includes(input.value.toLowerCase())).map(n=>'<button class="btn ash sm">'+UI.icon(n)+n+'</button>').join('')||'没有匹配图标';};
      input.oninput();box.onclick=e=>{const btn=e.target.closest('button');if(btn)UI.copy('<span data-icon="'+btn.textContent+'"></span>');};
    }));
  add('typography','排版','Typography','type','通过字号、字重和留白建立阅读层级。数值与代码可使用等宽字体。','--text-h1 流体标题|--text-body 正文|.mono 等宽内容|.at-copy 信息行组合|.at-clamp 超出行数显示省略号|--lines 最多显示行数，默认一行',
    ex('标题与正文','<strong style="font:275 var(--text-h1)/1.2 var(--font-display)">Atlas 设计系统</strong><b style="font-size:var(--text-h2)">让信息更易阅读</b><p>在不同屏幕之间保持稳定的阅读节奏。</p>'),
    ex('辅助文案与代码','<span class="muted">最近更新于 12 月 16 日</span><code class="mono">const theme = UI.theme()</code>'));
  add('link','链接','Link','link','前往站内文档或在新标签中打开资源。','.at-link 文本链接|aria-disabled 禁用时同时移除 href',
    ex('文档跳转',row('<a class="at-link" href="?page=start">快速开始 '+i('arrowRight')+'</a>','<a class="at-link" href="?page=tokens" target="_blank" rel="noopener">设计令牌 '+i('external')+'</a>')),
    ex('行内与禁用','<p>阅读 <a class="at-link" href="?c=button">按钮规范</a> 或 <a class="at-link" aria-disabled="true">等待审批</a></p>'));
  add('palette','配色方案','Palette','layers','松影、初芽、墨石和晴空。配色全站生效，可独立切换浅色与深色。','UI.palette(name) 传 pine、sprout、ink 或 sky，无参数读取当前值|UI.palettePicker(root,options) 挂载切换器，返回 destroy()|variant menu 下拉菜单或 tiles 色板|data-palette 根元素配色|UI.theme(mode) light 或 dark',
    ex('设置页 · 四套配色',target+
      '<div class="at-row"><label class="at-compound grow">'+i('search')+'<input type="search" placeholder="查找项目" aria-label="查找项目"></label>'+
      sw('通知','checked')+'<span class="tag accent pill">已启用</span>'+b('复制配色')+'</div>'+meter(68),
      root=>{
        UI.palettePicker(root.firstElementChild,{variant:'tiles'});
        const toggle=root.querySelector('.switch input');
        toggle.onchange=()=>{
          const tag=root.querySelector('.tag');
          tag.textContent=toggle.checked?'已启用':'已关闭';
          tag.classList.toggle('accent',toggle.checked);
        };
        root.querySelector('.at-row button').onclick=()=>UI.copy('data-palette="'+UI.palette()+'" data-theme="'+UI.theme()+'"');
      }),
    ex('工具栏 · 配色与明暗模式','<div class="at-row"><b class="grow">外观</b><div data-picker></div><button type="button" class="btn ash sm">切换明暗</button></div>',
      root=>{
        UI.palettePicker(root.querySelector('[data-picker]'));
        root.querySelector('.btn.ash').onclick=()=>UI.theme(UI.theme()==='dark'?'light':'dark');
      }));
  group('layout','布局','columns');
  add('grid','栅格','Grid','grid','按容器宽度自动换行，或在仪表盘中指定列数。','.at-grid 自适应列|.grid.cols-2 两列布局|--density-gap 项目间距',
    ex('自适应等分',tiles('01 · 需求','02 · 设计','03 · 开发','04 · 验收')),
    ex('双栏信息','<div class="grid cols-2">'+panel('团队空间')+panel('共享资源')+'</div>'));
  add('space','间距','Space','drag','组织控件之间的水平距离和垂直节奏。','.at-row 横向换行|.at-flow 纵向堆叠|data-density compact 或 comfortable',
    ex('横向操作',row(b('取消','secondary sm'),b('确认')),clickDemo),
    ex('紧凑纵向','<div class="at-flow" data-density="compact">'+panel('标题')+panel('摘要')+'</div>'));
  add('divider','分割线','Divider','minus','在内容组之间划清边界。','.at-divider 水平分隔|border-style 可切换虚线',
    ex('基础分隔','设计稿<hr class="at-divider">交付记录'),ex('带标题的分隔',row('<hr class="at-divider" style="flex:1">','昨天','<hr class="at-divider" style="flex:1;border-top-style:dashed">')));
  const split='<div><section>资源目录</section><section>拖动中线，或聚焦后按左右方向键。</section></div>';
  add('split','分割面板','SplitPane','columns','通过拖动手柄或方向键调整两栏宽度。','Atlas.split(root, options) 接收两个 section|value 左侧百分比|设定 min / max 限制范围',
    ex('自由调整',split,r=>Atlas.split(r.firstElementChild)),ex('限制比例',split.replace('资源目录','预览'),r=>Atlas.split(r.firstElementChild,{value:60,min:40,max:70})));
  group('display','数据展示','chart');
  add('card','卡片','Card','card','将同一主题的标题、信息和操作放在一起。','.card 基础面板|.card-head 标题行|.card-sub 次级内容|.glow-card 流光边框|.at-fluid 流体卡片|.at-cover-card 图文封面',
    ex('资料卡片','<article class="card"><div class="card-head"><h2>设计资源</h2>'+b('复制名称','secondary xs')+'</div>字体、图标与通用组件</article>',r=>r.querySelector('button').onclick=()=>UI.copy('设计资源')),
    ex('紧凑卡片',tiles('最近访问 · 12 项','我的收藏 · 6 项')));
  add('avatar','头像','Avatar','user','标识成员身份，也可以叠放展示协作成员。','.avatar 默认尺寸|.sm / .lg / .xl 尺寸|.avatar-group 重叠分组',
    ex('尺寸与强调',row(ava('陈','sm'),ava('王'),ava('林','lg accent'),ava('苏','xl'))),
    ex('协作成员','<div class="avatar-group">'+ava('L')+ava('A','accent')+ava('W')+'<span class="more">+6</span></div>'));
  add('tag','标签','Tag','tag','标注内容类别或可移除的筛选条件。','.tag 中性类别|.pill 胶囊|.solid 深底白字|.outline 描边|.pair 键值组合|.accent 选中|.gold / .danger 预警和危险',
    ex('语义与状态',row(...['默认','选中','警告','过期'].map((n,j)=>`<span class="tag ${['','accent','gold','danger'][j]}">${n}</span>`))),
    ex('移除筛选',row(...['设计','开发','运营'].map(n=>b(n+i('x'),'ash xs'))),r=>r.querySelectorAll('button').forEach(btn=>btn.onclick=()=>{btn.remove();if(!r.querySelector('button'))r.textContent='未应用筛选';})));
  add('badge','徽标','Badge','bell','用数字或短文本标注未读和更新状态。','.badge 强调徽标|.status-dot 状态点',
    ex('未读计数',row(i('bell'),'通知中心 <span class="badge">12</span>')),ex('服务状态',row(...['在线','维护','异常','离线'].map((n,j)=>`<span class="status-inline"><span class="status-dot ${['ok','warn','bad',''][j]}"></span>${n}</span>`))));
  add('statistic','统计数值','Statistic','activity','使用标题、主值与辅助说明展示关键指标。','.metric 指标容器|.k / .v / .s 名称、数值、说明',
    ex('单个指标',metric('本月收入','¥ 48,260','统计周期 · 12 月')),ex('多指标对照','<div class="at-grid">'+metric('活跃团队','1,284','最近 7 天')+metric('任务完成率','96.4%','今天')+'</div>'));
  add('table','表格','Table','list','通过关键词、列排序和分页浏览结构化数据。点击列名切换升降序。','Atlas.table(root, options) 返回 update(rows)|columns 列 key、label、numeric|thumbnail 行内图片地址字段|subtitle 副标题字段，也可搜索|wide 使用宽幅缩略图|hideBelow 设为 sm 或 md 隐藏次要列|rows 对象数组|pageSize 每页条数|search 显示搜索框',
    ex('搜索、排序与分页',target,r=>Atlas.table(r.firstElementChild,{pageSize:3,columns:[{key:'name',label:'成员'},{key:'role',label:'职责'},{key:'tasks',label:'任务',numeric:true}],rows:['林知远','苏晚','徐川','陈嘉禾','方宁','周雨','姜宇'].map((name,j)=>({name,role:['设计','研发','产品'][j%3],tasks:[9,13,6,2,17,23,8][j]}))})),
    ex('批量选择','<div class="table-wrap"><table><thead><tr><th>'+check('全选')+'</th></tr></thead><tbody>'+['产品组','设计组','研发组'].map(x=>'<tr><td>'+check(x)+'</td></tr>').join('')+'</tbody></table></div><output>已选 0 项</output>',r=>UI.tableSelect(r.querySelector('table'),{onChange(n){r.querySelector('output').textContent='已选 '+n+' 项';}})));
  add('timeline','时间线','Timeline','clock','按时间展示活动日志和操作记录。','.timeline 事件序列|.tl-dot ok、warn、bad|.tl-time 时间',
    ex('成员活动',t.timeline),ex('简明记录','<ul class="timeline"><li><span class="tl-dot ok"></span>已发布</li><li><span class="tl-dot"></span>创建草稿</li></ul>'));
  add('description','描述列表','Descriptions','orders','对齐展示属性名与内容。','.kv 键值布局|.tight 缩小间隔',
    ex('成员详情','<div class="kv"><div class="k">成员</div><div class="v">林知远</div><div class="k">部门</div><div class="v">产品设计</div></div>'),
    ex('紧凑数据','<div class="kv tight"><div class="k">版本</div><div class="v mono">4.4</div><div class="k">大小</div><div class="v mono">128 KB</div></div>'));
  add('tree','树形控件','Tree','layers','勾选父级批量分配权限，子级变化同步半选状态。','data-tree 自动绑定|data-tree="plain" 关闭级联|.tree-toggle 切换分支',
    ex('级联勾选',t.tree),ex('独立勾选',t.tree.replace('demoTree','plainTree').replace('data-tree=""','data-tree="plain"')));
  add('collapse','折叠面板','Collapse','chevron','在有限空间内按需揭示帮助或高级配置。','details 原生折叠状态|open 默认展开|name 相同名称互斥',
    ex('常见问题','<details class="at-line" open><summary>需要安装依赖吗？</summary>直接引入本地样式和脚本即可。</details>'),
    ex('互斥展开',['通知','隐私'].map(x=>`<details name="settings" class="at-line"><summary>${x}设置</summary>${sw('允许修改'+x+'偏好','checked')}</details>`).join('')));
  const canvas='<div class="chart-wrap"><canvas class="at-chart" aria-label="每周统计" role="img"></canvas></div>';
  add('chart','统计图表','Chart','activity','使用原生 Canvas 绘制趋势、分布和达成率，自动响应尺寸与主题变化。','Advanced.chart.line labels、series|Advanced.chart.bars data、labels|Advanced.chart.donut value 取值 0 至 1|replay() 重播绘制',
    ex('双序列趋势',canvas,r=>Advanced.chart.line(r.querySelector('canvas'),{labels:['一','二','三','四','五','六','日'],series:[{name:'访问',data:[28,42,32,68,55,87,72]},{name:'注册',data:[8,14,11,29,17,24,31]}]})),
    ex('柱状分布',canvas,r=>Advanced.chart.bars(r.querySelector('canvas'),{name:'请求',labels:['一','二','三','四','五'],data:[120,260,182,312,260]})),
    ex('目标达成',canvas,r=>Advanced.chart.donut(r.querySelector('canvas'),{value:.76,label:'目标达成'})));


  add('board','任务看板','Kanban','columns','拖拽或按方向按钮移动任务，列标题同步更新计数。','Atlas.board(root, options) 返回 items()、add(title)|items 包含 title、column 的数组|columns 分栏标题|readonly 只读模式|atlas:change 获取最新快照',
    ex('三栏协作',target,r=>Atlas.board(r.firstElementChild,{items:[{title:'整理资料'},{title:'交互评审',column:1},{title:'立项',column:2}]})),
    ex('只读状态',target,r=>Atlas.board(r.firstElementChild,{columns:['未发布','已发布'],readonly:true,items:[{title:'发布说明'},{title:'设计规范',column:1}]})));
  group('input' ,'数据输入','input');
  add('input','输入框','Input','input','收集单行文本。只读内容允许选择，禁用字段不参与提交。','type 原生输入类型|.input.sm 紧凑输入|.at-compound 前后缀与组合输入|.field.has-error 错误样式',
    ex('默认与紧凑',row(field('项目名称','placeholder="填写名称"'),field('别名','placeholder="英文简称"').replace('class="input"','class="input sm"'))),
    ex('只读与禁用',row(field('项目编号','value="A-2026" readonly'),field('负责人','value="暂无权限" disabled'))),
    ex('格式错误','<div class="field has-error"><label for="mail">邮箱</label><input id="mail" type="email" value="lin@" aria-invalid="true"><div class="err-msg">请输入有效邮箱</div></div>'));
  add('form','表单','Form','orders','组合字段并在提交时显示校验反馈。','.field 字段容器|.err-msg 行内错误|checkValidity() 原生约束校验',
    ex('邀请成员','<form class="at-flow" novalidate><div class="field"><label for="invite">邮箱</label><input type="email" id="invite" required placeholder="name@example.com" aria-describedby="reason"><div id="reason" class="err-msg">请填写有效的邮箱地址</div></div><div class="btn-group end"><button class="btn sm">提交邀请</button></div></form>',r=>{
      const f=r.querySelector('form'),input=f.querySelector('input');
      function valid(){const ok=input.checkValidity();input.setAttribute('aria-invalid',!ok);input.parentElement.classList.toggle('has-error',!ok);return ok;}
      f.onsubmit=e=>{e.preventDefault();if(valid())UI.toast('校验通过');else input.focus();};input.oninput=valid;
    }),ex('双栏资料',row(field('昵称','value="林知远"'),field('团队','value="产品设计" readonly'))));
  add('textarea','文本域','Textarea','edit','输入多行文本并显示剩余字符。','rows 初始行数|maxlength 最大字符数|readonly 只读状态',
    ex('实时计数','<textarea rows="4" maxlength="140" aria-label="简介" placeholder="写一段简介…"></textarea><output>0 / 140</output>',r=>r.firstElementChild.oninput=e=>r.lastElementChild.textContent=e.target.value.length+' / 140'),
    ex('只读代码','<textarea class="mono-textarea" aria-label="示例代码" readonly>UI.init(document)</textarea>'));
  add('number','数字输入','InputNumber','plus','通过步进按钮或键盘调整数值。','min / max 取值边界|step 调整步长',
    ex('购买数量','<div class="inline">'+b('减少','ash sm')+'<input type="number" class="input sm" min="1" max="99" value="1" style="width:88px" aria-label="数量">'+b('增加','ash sm')+'</div>',r=>{
      const input=r.querySelector('input'),[minus,plus]=r.querySelectorAll('button');
      function sync(){input.value=Math.min(99,Math.max(1,Math.round(+input.value)));minus.disabled=+input.value<=1;plus.disabled=+input.value>=99;}
      minus.onclick=()=>{input.stepDown();sync();};plus.onclick=()=>{input.stepUp();sync();};input.onchange=sync;sync();
    }),ex('小数步长','<input type="number" step="0.1" min="0" max="1" value="0.8" aria-label="温度">'));
  add('search','搜索框','Search','search','筛选本地内容或通过回车提交关键词。','.search 搜索容器|type="search" 浏览器清除按钮',
    ex('实时过滤','<div class="search">'+i('search')+'<input type="search" placeholder="搜索团队" aria-label="搜索团队"></div><output>产品、设计、开发</output>',r=>r.querySelector('input').oninput=e=>r.lastElementChild.textContent=['产品','设计','开发'].filter(v=>v.includes(e.target.value)).join('、')||'没有匹配团队'),
    ex('禁用搜索','<div class="search">'+i('lock')+'<input type="search" aria-label="搜索" disabled placeholder="索引建立中"></div>'));
  add('password','密码框','Password','lock','切换明文显示并实时检查密码强度。','.pw 密码容器|.pw-strength 强度条|data-rule len、case、num、sym',
    ex('显隐与强度',t.password),ex('简洁登录','<div class="pw"><input type="password" aria-label="密码" autocomplete="current-password" placeholder="密码"><button type="button" class="pw-toggle" data-icon="eye" aria-label="显示密码"></button></div>'));
  const otp=n=>'<div class="otp">'+Array.from({length:n},(_,j)=>`<input type="text" maxlength="1" inputmode="numeric" aria-label="第 ${j+1} 位">`).join('')+'</div>';
  add('otp','验证码','OTP','key','支持粘贴数字串、方向键定位和自动前进。','.otp 数字输入组|maxlength 每个输入框设为 1',
    ex('六位验证码',otp(6)),ex('四位提取码',otp(4)));
  add('select','选择器','Select','chevron','在浮层中选择一项或多项，可按名称搜索。','UI.select(root, options) 选择器实例|options 值与标签数组|multiple 多选|searchable 开启搜索|onChange(value) 选择回调',
    ex('带描述的单选',target,r=>UI.select(r.firstElementChild,{value:'a',options:[{value:'a',label:'管理员',sub:'全部权限'},{value:'b',label:'访客',sub:'仅查看'}]})),
    ex('紧凑多选与搜索',target,r=>UI.select(r.firstElementChild,{multiple:true,small:true,searchable:true,value:['设计'],options:['设计','研发','市场','运营'].map(label=>({label,value:label}))})));
  add('listbox','列表框','ListBox','list','平铺展示选项并保留搜索和计数。','UI.listbox(root, options) 初始化|multiple 允许多选|data-value 选项值',
    ex('单选',t.listbox,r=>UI.listbox(r.firstElementChild)),ex('批量选择',t.listbox.replace('demoListbox','roles').replace('单选','多选'),r=>UI.listbox(r.firstElementChild,{multiple:true})));
  add('checkbox','复选框','Checkbox','checkCircle','允许同时勾选多个条件，也可表达部分选中。','checked 默认选中|indeterminate 半选属性|disabled 禁用状态',
    ex('通知渠道',row(check('站内信','checked'),check('邮件'),check('短信','disabled'))),
    ex('部分选中',check('选择全部')+row(check('设计','checked'),check('开发')),r=>{
      const [all,...items]=r.querySelectorAll('input');
      const sync=()=>{all.checked=items.every(x=>x.checked);all.indeterminate=!all.checked&&items.some(x=>x.checked);};
      all.onchange=()=>items.forEach(x=>x.checked=all.checked);items.forEach(x=>x.onchange=sync);sync();
    }));
  add('radio','单选框','Radio','check','从互斥选项中选择其一。','name 同组共用名称|checked 默认选中项',
    ex('计费周期',row(check('按月','name="billing" checked','radio'),check('按年','name="billing"','radio'))),
    ex('访问权限',check('团队成员','name="scope" checked','radio')+check('公开访问','name="scope" disabled','radio')));
  add('switch','开关','Switch','sliders','即时切换一项独立设置。','.switch 开关外框|.sm 紧凑尺寸|checked 开启',
    ex('默认与紧凑',row(sw('消息提醒','checked'),sw('自动保存','','sm'))),ex('禁用状态',row(sw('跟随系统','checked disabled'),sw('共享位置','disabled'))));
  add('slider','滑块','Slider','sliders','从连续或分档区间选择数值。','.range 范围控件|data-range-out 输出选择器|data-range-suffix 数值单位',
    ex('音量','<input class="range" type="range" value="68" aria-label="音量" data-range-out="#vol" data-range-suffix="%"><output id="vol"></output>'),
    ex('离散步进','<input class="range" type="range" min="0" max="10" step="2" value="4" aria-label="步进" data-range-out="#steps"><output id="steps"></output>'));
  add('rating','评分','Rate','star','选择星级，再次点击当前等级可清空。','Atlas.rating(root, options) 返回 set(value)|max 星级上限|readonly 只读|atlas:change 数字评分',
    ex('五星评分',target,r=>Atlas.rating(r.firstElementChild,{value:4})),ex('只读三星',target,r=>Atlas.rating(r.firstElementChild,{value:2,max:3,readonly:true})));
  add('date','日期选择','DatePicker','calendar','自定义日历支持切换年月、方向键、清空和跳转今天。','UI.datePicker(input) 返回 open、close、sync、destroy|type="date" 自动绑定|min / max 可选边界|data-native 使用系统日期选择',
    ex('选择单日','<input type="date" aria-label="日期" value="2026-12-16">'),
    ex('日期区间',row('<label class="field">开始<input type="date"></label>','<label class="field">结束<input type="date"></label>'),r=>{const [a,z]=r.querySelectorAll('input');a.onchange=()=>z.min=a.value;z.onchange=()=>a.max=z.value;}));
  add('time','时间选择','TimePicker','clock','使用系统控件选择本地时间或预约时刻。','type="time" 本地时间|step 步长单位为秒',
    ex('提醒时间','<input type="time" aria-label="提醒时间" value="09:30">'),ex('精确到秒','<input type="time" aria-label="开始时间" step="1" value="14:00:25">'));
  add('tags','标签输入','TagInput','tag','回车添加标签，退格移除上一项。','.tags-field 标签容器|data-value 初始值以逗号分隔',
    ex('已有标签','<div class="tags-field" data-value="设计,研发"><input type="text" placeholder="添加成员组"></div>'),
    ex('空白输入','<div class="tags-field"><input type="text" placeholder="输入关键词后回车"></div>'));
  const upload='<div><div class="upload" tabindex="0" role="button">'+i('upload')+'<b>点击或拖入文件</b><small>仅在本地暂存</small><input type="file" multiple></div><div data-upload-list></div></div>';
  add('upload','上传','Upload','upload','在浏览器内选择文件、拖放和移除待上传项。网络提交由宿主处理。','.upload 拖放区域|multiple 允许多选|data-upload-list 文件队列',
    ex('文件队列',upload),ex('图片选择',upload.replace('multiple','accept="image/*" multiple').replace('拖入文件','拖入图片')));
  group('feedback','反馈','bell');
  add('alert','通知条','Alert','info','在当前上下文保留一条需要持续关注的消息。','.notice 基础提示|.ok / .warn / .err 状态样式',
    ex('常驻消息','<div class="notice">新版本已就绪，重新打开页面后生效。</div><div class="notice ok">全部文件已同步。</div>'),
    ex('警告与错误','<div class="notice warn">存储空间即将用尽。</div><div class="notice err" role="alert">网络连接中断。</div>'));
  add('toast','轻提示','Toast','message','短暂反馈操作结果，不打断当前任务。','UI.toast(message, type, ms) 显示提示|type ok、warn、err|ms 默认 2800 毫秒',
    ex('成功与失败',row(b('保存成功'),b('保存失败','secondary sm')),r=>{const [a,z]=r.querySelectorAll('button');a.onclick=()=>UI.toast('已保存');z.onclick=()=>UI.toast('保存失败，请稍后重试','err');}),
    ex('延长提示',row(b('查看提醒','ash sm')),r=>r.querySelector('button').onclick=()=>UI.toast('请在 5 分钟内完成验证','warn',5000)));
  add('modal','对话框','Modal','maximize','承载短任务，支持 Esc 关闭并将焦点归还给触发按钮。','UI.modal(options) 返回 el、close|narrow / wide 面板尺寸|body 可信 HTML|actions 操作数组',
    ex('简洁提示',row(b('查看详情')),r=>r.querySelector('button').onclick=()=>UI.modal({title:'版本已更新',desc:'现在可以使用离线组件目录。',narrow:true,actions:[{label:'知道了',onClick:UI.closeModal}]})),
    ex('输入资料',row(b('创建项目','ink sm')),r=>r.querySelector('button').onclick=()=>UI.modal({title:'新建项目',body:'<input type="text" aria-label="项目名称" placeholder="项目名称">',actions:[{label:'创建',onClick(btn){const v=btn.closest('.modal-box').querySelector('input').value.trim();if(!v)return UI.toast('请填写项目名称','err');UI.closeModal();UI.toast('已创建 '+v);}}]})));
  add('confirm','确认框','Confirm','alert','在执行关键操作前确认后果，异步返回用户决定。','UI.confirm(options) 返回 Promise<boolean>|danger 危险操作|okText 确认文案',
    ex('普通确认',row(b('结束编辑','secondary sm')),r=>r.querySelector('button').onclick=async()=>{if(await UI.confirm({title:'结束编辑',message:'草稿将自动保存，确定结束吗？'}))UI.toast('已退出编辑');}),
    ex('危险确认',row(b('删除草稿','danger-ghost sm')),r=>r.querySelector('button').onclick=async()=>{if(await UI.confirm({title:'删除草稿',message:'删除后无法恢复，确定删除吗？',danger:true,okText:'删除'}))UI.toast('草稿已删除');}));
  add('drawer','抽屉','Drawer','columns','保留页面上下文，在侧面查看资料或编辑。','UI.drawer(options) 右侧面板|size sm、md、lg|UI.closeDrawer() 关闭',
    ex('详情尺寸',row(...['sm','md','lg'].map(n=>b(n,'secondary sm'))),r=>r.querySelectorAll('button').forEach(btn=>btn.onclick=()=>UI.drawer({title:'成员详情',size:btn.textContent,body:'林知远 · 产品设计'}))),
    ex('偏好设置',row(b('编辑偏好')),r=>r.querySelector('button').onclick=()=>UI.drawer({title:'偏好设置',body:'<label class="switch"><input type="checkbox" checked><span class="track"></span>消息提示</label>'})));
  add('tooltip','文字提示','Tooltip','help','悬停或键盘聚焦时解释简短操作。','data-tip 提示文字|aria-label 图标按钮名称',
    ex('文字触发',row('<button class="btn ash sm" data-tip="使用本地缓存生成预览">预览说明</button>')),ex('图标触发',row('<button class="btn secondary sm icon-btn" data-tip="默认有效期为七天" aria-label="有效期">'+i('clock')+'</button>')));
  const pop=r=>r.querySelector('button').onclick=e=>Advanced.popover(e.currentTarget,{align:'left',html:'<div class="po-head"><b>同步状态</b><span>刚刚</span></div><div class="po-item">已同步 3 个文件</div>'});
  add('popover','气泡卡片','Popover','message','在触发器旁展示详细内容或交互控件。','Advanced.popover(trigger, options) 锚定触发器|align 对齐方向|onMount(el) 初始化内容',
    ex('同步详情',row(b('同步详情','secondary sm')),pop),
    ex('快速控制',row(b('调整音量')),r=>r.querySelector('button').onclick=e=>Advanced.popover(e.currentTarget,{align:'left',html:'<label>音量<input class="range" type="range"></label>',onMount:Advanced.init})));
  add('progress','进度','Progress','activity','用条形或圆环表达任务进度与配额。','.meter > i 设置宽度百分比|--pct 圆环进度|--ring-size 圆环直径',
    ex('线性进度',meter(36)+meter(72,'warn')+meter(90,'bad')),ex('不同尺寸',row(ring(28,64),ring(55),ring(86,108))));
  const sk='<div class="at-flow" aria-busy="true"><div class="sk" style="height:28px;width:36%"></div><div class="sk" style="height:14px"></div><div class="sk" style="height:14px;width:74%"></div></div>';
  add('skeleton','骨架屏','Skeleton','layers','为异步内容预留空间，减少加载时的布局跳动。','.sk 占位表面|aria-busy 表示加载中',
    ex('段落占位',sk),ex('加载与完成',sk+row(b('加载内容','ash sm')),r=>r.querySelector('button').onclick=e=>{const btn=e.currentTarget,box=r.firstElementChild;btn.disabled=true;setTimeout(()=>{box.setAttribute('aria-busy','false');box.textContent='全部内容已加载';btn.remove();},850);}));
  add('empty','空状态','Empty','folder','解释当前没有数据的原因，并提供可行的下一步。','.empty 空态容器|.empty-title 标题',
    ex('空文件夹','<div class="empty">'+i('folder')+'<b class="empty-title">没有文件</b>拖入文件即可添加</div>'),ex('无匹配项','<div class="empty">'+i('search')+'<b class="empty-title">未找到结果</b>尝试其他关键词</div>'));


  group('navigation','导航','compass');
  const fluid=labels=>'<div class="nav">'+labels.map((l,j)=>`<a href="#panel" class="${j?'':'active'}">${l}</a>`).join('')+'</div>';
  const fluidInit=r=>r.querySelectorAll('a').forEach(a=>a.onclick=e=>{e.preventDefault();r.querySelector('.active').classList.remove('active');a.classList.add('active');r.lastElementChild.textContent=a.textContent;});
  add('navigation','导航菜单','Navigation','compass','在一级视图间切换，胶囊高亮跟随当前项目。','.nav 胶囊容器|.active 当前视图|Motion.nav(root) 初始化流体高亮',
    ex('工作台',row(fluid(['概览','成员','账单']))+'<output>概览</output>',fluidInit),ex('双选导航',row(fluid(['图片','视频']))+'<output>图片</output>',fluidInit));
  add('tabs','标签页','Tabs','columns','切换当前区域的内容和筛选范围。','UI.tabs(root, options) 返回 activate(button)|data-tab 项目标识|onChange(value, button) 切换回调',
    ex('页面级',nav(['全部','处理中','已完成'])+'<output>当前选择 · 全部</output>',tabInit),
    ex('面板内',nav(['预览','代码'],'tabs')+'<output>当前选择 · 预览</output>',tabInit));
  add('pager','分页','Pagination','more','将长列表按页展示，支持首尾边界和省略。','UI.pager(root, options) 分页器|page 当前页，从 1 开始|total 记录数|pageSize 每页条数|variant round、outline、simple、jump、text|onChange(page) 页码变化',
    ex('短列表',target,r=>UI.pager(r.firstElementChild,{page:1,total:30,pageSize:10})),
    ex('长列表',target+'<output>第 6 页</output>',r=>UI.pager(r.firstElementChild,{page:6,total:210,pageSize:10,onChange(p){r.lastElementChild.textContent='第 '+p+' 页';}})));
  const dropdown=(id,label)=>`<div class="dropdown"><button class="btn secondary sm dropdown-toggle">${label}${i('chevron')}</button><div class="dropdown-menu"><button data-choice="${id}">按名称排序</button><button data-choice="${id}">按日期排序</button></div></div><output></output>`;
  const menuInit=r=>{
    const key=r.querySelector('[data-choice]').dataset.choice;
    document.addEventListener('click',e=>{const btn=e.target.closest('[data-choice]');if(btn&&btn.dataset.choice===key)r.lastElementChild.textContent=btn.textContent;});
  };
  add('dropdown','下拉菜单','Dropdown','chevron','将低频命令收纳到按钮中，菜单自动挂到页面顶层。','.dropdown-toggle 触发器|.dropdown-menu 菜单|document 监听菜单点击',
    ex('排序菜单',dropdown('sort','排序'),menuInit),ex('紧凑菜单',dropdown('small','更多').replace('secondary sm','ash xs'),menuInit));
  add('steps','步骤条','Steps','sort','表达流程进度和已经完成的步骤。','.steps 步骤列表|.done 已完成|.current 进行中',
    ex('订单进度',t.steps),ex('两步验证','<ul class="steps"><li class="current"><span class="step-no">1</span>填写资料<span class="step-line"></span></li><li><span class="step-no">2</span>验证</li></ul>'));
  const vertical=r=>Atlas.sideNav(r.firstElementChild,{items:[
    {name:'工作台',icon:'dashboard'},{name:'项目',children:['进行中','已归档']},{name:'设置',icon:'settings',children:['个人资料','偏好设置']}
  ]});
  const folded=r=>Atlas.sideNav(r.firstElementChild,{collapsed:true,items:[
    {name:'收件箱',icon:'mail'},{name:'已发送',icon:'send'},{name:'星标邮件',icon:'star'},{name:'回收站',icon:'trash'}
  ]});
  add('sidenav','伸缩侧栏','SideNav','columns','将纵向菜单收起为图标栏，或按属性分组展开子项。','Atlas.sideNav(root, options) 返回 fold(boolean)、panel|items 每项可传 name、icon、children|collapsed 初始收起|onChange(name, panel, item) 渲染对应内容',
    ex('树形分组',target,vertical),ex('仅图标 · 可展开',target,folded),
    ex('属性面板',target,r=>Atlas.sideNav(r.firstElementChild,{items:[{name:'外观',icon:'sliders',children:['圆角','透明度']},{name:'布局',icon:'columns',children:['宽度','间距']}],onChange(name,panel){
      const label=document.createElement('label'),slider=document.createElement('input');
      slider.type='range';slider.max=name==='透明度'?100:48;slider.value=slider.max;
      const unit=name==='透明度'?'%':'px';
      slider.oninput=()=>label.textContent=name+' · '+slider.value+unit;
      slider.oninput();slider.setAttribute('aria-label',name);panel.replaceChildren(label,slider);
    }})));
  all.find(c=>c.id==='navigation').examples.push(ex('纵向 · 分类子菜单',target,vertical),ex('侧栏 · 图标模式',target,folded));

  group('motion','动效','motion');
  add('glow','流光','Glow','sparkle','沿按钮或卡片边缘绘制柔和的流光，悬停时加速。','.glow-btn 按钮光环|.glow-card 单色卡片光环',
    ex('按钮流光',row(b(i('sparkle')+'开始创作','glow-btn'),b('生成摘要','ink glow-btn'),b('更多','paper glow-btn')),clickDemo),
    ex('卡片流光','<article class="card glow-card">Atlas Studio · 创作工作区</article>'));
  add('spotlight','指针追光','Spotlight','sun','让卡片边缘对指针位置产生柔和的局部响应。','data-spotlight 追光颜色|--spot-size 影响半径',
    ex('边缘追光','<div class="card" data-spotlight="var(--color-accent)">移动指针查看边缘光带</div>'),
    ex('中性追光','<div class="card" data-spotlight="var(--color-text-secondary)" style="--spot-size:150px">小范围追光</div>'));
  add('expand','原位展开','Expand','maximize','从卡片所在位置过渡到详情浮层，关闭后回到原位置。','data-expand 触发卡片|.expand-detail 展开后内容',
    ex('转化明细',t.expand),ex('订单详情',t.expand2));
  add('reveal','渐次浮现','Reveal','motion','用于展示型内容，数据表格保持即时呈现。','data-reveal 进入视口显示|Motion.reveal(root) 绑定观察器',
    ex('介绍文案','<div data-reveal class="at-panel">欢迎使用 Atlas UI</div>'),ex('功能介绍','<div class="at-grid" data-reveal>'+panel('轻量')+panel('原生')+panel('离线')+'</div>'));
  add('carousel','透视轮播','Carousel','image','通过拖动、按钮或方向键浏览卡片。','data-carousel 轮播容器|.carousel-card 轮播项|data-color 背景色变量',
    ex('功能轮播',t.carousel),ex('中性背景',t.carousel.replaceAll('var(--color-accent)','var(--color-text-tertiary)')));
  add('overview','堆叠总览','Overview','grid','在堆叠和网格之间切换，点击卡片将它置顶。','data-overview 视图容器|data-overview-btn 总览开关',
    ex('工作区卡片',t.overview),ex('资源面板',t.overview.replace('工作区','资源库').replace('用户','素材').replace('订单','项目').replace('权限','收藏')));
  add('dock','停靠栏','Dock','layers','悬停时相邻工具依次抬起，点击显示工具名称。','data-dock 容器|.dock-item 快捷操作|.at-dock 内嵌布局',
    ex('完整工具栏','<div class="at-dock">'+t.dock+'</div>'),ex('精简工具栏','<div class="at-dock"><div class="dock" data-dock>'+['搜索','添加','下载'].map((n,j)=>`<button class="dock-item" data-label="${n}" aria-label="${n}">${i(['search','plus','download'][j])}</button>`).join('')+'</div></div>'));
  const effects=[
    ['ripple','点击涟漪','Ripple','pointer','从点击位置向外扩散，键盘触发时从中心展开。','确认选择','已选择','加入清单','已加入'],
    ['magnet','磁吸按钮','Magnet','compass','指针靠近时跟随，移开后弹回。点击可切换状态。','关注','已关注','订阅更新','已订阅'],
    ['tilt','悬停倾斜','Tilt','layers','指针在卡面上移动时产生有景深的倾斜反馈。','Atlas Pass','ACTIVE','Design Club','MEMBER'],
    ['flip','卡片翻面','Flip','refresh','点击在正面和背面之间切换。','查看答案','Typography','查看编号','AT–042'],
    ['countup','数字滚动','CountUp','chart','点击演示从起点到目标值的减速计数，再次点击倒放。','0','12800','100','24'],
    ['scramble','字符解码','Scramble','code','点击让字符依次收敛到目标文本。','ATLAS','DESIGN','******','A7F019'],
    ['like','点赞粒子','Reaction','heart','选中图标时弹跳，并沿圆周散开粒子。','喜欢','已喜欢','收藏','已收藏'],
    ['success','完成变形','SuccessMorph','save','点击预览按钮从待提交到成功的外观变化。','保存','保存完成','同步','已同步'],
    ['shake','提醒摇摆','BellShake','bell','切换提醒状态时，图标围绕顶部支点摇摆。','接收提醒','已开启','订阅通知','已订阅'],
    ['wipe','遮罩揭示','Wipe','crop','点击使用裁切遮罩揭示下一段内容。','第一章','第二章','封面','序言'],
    ['ticker','无缝滚动','Marquee','arrowRight','循环展示内容，悬停或点击暂停。','ATLAS　·　DESIGN　·　SYSTEM　·　UI　·','', '产品设计　 /　 动效　 /　 排版　 /　 开发　 /',''],
    ['wave','律动声波','Wave','music','使用错峰缩放模拟音频节奏，适用于正在播放状态。','声波','','节拍',''],
    ['typing','正在输入','Typing','message','用依次跳动的圆点表现短暂等待。','正在输入','','正在思考',''],
    ['pulse','脉冲提示','Pulse','activity','波纹从中心向外衰减，适用于在线或录制状态。','在线','','录制中','']
  ];
  for(const [id,name,en,glyph,desc,first,next,second,other] of effects){
    const loop=['ticker','wave','typing','pulse'].includes(id);
    const specimen=(alt,label,after)=>{
      const icon=alt&&id==='like'?'star':alt&&id==='pulse'?'volume':glyph;
      const marks=(n,particle=false)=>Array.from({length:n},(_,j)=>`<i aria-hidden="true" style="${particle?'--angle:'+360*j/n+'deg':'--n:'+j}"></i>`).join('');
      let body;
      if(loop){
        body=(id==='ticker'?`<div class="fx-tape"><div><span data-face>${label}</span><span aria-hidden="true">${label}</span></div></div>`:
          `<div class="fx-points">${id==='pulse'?i(icon):''}${marks(id==='wave'?(alt?9:19):3)}</div><span data-face class="muted">${label}</span>`)+b('暂停','ash xs');
      }else{
        const simple=['countup','scramble','flip','wipe','tilt'].includes(id);
        body=`<button type="button" aria-pressed="false" aria-label="${name} · ${label}"><span data-face>${simple?label:i(icon)+'<span data-label>'+label+'</span>'}</span>${id==='flip'?'<span class="fx-back" aria-hidden="true">'+after+'</span>':''}${id==='like'?marks(12,true):''}</button>`;
      }
      const styles={flip:['水平翻面','垂直翻面'],wipe:['横向揭示','圆形揭示'],countup:['递增','递减'],ticker:['向左滚动','向右滚动']};
      return ex(styles[id]?.[+alt]||label,`<div class="at-fx" data-effect="${id}" data-next="${after}" ${alt?'data-alt':''}>${body}</div>`,r=>Motion.effect(r.firstElementChild));
    };
    add(id,name,en,glyph,desc,'Motion.effect(root) 初始化，返回 play()、destroy()|data-effect '+id+'|'+(loop?'data-alt 切换展示样式':'data-next 切换后的文本')+'|prefers-reduced-motion 跟随系统偏好',specimen(false,first,next),specimen(true,second,other));
  }

  const pauseMotion=root=>{
    const stage=root.firstElementChild,btn=root.querySelector('[data-pause]');
    btn.onclick=()=>{
      const paused=stage.toggleAttribute('data-paused');
      btn.textContent=paused?'继续动效':'暂停动效';
    };
  };
  const pauseBtn='<button type="button" class="btn secondary xs" data-pause>暂停动效</button>';
  const scene=(style,kicker,title,desc)=>`<article class="card at-feature ${style}">
    <small>${kicker}</small><strong>${title}</strong><p>${desc}</p>${pauseBtn}
  </article>`;
  add('ambient','动态背景','Ambient','layers','把动效限制在内容后方，适合专题页、空画布和播放器背景。','.at-fluid 流体轮廓|.at-drift 点阵平移|.at-contours 等高线|data-paused 暂停当前背景',
    ex('点阵漫游 · 设计画布',scene('at-drift','CANVAS / 01','无限画布','拖入图片或从空白画布开始。'),pauseMotion),
    ex('等高线 · 声音专题',scene('at-contours','FIELD RECORDINGS / 02','山谷回响','林间、溪畔和清晨的风声。'),pauseMotion),
    ex('流体背景 · 欢迎页',scene('at-fluid','ATLAS / STUDIO','早上好','上次编辑的三个项目已就绪。'),pauseMotion));
  const dots='<span class="at-loader" aria-hidden="true"><i></i><i></i><i></i></span>';
  add('loading','加载动效','Loading','refresh','进度未知时，用动画和文字说明当前任务。完成时撤下指示器。','.at-scan 扫描等待条|.at-loader 跳动圆点|role="status" 播报状态|data-paused 暂停演示',
    ex('内容加载 · 扫描条',`<div class="at-panel at-flow"><div class="inline"><span class="grow" role="status">正在读取素材库…</span>${pauseBtn}</div><span class="at-scan" aria-hidden="true"></span></div>`,pauseMotion),
    ex('行内加载 · 三点跳动',`<div class="at-row"><span class="inline grow" role="status">${dots} 正在生成字幕</span>${pauseBtn}</div>`,pauseMotion),
    ex('提交按钮 · 等待与完成',row(b('保存草稿'),'<output aria-live="polite"></output>'),root=>{
      const btn=root.querySelector('button'),status=root.querySelector('output');
      btn.onclick=async()=>{
        btn.disabled=true;
        btn.innerHTML='保存中 <span class="at-loader" aria-hidden="true"><i></i><i></i><i></i></span>';
        status.textContent='正在保存…';
        await new Promise(done=>setTimeout(done,1600));
        btn.disabled=false;
        btn.textContent='保存草稿';
        status.textContent='草稿已保存（模拟）';
      };
    }));
  const interactions=[
    ex('果冻 · 弹性形变',target,r=>Atlas.kinetic(r.firstElementChild,{effect:'jelly',title:'柔软边界'})),
    ex('雨滴 · 跟随指针',target,r=>Atlas.kinetic(r.firstElementChild,{effect:'rain',title:'落雨时分'})),
    ex('翻转 · 双面卡片',target,r=>Atlas.kinetic(r.firstElementChild,{effect:'flip',title:'另一面'})),
    ex('抖动 · 轻触反馈',target,r=>Atlas.kinetic(r.firstElementChild,{effect:'shake',title:'摇一摇'})),
    ex('马赛克 · 文字浮现',target,r=>Atlas.kinetic(r.firstElementChild,{effect:'mosaic',title:'像素之夏'}))
  ];
  add('cardfx','卡片互动','Card Effects','motion','移动鼠标或轻触卡片，体验五种互动效果。也可以用回车键触发。','Atlas.kinetic(root, options) 返回 destroy|effect jelly、rain、flip、shake、mosaic|title 卡片标题|subtitle 辅助文字',...interactions);
  extend('card',...interactions);
  group('media','音视频','play');
  add('audio','音频','Audio','music','点击迷你播放条的封面、文字或空白处收成唱片，再点唱片展开。播放、选歌和拖动进度不会收起播放条。音乐控制台使用模拟曲目。',
    'Atlas.media(root, options) 播放器实例|src URL 或 Blob|cover 封面地址或 Blob|setCover(value) 更换封面，null 移除|load(src,label,cover) 换曲，省略封面会清除旧图|picker 显示本地选择器|destroy() 释放本地地址|'+
    'Atlas.player(root, options) 返回 audio、select、floating、collapse、destroy|variant bar、mini、noise、photo、record、bubble|tracks 数组，包含 title、artist、cover、src、lyrics|lyrics 按时间排列的 [秒数, 歌词] 数组|position fixed 固定在视口底部，默认在容器内|'+
    'Atlas.miniPlayer(root, options) 迷你播放条，root 可传容器元素或选择器|src 单曲音频链接，也可直接将链接作为第二个参数|cover 封面地址|title 歌名|artist 歌手|tracks 多首歌时传歌曲对象数组，替代单曲配置|side 固定时可选 left 左下角或 right 右下角|collapsed 初始显示圆形唱片|collapse(true) 收成唱片，传 false 展开|play() 开始播放|pause() 暂停播放|select(index) 切歌并播放|destroy() 卸载并释放资源|'+
    'V3.music(root,options) 初始化控制台|covers 按曲序传入封面地址数组，缺省时自动绘制|setVariant(mode) card、bar、float',
    ex('专辑封面 · 音轨与本地文件',target,r=>Atlas.media(r.firstElementChild,{src:'assets/echo.wav',cover:'assets/echo.svg',title:'Echo · 清晨'})),
    ex('固定音源',target,r=>Atlas.media(r.firstElementChild,{src:'assets/echo.wav',picker:false,title:'Echo · 循环播放'}).player.loop=true));
  add('video','视频','Video','video','播放本地视频，切换封面或全屏观看。直播示例循环播放本地视频，支持发送弹幕和开关画面弹幕。',
    'Atlas.media(root, options) 返回 player、load、destroy|kind video|src 媒体地址或 Blob|poster 视频封面地址或 Blob，亦支持 cover|setCover(value) 替换海报|load(src,label,poster) 切换视频和海报|'+
    'Atlas.live(root, options) 返回 video、push、destroy|src 浏览器支持的直播源地址|stream MediaStream 媒体流|push(text, author) 接收弹幕|onSend(text) 连接自己的消息服务|sidebar 是否展示实时弹幕区',
    ex('视频封面 · 本地播放',target,r=>Atlas.media(r.firstElementChild,{kind:'video',src:'assets/orbit.webm',poster:'assets/orbit.svg',title:'Orbit · 绿波'})),
    ex('空状态',target,r=>Atlas.media(r.firstElementChild,{kind:'video',title:'视频审阅'})));
  const dock=ex('悬浮播放条 · 封面与逐句歌词',target,r=>Atlas.player(r.firstElementChild,{variant:'bar'}));
  const record=ex('黑胶唱片 · 播放时旋转',target,r=>Atlas.player(r.firstElementChild,{variant:'record'}));
  const noise=ex('颗粒噪波 · 动态频谱',target,r=>Atlas.player(r.firstElementChild,{variant:'noise'}));
  const photo=ex('全幅背景 · 专辑海报',target,r=>Atlas.player(r.firstElementChild,{variant:'photo'}));
  const orbPlayer=ex('唱片气泡 · 点击展开播放器与歌单',target,r=>Atlas.player(r.firstElementChild,{variant:'bubble'}));
  const room=ex('直播间 · 画面弹幕与右侧互动区',target,r=>Atlas.live(r.firstElementChild));
  const stage=ex('沉浸直播 · 仅画面弹幕',target,r=>Atlas.live(r.firstElementChild,{sidebar:false}));
  group('files','文件管理','folder');
  const sampleFiles=r=>Atlas.files(r.firstElementChild,{items:[new File(['# Atlas UI\n组件预览与使用说明'],'快速开始.md',{type:'text/markdown'}),new File(['name,count\nAtlas,48'],'访问统计.csv',{type:'text/csv'}),new File(['{"theme":"light"}'],'theme.json',{type:'application/json'})]});
  add('files','文件管理器','FileManager','folder','添加、拖入、检索、星标和下载文件。重命名与移除只影响当前列表。','Atlas.files(root, options) 返回 insert(files)、setView(mode)|view 列表 list、卡片 tiles、纯图标 icons|items File 数组|readonly 关闭增删改|atlas:change 列表变更事件',
    ex('个人文件',target,sampleFiles),ex('只读分享',target,r=>Atlas.files(r.firstElementChild,{readonly:true,items:[new File(['团队共享资料'],'项目说明.txt')]})));
  add('preview','文件预览','FilePreview','eye','从设备读取图片或纯文本，文本只按字面展示。','input[type="file"] 可见文件选择器自动应用当前配色和密度|accept 选择器文件类型|File.text() 读取文本|URL.revokeObjectURL 释放图片地址',
    ex('本地图片','<input type="file" accept="image/*" aria-label="选择图片"><img hidden alt="所选图片" style="max-width:100%;max-height:380px">',r=>r.firstElementChild.onchange=e=>{
      const f=e.target.files[0],img=r.lastElementChild;
      if(!f||!f.type.startsWith('image/'))return;
      if(img.src)URL.revokeObjectURL(img.src);
      img.hidden=false;img.src=URL.createObjectURL(f);
    }),ex('文本前 8 KB','<input type="file" accept=".txt,.md,.json,.csv" aria-label="选择文本"><pre class="at-panel" style="white-space:pre-wrap;overflow-wrap:anywhere">未选择文件</pre>',r=>r.firstElementChild.onchange=async e=>{const file=e.target.files[0];if(file)r.lastElementChild.textContent=await file.slice(0,8192).text();}));
  group('ai','AI 生成','sparkle');
  const chat=`<div class="chat-main at-chat">
    <div class="chat-log" aria-live="polite" data-chat-log></div>
    <div class="chat-compose">
      <div class="compose-files" aria-live="polite" data-chat-tray></div>
      <textarea rows="2" aria-label="消息" data-chat-input placeholder="输入消息，按 Enter 发送"></textarea>
      <div class="compose-bar">
        <input type="file" multiple hidden data-chat-files>
        <button class="btn ghost sm icon-btn" title="添加附件（仅本地）" aria-label="上传文件" data-chat-attach>${i('paperclip')}</button>
        <label class="at-model"><select aria-label="选择模型" data-chat-model><option>Atlas Flash</option><option>Atlas Pro</option><option>Atlas Code</option></select>${i('chevron')}</label>
        <span class="grow"></span>
        <button class="btn ghost sm icon-btn" title="清空会话" aria-label="清空会话" data-chat-clear>${i('trash')}</button>
        <button class="compose-send" data-chat-send aria-label="发送">${i('send')}</button>
      </div>
    </div>
  </div>`;
  const chatInit=r=>AI.chat(r.firstElementChild,{model:'Atlas Flash',emptyHTML:`<div class="at-welcome">
      <strong>今天想做点什么？</strong>
      <p>选择一个任务，或添加本地文件开始对话。</p>
      <div><button type="button" data-chat-prompt="帮我写一份设计评审清单" data-model="Atlas Flash">${UI.icon('list')}评审清单</button>
      <button type="button" data-chat-prompt="帮我梳理设计评审步骤" data-model="Atlas Pro">${UI.icon('layers')}拆解步骤</button>
      <button type="button" data-chat-prompt="写一个确认评审按钮" data-model="Atlas Code">${UI.icon('code')}生成代码</button></div>
    </div>`,reply:(text,index,{model,files})=>(files.length?'已附加 '+files.length+' 个本地文件，离线演示仅读取文件信息。\n\n':'')+(model==='Atlas Code'?'```html\n<button type="button" class="btn">确认评审</button>\n```':model==='Atlas Pro'?'**评审步骤**\n\n1. 描述用户的主要任务与完成路径。\n2. 用键盘和触屏分别操作一次。\n3. 对比不同宽度下的内容优先级。\n4. 按严重程度记录问题和复现步骤。':'**设计评审清单**\n\n- 检查空状态、错误和加载反馈\n- 使用键盘走通核心操作\n- 对照浅色和深色主题检查对比度\n- 在 390、960 和 1440 像素宽度下检查布局')});
  add('chat','AI 对话','Chat','bot','支持多轮消息、流式呈现、停止和重新生成。这里使用预设回复。','AI.chat(root, options) 对话实例|messages 历史消息|replies 预设回复|reply(text, index, {model, files}) 同步回复，附件为本地 File 数组|models 可选模型名称数组|setModel(name) 切换后续回复模型|destroy() 释放输入区监听并清空容器',
    ex('流式助手',chat,chatInit),ex('多轮会话 · 附件回执',chat,r=>AI.chat(r.firstElementChild,{model:'Atlas Pro',messages:[
      {role:'user',text:'可以发送哪些附件？'},{role:'ai',text:'点击回形针添加本地文件。这里会展示文件名与大小，文件保留在浏览器中。'}
    ],reply:(text,index,{model,files})=>model+' · 收到 '+Array.from(text).length+' 个字符和 '+files.length+' 个附件。'+files.map(f=>'\n\n'+f.name+' · '+UI.fmtSize(f.size)).join('')})));
  const studioInit=r=>{
    const studio=AI.studio(r.querySelector('[data-studio]'));
    const model=UI.select(r.querySelector('[data-studio-model]'),{
      small:true,value:'image',options:[{value:'image',label:'Atlas Image'},{value:'video',label:'Atlas Video'}],
      onChange(value){studio.setMode(value);sync();}
    });
    function sync(){model.setValue(r.querySelector('[data-studio-mode] .active').dataset.mode);}
    r.querySelectorAll('[data-studio-mode] button').forEach(btn=>btn.addEventListener('click',sync));
  };
  const art='<canvas style="width:100%;height:240px;border-radius:var(--radius-lg)" aria-label="种子图像"></canvas>';
  add('studio','生成画布','Studio','wand','调整比例、风格与种子，生成图片或动态预览。结果由本地 Canvas 绘制，不调用远程模型。','AI.studio(root) 绑定画布控件|data-studio-mode 图片或视频|data-studio-seed 随机种子',
    ex('图像与视频工作区',t.studio,studioInit),ex('单张快速预览',art,r=>AI.art.paint(r.firstElementChild,{seed:94,style:'minimal'})));
  add('art','种子图像','GenerativeArt','image','同一个种子和风格可以复现同一幅程序化画面。','AI.art.paint(canvas, options) 绘制画面|seed 整数种子|style photo、render、illustration、minimal',
    ex('插画生成',art+row(b('更换种子')),r=>{let seed=5;const paint=()=>AI.art.paint(r.firstElementChild,{seed:seed++,style:'illustration'});r.querySelector('button').onclick=paint;paint();}),
    ex('渲染效果',art,r=>AI.art.paint(r.firstElementChild,{seed:618,style:'render'})));
  add('markdown','富文本输出','Markdown','code','展示轻量 Markdown 标记或逐字输出内容。','AI.md(text) 转换为标记|AI.typewriter(el, text, options) 流式呈现|speed / chunk 间隔与每次字数',
    ex('即时预览','<textarea aria-label="Markdown">**项目目标**\n\n- 清晰\n- 易用</textarea><div class="at-panel"></div>',r=>{const a=r.firstElementChild;a.oninput=()=>r.lastElementChild.innerHTML=AI.md(a.value);a.oninput();}),
    ex('逐字输出',row(b('开始输出'))+'<output></output>',r=>r.querySelector('button').onclick=e=>{const btn=e.currentTarget;btn.disabled=true;AI.typewriter(r.lastElementChild,'让设计系统成为团队沟通的共同语言。',{speed:56,chunk:1,onDone(){btn.disabled=false;}});}));
  add('agents','智能体','Agents','bot','按名称与状态筛选智能体，创建或运行模拟任务。','AI.agents(root) 绑定列表|data-agent-grid 卡片容器|data-agent-search 搜索框',
    ex('智能体管理',t.agents,r=>AI.agents(r)),ex('运行状态',row(ava('研','accent'),'<b>研究助理</b>',sw('启用','checked','sm'))));
  add('models','模型配置','Models','sliders','演示提供商切换、参数调整与模拟连接测试。请使用虚构的密钥。','AI.models(root) 绑定配置面板|data-model-select 模型选择器',
    ex('提供商与参数',t.models,r=>AI.models(r)),ex('紧凑模型选择',target,r=>UI.select(r.firstElementChild,{small:true,value:'fast',options:[{label:'快速',value:'fast'},{label:'深度分析',value:'deep'}]})));
  group('social','社交互动','message');
  const discussion=r=>Atlas.discussion(r.firstElementChild,{messages:[{author:'林知远',text:'播放器的键盘操作已经补齐了。',likes:8},{author:'苏晚',text:'我来检查窄屏下的布局。',likes:4}]});
  add('comments','评论区','Comments','message','发布文本、点赞和取消点赞，交互仅保存在当前页面。','Atlas.discussion(root, options) 返回 append(message)|messages 初始消息|readonly 隐藏发布框|atlas:change 消息或点赞变化',
    ex('讨论与点赞',target,discussion),ex('空白讨论',target,r=>Atlas.discussion(r.firstElementChild)));
  const follow=r=>r.querySelectorAll('button').forEach(btn=>btn.onclick=()=>{const on=btn.getAttribute('aria-pressed')!=='true';btn.setAttribute('aria-pressed',on);btn.classList.toggle('ash',on);btn.textContent=on?'已关注':'关注';});
  add('profile','关注卡片','Profile','users','组合头像、用户简介与关注关系。','aria-pressed 当前关注状态|.avatar 用户头像',
    ex('推荐关注',row(ava('林','xl accent'),'<div class="grow"><b>林知远</b><div class="muted">产品设计师 · 上海</div></div>',b('关注')),follow),
    ex('已关注',row(ava('方','sm'),'方宁','<button class="btn xs ash" aria-pressed="true">已关注</button>'),follow));
  const conversation='<div class="at-conversation" role="log" aria-label="消息"></div>';
  add('bubble','聊天气泡','ChatBubble','message','逐条构建消息记录。组合左右气泡、系统提示、引用、文件与语音。','Atlas.bubble(root, message, options) 追加一条，返回 el 和 destroy()|text、author、time、status 文本与元信息|self 本人消息|system 居中提示|quote 引用文字|file 本地 File|audio 音频地址或 Blob|style 尾角 tail 或圆角 round|onQuote(label, message) 触发引用',
    ex('双侧对话 · 发送状态',conversation,r=>{
      const log=r.firstElementChild;
      Atlas.bubble(log,{system:true,text:'今天 09:30'});
      Atlas.bubble(log,{text:'周五的分享准备好了吗？',time:'09:30'},{name:'沈知'});
      Atlas.bubble(log,{self:true,text:'还差最后一页，午饭前发给你。',time:'09:32',status:'已读'});
    }),
    ex('群聊 · 引用回复',conversation+'<output aria-live="polite">点击消息旁的箭头引用</output>',r=>{
      const log=r.firstElementChild;
      const options={style:'round',onQuote:(text,m)=>{r.lastElementChild.textContent='引用 '+(m.author||'我')+' · '+text;}};
      Atlas.bubble(log,{author:'林一',text:'展厅几点开门？',time:'10:03'},options);
      Atlas.bubble(log,{self:true,quote:'展厅几点开门？',text:'周末上午十点。',time:'10:05'},{...options,index:1});
    }),
    ex('语音 · 播放与暂停',conversation,r=>{
      Atlas.bubble(r.firstElementChild,{author:'江予',text:'这是新剪辑的片头音乐。',time:'14:07'},{style:'round'});
      Atlas.bubble(r.firstElementChild,{author:'江予',audio:'assets/echo.wav',time:'14:08'},{style:'round'});
    }),
    ex('文件 · 下载与系统通知',conversation,r=>{
      Atlas.bubble(r.firstElementChild,{system:true,text:'南星加入了讨论组'});
      Atlas.bubble(r.firstElementChild,{file:new File(['灯光、音响、签到台'],'布展清单.txt'),time:'16:18',author:'南星'});
      Atlas.bubble(r.firstElementChild,{self:true,quote:'布展清单.txt',text:'我来负责音响。',time:'16:20'});
    }));
  const direct=r=>Atlas.messenger(r.firstElementChild,{sidebar:false,contacts:[{name:'林一',status:'在线 · 本地模拟',messages:[
    {text:'这周末去海边拍照吗？',time:'10:15'},{self:true,text:'好呀，日落前到？',time:'10:16'},
    {text:'嗯，五点在栈桥见。',quote:'好呀，日落前到？',time:'10:17'}
  ]}],reply:m=>m.file?'收到文件啦。':'好，路上见！'});
  const channel=r=>Atlas.messenger(r.firstElementChild,{style:'round',sidebar:false,contacts:[{name:'设计协作组',status:'3 位成员',messages:[
    {author:'顾远',text:'移动端的导航方案更新了。',time:'14:06'},
    {author:'程夏',text:'切换分类后还能看到同组组件吗？',time:'14:08'},
    {self:true,text:'可以，当前项会自动定位。',time:'14:10'},
    {author:'顾远',file:new File(['导航评审记录'],'评审记录.txt'),time:'14:11'}
  ]}],reply:()=>({author:'程夏',text:'收到，我同步到评审记录。'})});
  const inbox=r=>Atlas.messenger(r.firstElementChild,{style:'round',contacts:[
    {name:'设计协作组',status:'3 位成员 · 本地模拟',messages:[
      {author:'南星',text:'下周的展览，想用哪一张做主视觉？',time:'09:41'},
      {self:true,text:'我喜欢第二张。留白多一些，适合放英文标题。',time:'09:43'},
      {author:'江予',quote:'我喜欢第二张。',text:'同意。刚更新了展览简介，大家再看一下。',time:'09:46'},
      {author:'江予',file:new File(['海岸线 · 摄影作品展\n周六 10:00 开幕'],'展览简介.txt'),time:'09:47'}]},
    {name:'林一',unread:2,messages:[{text:'周六有空吗？',time:'09:12'},{text:'一起去看摄影展吧。',time:'09:13'}]},
    {name:'顾远',messages:[{text:'你听听，这段片头音乐怎么样？',time:'08:38'},{audio:'assets/echo.wav',time:'08:39'}]},
    {name:'文件助手',status:'仅限本次会话',messages:[]}
  ],reply:(m,t)=>t.name==='文件助手'?null:{author:t.name==='设计协作组'?'江予':'',text:m.file?'文件收到啦。':'收到，稍后联系。'}});
  add('messenger','即时聊天','Messenger','message','在私聊、群聊和会话列表间体验发送、引用与附件。所有回复均为本地模拟。','Atlas.messenger(root, options) 返回 open(index)、append(message)、destroy()|contacts 会话列表，包含 name、messages、unread|style 尖角 tail 或圆角 round|sidebar 显示会话列表|reply(message, thread) 模拟回复函数|onSend(message, thread) 发送回调',
    ex('私聊 · 双侧头像与气泡尾巴',target,direct),ex('群聊 · 圆角气泡与行内时间',target,channel),ex('多会话 · 未读与草稿',target,inbox));
  const chatPicture=ex('图片 · 点击放大',conversation,r=>{
    const log=r.firstElementChild;
    Atlas.bubble(log,{author:'南星',time:'20:15',image:'assets/night.svg'});
    Atlas.bubble(log,{self:true,quote:'[图片]',text:'这张很适合做唱片封面。',time:'20:16'});
  });
  const stamps=ex('表情包 · 居中时间',conversation,r=>{
    const log=r.firstElementChild;
    Atlas.bubble(log,{text:'今天的演出见！',time:'今天 18:00'},{name:'林一',timeMode:'row'});
    Atlas.bubble(log,{self:true,sticker:Atlas.stickers[1]});
  });
  const galleryChat=ex('图片与表情包 · 选择本机图片发送',target,r=>Atlas.messenger(r.firstElementChild,{
    sidebar:false,timeMode:'row',contacts:[{name:'夜航乐队',messages:[
      {time:'19:10',author:'小满',text:'新专辑的封面做好了。'},
      {time:'19:10',author:'小满',image:'assets/night.svg'},
      {time:'19:12',self:true,sticker:Atlas.stickers[0]}
    ]}],reply:m=>m.image?{sticker:'👍'}:{text:'收到啦！'}
  }));
  extend('bubble',chatPicture,stamps);
  extend('messenger',galleryChat);
  add('stickers','图片与表情包','Stickers','image','点回形针发送图片，点笑脸选择表情包。点击图片放大，按 Esc 关闭。','Atlas.bubble(root, message) 单条消息|image 图片地址或 Blob|sticker 表情文本或 {src, alt} 图片对象|Atlas.messenger(root, options) 可发送消息的会话|stickers 自定义表情数组|timeMode inline 昵称旁或 row 单独时间行',
    galleryChat,chatPicture,stamps);
  group('commerce','购物与下单','orders');
  const shopFront=ex('专辑与周边 · 商品列表',target,r=>Atlas.store(r.firstElementChild));
  const shopOne=ex('限量单品 · 库存控制',target,r=>Atlas.store(r.firstElementChild,{items:[
    {id:'vinyl',name:'夜航 · 首版黑胶',price:16800,stock:2,detail:'蓝紫渐变 / 限量 2 张',cover:'assets/night.svg'}
  ]}));
  const shopCart=ex('购物车 · 增减与移除',target,r=>Atlas.store(r.firstElementChild,{view:'cart',initial:{echo:1,night:2}}));
  const shopOrder=ex('提交订单 · 配送与备注',target,r=>Atlas.store(r.firstElementChild,{view:'order',initial:{night:1}}));
  const shopAPI='Atlas.store(root, options) 返回 snapshot、destroy|items 商品列表，含 id、name、detail、cover、price（分）、stock|initial 按商品 ID 预置数量|view product、cart 或 order|onChange(items) 购物车变化|onOrder(order) 提交回调，可异步返回订单编号对象';
  add('product','商品展示','Product','tag','展示价格、规格与库存。可加入购物车或进入结算。',shopAPI,shopFront,shopOne);
  add('cart','购物车','Cart','orders','调整数量、检查库存和合计金额，移除全部商品后可重新选购。',shopAPI,shopCart,
    ex('空购物车 · 返回选购',target,r=>Atlas.store(r.firstElementChild,{view:'cart'})));
  add('order','确认下单','Order','wallet','本地演示下单流程。正式接入时由服务端校验库存、价格并生成订单。',shopAPI,shopOrder,
    ex('组合订单 · 多件商品',target,r=>Atlas.store(r.firstElementChild,{view:'order',initial:{night:2,echo:1}})));
  group('other','其它','more');
  const sbInit=r=>{StatusBar.init(r);r.querySelectorAll('[data-sb-demo-mute],[data-sb-demo-console]').forEach(el=>el.onclick=()=>UI.toast('操作已触发（演示）'));};
  add('statusbar','状态栏','StatusBar','activity','切换迷你、悬浮与通栏模式，点击动态岛展开状态指标。','StatusBar.init(root) 初始化|data-mode float、bar、mini|data-expand up、down',
    ex('底部悬浮',t.statusbar,sbInit),ex('顶部锚定',t.statusbar2,sbInit));
  add('orb','消息气泡','MessageOrb','bell','点击气泡展开消息，查看后清除未读角标。','StatusBar.init(root) 初始化|data-sb-pos br、bl、tr、tl|notify() 新消息动效',
    ex('右下角',t.orb,sbInit),ex('顶部展开',t.orb2,sbInit));
  const win='<div class="stage at-stage"><div class="stage-top"><button class="stage-chip">新建窗口</button></div><div class="stage-layer"></div></div>';
  const windowInit=r=>{
    const stage=r.firstElementChild,btn=r.querySelector('button');
    btn.onclick=()=>{const chip=document.createElement('button');chip.className='stage-chip';chip.textContent='恢复';
      Advanced.window({stage,title:'随手记',w:Math.min(360,stage.clientWidth-24),h:210,y:48,html:'<textarea placeholder="写下灵感…" aria-label="笔记"></textarea>',
        onMinimize(api){btn.after(chip);chip.onclick=()=>api.restore();},onRestore(){chip.remove();},onClose(){chip.remove();}});
    };btn.click();
  };
  add('window','悬浮窗','Window','maximize','在限定舞台内拖动、缩放、最小化和恢复窗口。','Advanced.window(options) 窗口实例|stage 包含 .stage-layer 的容器|w / h 初始尺寸|onMount(el, api, body) 内容挂载',
    ex('多窗口笔记',win,windowInit),ex('独立工具窗',win.replace('新建窗口','打开便笺'),windowInit));
  add('console','控制台','Console','command','输入 help 查看模拟命令，使用上下方向键浏览输入历史。','Advanced.console(el, options) 初始化终端|header 标题栏|speed 日志间隔',
    ex('实时日志','<div style="height:290px"></div>',r=>Advanced.console(r.firstElementChild,{title:'workspace',speed:2200})),ex('精简终端','<div style="height:210px"></div>',r=>Advanced.console(r.firstElementChild,{header:false,prompt:'atlas >'})));
  add('pricing','套餐选择','Pricing','card','对比不同套餐，点击卡片突出当前选择。','.pricing 横向容器|.price-card 方案|aria-pressed 选中状态',
    ex('套餐对比',t.pricing),ex('计费方式',nav(['按月订阅','按年订阅'])+'<output>当前选择 · 按月订阅</output>',tabInit));
  add('login','快捷登录','Login','login','演示登录按钮与等待反馈，不发送身份信息。','data-demo-sso 登录渠道|disabled 等待授权',
    ex('选择登录方式',t.login,r=>r.querySelectorAll('button').forEach(btn=>btn.onclick=()=>{btn.disabled=true;setTimeout(()=>{btn.disabled=false;UI.toast('登录成功（模拟）');},700);})),
    ex('验证码登录',field('手机号码','placeholder="输入手机号"')+otp(4)));
  add('checkout','收银台','Checkout','wallet','模拟切换支付方式、倒计时和交易完成。二维码不可用于付款，请勿填写真实卡号。','V3.pay(root) 绑定模拟交易|data-pay-method 支付方式|data-pay-mock 模拟成功',
    ex('完整结算',t.pay,r=>V3.pay(r.firstElementChild)),ex('订单摘要',row('团队版 · 1 个月','<b>¥ 99.00</b>',b('确认订单')),r=>r.querySelector('button').onclick=()=>UI.toast('订单已确认（模拟）')));
  function extend(id,...specs){all.find(c=>c.id===id).examples.push(...specs);}
  extend('typography',
    ex('标题栏 · 操作与数量',`<div class="at-heading"><h2>团队成员</h2><span class="tag">24</span><span class="grow"></span>${b(i('plus')+'邀请','sm ink')}</div>`,clickDemo),
    ex('英文展示标题 · Display','<div class="at-editorial" lang="en"><small>ATLAS JOURNAL　 /　 VOL. 04</small><strong>Space to think.</strong><p>Notes on design, rhythm and everyday tools.</p></div>'),
    ex('章节索引 · 目录',`<nav class="at-index" aria-label="章节">${[['button','按钮','Button'],['icon','图标','Icon'],['typography','排版','Typography']].map(([id,name,en],j)=>`<a href="?c=${id}"><small>0${j+1}</small><b>${name}</b><span class="grow">${en}</span>${i('upRight')}</a>`).join('')}</nav>`),
    ex('引用 · 来源署名','<figure class="at-quote"><blockquote>好读的页面，让人一眼就能找到下一步。</blockquote><figcaption>Atlas 设计笔记 · 阅读节奏</figcaption></figure>'),
    ex('字母索引 · 快速定位',`<div class="at-letters">${['A','B','C','D','F','M','S'].map(k=>b(k,'ghost sm')).join('')}</div><output>A　Avatar · Alert</output>`,r=>{
      const entries={A:'Avatar · Alert',B:'Button · Badge',C:'Card · Chat',D:'Drawer · Divider',F:'FileManager',M:'Messenger · Modal',S:'Skeleton · SideNav'};
      r.querySelectorAll('button').forEach(btn=>btn.onclick=()=>{
        r.querySelector('[aria-pressed]')?.removeAttribute('aria-pressed');btn.setAttribute('aria-pressed',true);
        r.lastElementChild.textContent=btn.textContent+'　'+entries[btn.textContent];
      });r.querySelector('button').click();
    }));
  extend('pager',
    ex('圆形 · 实心选中',target,r=>UI.pager(r.firstElementChild,{page:3,total:50,variant:'round'})),
    ex('描边 · 方形按钮',target,r=>UI.pager(r.firstElementChild,{page:2,total:40,variant:'outline'})),
    ex('移动端 · 简洁计数',target,r=>UI.pager(r.firstElementChild,{page:3,total:120,variant:'simple'})),
    ex('文字 · 上一页与下一页',target,r=>UI.pager(r.firstElementChild,{page:1,total:230,variant:'text'})),
    ex('输入页码 · 回车跳转',target,r=>UI.pager(r.firstElementChild,{page:8,total:1660,variant:'jump'})));
  const skPerson='<div class="sk-row"><div class="sk circle"></div><div class="sk-col"><div class="sk title"></div><div class="sk sub"></div></div></div>';
  const phoneSk=html=>'<div class="at-phone-sk at-flow" aria-busy="true" aria-label="正在加载">'+html+'</div>';
  extend('skeleton',
    ex('移动端 · 图文动态',phoneSk(skPerson+'<div class="sk block"></div><div class="sk line"></div><div class="sk sub"></div>'+row('<div class="sk chip"></div>','<div class="sk chip"></div>'))),
    ex('移动端 · 消息列表',phoneSk('<div class="sk title"></div>'+skPerson.repeat(5))),
    ex('移动端 · 双列商品',phoneSk('<div class="sk line"></div><div class="at-sk-grid">'+('<div class="sk-col"><div class="sk block"></div><div class="sk sub"></div><div class="sk chip"></div></div>').repeat(4)+'</div>')),
    ex('移动端 · 对话气泡',phoneSk(('<div class="sk-row"><div class="sk circle"></div><div class="sk chat-sk"></div></div><div class="sk-row reverse-sk"><div class="sk circle"></div><div class="sk chat-sk"></div></div>').repeat(2))));
  extend('files',
    ex('纯图标 · 聚焦或轻触显示操作',target,r=>Atlas.files(r.firstElementChild,{view:'icons',items:[
      new File(['<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"><circle cx="64" cy="64" r="48"/></svg>'],'图形.svg',{type:'image/svg+xml'}),
      new File(['# 项目说明'],'项目说明.md'),new File(['{}'],'tokens.json'),new File(['任务,负责人'],'任务表.csv')
    ]})),
    ex('卡片 · 只读资料库',target,r=>Atlas.files(r.firstElementChild,{view:'tiles',readonly:true,items:[new File(['Atlas'],'品牌规范.txt'),new File(['# 访谈'],'访谈记录.md')]})));
  const helpOrb=t.orb.replace(' id="sbOrbDemo"','').replace('右下气泡 · 消息框向上弹出','在线帮助 · 点击咨询').replace('data-icon="bell"','data-icon="message"').replaceAll('3 条未读','1 条未读').replace('>3</span>','>1</span>').replace('<b>消息</b>','<b>在线帮助</b>').replace(/<div class="sb-msg-list">[\s\S]*?<\/button><\/div>\s*<\/div>\s*<\/div>\s*<\/div>$/, '<div class="support-chat"></div></div></div></div>');
  extend('orb',
    ex('悬浮客服 · 即时回复',helpOrb,r=>{
      StatusBar.init(r);
      Atlas.messenger(r.querySelector('.support-chat'),{sidebar:false,style:'round',contacts:[{name:'客服',status:'本地模拟',messages:[{text:'你好，有什么可以帮你？'}]}],reply:()=> '已收到。你可以在快速开始中查看接入方式。'});
    }),
    ex('左下角 · 圆角方形收件箱',t.orb.replace(' id="sbOrbDemo"','').replace('sb-stage-orb','sb-stage-orb square-orb').replace('data-sb-pos="br"','data-sb-pos="bl"').replace('右下气泡','左下收件箱').replace('data-icon="bell"','data-icon="mail"'),sbInit));
  const choices=(labels,name='',pills=false)=>`<div class="${pills?'at-filter-pills':'at-choices'}">${labels.map(([title,hint],j)=>
    check(hint?`<b>${title}</b><small>${hint}</small>`:title,(name?'name="'+name+'" ':'')+(j?'':'checked'),name?'radio':'check')).join('')}</div>`;
  extend('radio',
    ex('选择卡片 · 配送方案',choices([['标准配送','预计 2–3 天送达'],['次日达','明天 18:00 前送达'],['到店自取','凭取件码领取']],'shipping')),
    ex('胶囊单选 · 日期范围',choices([['今天'],['近 7 天'],['近 30 天'],['全部']],'period',true)));
  extend('checkbox',
    ex('多选卡片 · 导出内容',choices([['原始文件','保留分层信息'],['预览图','适合在线浏览'],['交付清单','包含文件名和版本']])),
    ex('筛选标签 · 可多选',choices([['摄影'],['排版'],['动效'],['空间'],['插画']],'',true)));
  extend('switch',
    ex('设置列表 · 带说明',`<div class="at-settings">${sw('新消息提醒<small class="desc">仅在收到私信时提醒</small>','checked')}${sw('自动下载<small class="desc">仅在无线网络下下载附件</small>')}${sw('静音时段<small class="desc">每日 22:00 至次日 08:00</small>','checked')}</div>`),
    ex('图标开关 · 消息提醒',`<label class="at-toggle-icon"><input type="checkbox" aria-label="接收提醒">${i('bell')}<span>提醒已关闭</span></label>`,r=>{
      const input=r.querySelector('input');
      input.onchange=()=>r.querySelector('label').lastElementChild.textContent=input.checked?'提醒已开启':'提醒已关闭';
    }));
  const controls=row(b('上一步','ash sm'),b('下一步'));
  extend('progress',
    ex('分段进度 · 项目里程碑',`<div class="at-segments" role="progressbar" aria-label="项目进度" aria-valuemin="0" aria-valuemax="5" aria-valuenow="2">${'<i></i>'.repeat(5)}</div><output></output>${controls}`,r=>{
      const segments=r.firstElementChild,[prev,next]=r.querySelectorAll('button');
      function update(n){
        [...segments.children].forEach((el,j)=>el.classList.toggle('done',j<n));
        segments.setAttribute('aria-valuenow',n);r.querySelector('output').textContent='已完成 '+n+' / 5';
        prev.disabled=n===0;next.disabled=n===5;
        prev.onclick=()=>update(n-1);next.onclick=()=>update(n+1);
      }
      update(2);
    }),
    ex('环形进度 · 存储容量',row(ring(72,104),'<div class="at-flow"><b>可用空间 28 GB</b><small class="muted">已使用 72 GB，共 100 GB</small></div>')));
  extend('avatar',
    ex('在线状态 · 个人名片',row(...['南星','程夏','江予'].map((n,j)=>`<span class="at-identity"><span class="at-presence ${j===1?'':'online'}">${ava(n[0],'lg')}</span><span>${n}<small>${j===1?'离线':'在线'}</small></span></span>`))),
    ex('方形图标 · 团队空间',row(...[['folder','素材库'],['layers','设计组'],['code','工程组']].map(([icon,label])=>`<span class="at-identity">${ava(i(icon),'lg at-square')}${label}</span>`))));
  extend('card',
    ex('项目封面 · 进入工作区',`<a class="at-project" href="index.html?app=board"><div>${i('columns')}<small>ATLAS / 01</small></div><strong>春季展览筹备 ${i('upRight')}</strong><span>项目看板 · 打开工作区</span></a>`),
    ex('操作卡 · 收藏项目',`<article class="at-panel at-row">${ava(i('folder'),'lg at-square')}<div class="grow"><b>品牌素材</b><div class="muted">18 个文件</div></div><button class="btn ash sm" aria-pressed="false">${i('star')}收藏</button></article>`,r=>{
      const btn=r.querySelector('button');btn.onclick=()=>{
        const on=btn.getAttribute('aria-pressed')!=='true';btn.setAttribute('aria-pressed',on);
        btn.innerHTML=UI.icon(on?'check':'star')+(on?'已收藏':'收藏');
      };
    }));
  extend('steps',
    ex('垂直步骤 · 可回退流程',`<ol class="at-steps">${[['上传文件','选择原始素材'],['检查内容','确认预览图和描述'],['提交审核','等待团队审核']].map(([name,hint],j)=>`<li><span>${j+1}</span><div><b>${name}</b><small>${hint}</small></div></li>`).join('')}</ol>${controls}`,r=>{
      const steps=r.querySelectorAll('li'),[back,next]=r.querySelectorAll('button');
      function show(index){
        steps.forEach((el,j)=>{
          el.classList.toggle('done',j<index);
          if(j===index)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');
          el.firstElementChild.innerHTML=j<index?UI.icon('check'):String(j+1);
        });
        back.disabled=!index;next.disabled=index===steps.length-1;
        back.onclick=()=>show(index-1);next.onclick=()=>show(index+1);
      }
      show(1);
    }));
  extend('divider',
    ex('纵向分隔 · 工具操作',`<div class="at-tools">${b(i('copy')+'复制','ghost xs')}<span role="separator" aria-orientation="vertical"></span>${b(i('edit')+'编辑','ghost xs')}<span role="separator" aria-orientation="vertical"></span>${b(i('save')+'保存','ghost xs')}</div>`,clickDemo),
    ex('虚线票据 · 合计',`<div class="at-receipt"><div>展览入场券 × 2<b>¥ 120</b></div><div>会员折扣<b>− ¥ 20</b></div><hr><div>实付<b>¥ 100</b></div></div>`));
  extend('tabs',
    ex('图标标签 · 视图模式',nav([i('grid')+'网格',i('list')+'列表',i('columns')+'分栏'])+'<output>当前选择 · 网格</output>',tabInit),
    ex('计数标签 · 消息状态',nav(['收件箱 <span class="tab-count">12</span>','星标 <span class="tab-count">3</span>','已归档 <span class="tab-count">8</span>'])+'<output>当前选择 · 收件箱 12</output>',tabInit));
  extend('slider',
    ex('字号调整 · 实时预览',`<div class="at-row"><span>字号</span><input type="range" class="range grow" aria-label="字号" min="12" max="36" value="20"><output>20 px</output></div><p style="font-size:20px">白昼渐长，风穿过松林。</p>`,r=>{
      const slider=r.querySelector('input');
      slider.oninput=()=>{r.querySelector('output').textContent=slider.value+' px';r.querySelector('p').style.fontSize=slider.value+'px';};
    }));
  // 4.3 · 结构、材质与内容组合。保留已有示例索引。
  const intro='清晨五点，我们沿着海堤走到灯塔。第一班渡轮划开海面的薄雾，留下低沉的汽笛声。录音师把话筒架在礁石背风的一侧，收下了浪花退去时，石子在浅水里滚动的声音。';
  extend('typography',
    ex('一行文字 · 文件标题',`<div class="at-copy"><b class="at-clamp">沿海采风计划 · 第一辑 · 海堤、渡轮与清晨的灯塔</b></div>`),
    ex('两行文字 · 标题与说明','<div class="at-copy"><b>海岸拾音</b><small>陈舟 · 现场录音师</small></div>'),
    ex('三行文字 · 栏目、标题与摘要','<div class="at-copy"><small class="mono">SOUND JOURNAL / 07</small><b>灯塔下的第一班渡轮</b><small>用一支话筒记录海岸线的清晨。</small></div>'),
    ex('长文省略 · 一行、两行、三行', [1,2,3].map(n=>`<div class="at-copy" style="max-width:24em"><small>最多 ${n} 行</small><span class="at-clamp" style="--lines:${n}">${intro}</span></div>`).join('\n')),
    ex('文章摘要 · 展开全文',`<div class="at-copy" style="max-width:32em"><b>海岸拾音日记</b><span class="at-clamp" style="--lines:2">${intro}</span></div>
      <div><button type="button" class="btn ash xs" aria-expanded="false">展开全文</button></div>`,root=>{
      const btn=root.querySelector('button');
      btn.onclick=()=>{
        const folded=root.querySelector('span').classList.toggle('at-clamp');
        btn.setAttribute('aria-expanded',String(!folded));
        btn.textContent=folded?'展开全文':'收起';
      };
    }));
  const picture=(src,title,caption,href)=>`<a class="at-cover-card" href="${href}"><img src="assets/${src}.svg" alt=""><small>${caption}</small><strong>${title} ${i('upRight')}</strong></a>`;
  extend('card',
    ex('流光卡片 · 重点推荐',scene('glow-card','ATLAS / PREMIERE','本周首映','《海岸拾音》第一集 · 周六 20:00'),pauseMotion),
    ex('流体卡片 · 专题入口',scene('at-fluid','SOUND / VOL. 07','潮汐之间','来自海岸的 12 段声音，收录于夏季特辑。'),pauseMotion),
    ex('图文卡片 · 封面叠字',picture('echo','清晨的海岸','声音档案 / 01','?c=audio')));
  extend('tag',
    ex('胶囊标签 · 内容分类',row('<span class="tag pill">自然录音</span>','<span class="tag pill accent">'+i('check')+' 已选</span>','<span class="tag pill">环境音乐</span>')),
    ex('深色标签 · 白字与图标',row('<span class="tag solid">独家</span>','<span class="tag solid pill">'+i('music')+' 无损音质</span>','<span class="tag solid mono">4K</span>')),
    ex('描边标签 · 素材格式',row(...['SVG','PNG','WEBM'].map(x=>'<span class="tag outline mono">'+x+'</span>'))),
    ex('组合标签 · 属性和值',row(...[['采样率','48 kHz'],['声道','立体声'],['授权','仅内部']].map(([label,value])=>`<span class="tag pair"><span>${label}</span><b>${value}</b></span>`))));
  extend('table',
    ex('图片缩略图 · 素材管理',target,root=>Atlas.table(root.firstElementChild,{
      columns:[{key:'title',label:'素材名称',thumbnail:'image',subtitle:'file'},{key:'kind',label:'类型',hideBelow:'sm'},{key:'used',label:'引用',numeric:true}],
      pageSize:3,rows:[
        {title:'晨雾',image:'assets/echo.svg',file:'echo.svg',kind:'专辑封面',used:16},
        {title:'绿波',image:'assets/orbit.svg',file:'orbit.svg',kind:'视频海报',used:8},
        {title:'未设置封面',file:'draft.wav',kind:'声音草稿',used:0},
        {title:'海岸拾音 · 候选封面与节目介绍',image:'assets/echo.svg',file:'coast.svg',kind:'设计稿',used:3}
      ]
    })),
    ex('宽幅缩略图 · 影片审阅',target,root=>Atlas.table(root.firstElementChild,{
      search:false,columns:[{key:'name',label:'影片',thumbnail:'poster',wide:true,subtitle:'cut'},{key:'owner',label:'负责人',hideBelow:'md'},{key:'state',label:'进度'}],
      rows:[{name:'Orbit',poster:'assets/orbit.svg',owner:'许晨',cut:'精剪版',state:'待审阅'},{name:'清晨',poster:'assets/echo.svg',owner:'林澈',cut:'预告片',state:'已通过'}]
    })));
  const chooseCover=root=>{
    const video=root.firstElementChild.hasAttribute('data-video');
    const media=Atlas.media(root.firstElementChild,video?
      {kind:'video',title:'Orbit · 绿波',src:'assets/orbit.webm',poster:'assets/orbit.svg',picker:false}:
      {title:'Echo · 清晨',src:'assets/echo.wav',cover:'assets/echo.svg',picker:false});
    const file=root.querySelector('input'),[open,clear]=root.querySelectorAll('button');
    open.onclick=()=>file.click();
    file.onchange=()=>{
      if(file.files.length)media.setCover(file.files[0]);
      file.value='';
    };
    clear.onclick=()=>media.setCover(null);
  };
  for(const id of ['audio','video']){
    extend(id,ex('自选封面 · 本地图片与移除',`<div ${id==='video'?'data-video':'data-audio'}></div>
      <div class="inline"><input type="file" hidden accept="image/*">${b('选择封面','secondary sm')}${b('移除封面','ghost sm')}</div>`,chooseCover));
  }
  extend('grid',
    ex('横向画廊 · 封面吸附',`<nav class="at-rail" aria-label="媒体精选">
      ${picture('echo','清晨','01 / 音频','?c=audio')}
      ${picture('orbit','绿波','02 / 影片','?c=video')}
      ${picture('echo','雾面海岸','03 / 专辑','?c=music')}
      ${picture('orbit','审阅室','04 / 项目','?app=review')}
    </nav>`));
  extend('description',
    ex('横向属性栏 · 影片参数','<dl class="at-summary"><div><dt>分辨率</dt><dd>1920 × 1080</dd></div><div><dt>帧率</dt><dd>30 fps</dd></div><div><dt>封装格式</dt><dd>WebM</dd></div><div><dt>音频</dt><dd>无音轨</dd></div></dl>'));
  extend('statistic',
    ex('并列指标 · 播放概览','<div class="at-data-strip">'+[metric('播放次数','18,260','近 7 天'),metric('听众','2,438','去重人数'),metric('完播率','76%','较上周增加 3 个百分点')].join('').replaceAll('card metric','metric')+'</div>'));
  extend('input',
    ex('前缀与后缀 · 公开地址','<label class="at-compound"><span>atlas.local /</span><input type="text" aria-label="公开路径" value="studio"><span>.html</span></label>'),
    ex('行内操作 · 复制编号',`<div class="at-compound">${i('file')}<input type="text" aria-label="素材编号" value="ATL-2026-0717" readonly>${b('复制','ash xs')}</div>`,root=>{
      root.querySelector('button').onclick=()=>UI.copy(root.querySelector('input').value);
    }));
  extend('number',
    ex('数量步进器 · 增减席位',`<div class="at-compound at-stepper"><button type="button" class="btn ash xs" aria-label="减少席位">${i('minus')}</button>
      <input type="number" aria-label="席位数" min="1" max="9" step="1" value="2" required>
      <button type="button" class="btn ash xs" aria-label="增加席位">${i('plus')}</button></div><output></output>`,root=>{
      const input=root.querySelector('input'),[minus,plus]=root.querySelectorAll('button');
      function sync(){
        minus.disabled=input.valueAsNumber<=1;
        plus.disabled=input.valueAsNumber>=9;
        root.querySelector('output').textContent=input.validity.valid?'共 '+input.value+' 个席位':'请输入 1 至 9 的整数';
      }
      minus.onclick=()=>{input.stepDown();sync();};
      plus.onclick=()=>{input.stepUp();sync();};
      input.oninput=sync;
      sync();
    }),
    ex('单位输入 · 播放时长','<label class="at-compound"><span>片头</span><input type="number" min="0" step="0.5" value="2.5" aria-label="片头时长（秒）"><span>秒</span></label>'));
  extend('search',
    ex('搜索建议 · 最近关键词',`<label class="at-compound">${i('search')}<input type="search" aria-label="搜索节目" placeholder="搜索节目"></label>
      <div class="inline"><small class="muted">最近搜索</small>${['清晨','海岸','绿波'].map(x=>b(x,'ash xs')).join('')}</div><output></output>`,root=>{
      const input=root.querySelector('input');
      input.oninput=()=>{
        root.querySelector('output').textContent=['清晨的海岸','绿波','清晨的第一班渡轮'].filter(x=>x.includes(input.value.trim())).join('　·　')||'没有匹配的节目';
      };
      root.querySelectorAll('button').forEach(btn=>btn.onclick=()=>{input.value=btn.textContent;input.oninput();input.focus();});
      input.oninput();
    }));
  extend('alert',
    ex('可撤销通知 · 列表移除',`<div class="notice inline" role="status">${i('info')}<span class="grow">已从稍后播放中移除《清晨》</span>${b('撤销','secondary xs')}</div>`,root=>{
      const btn=root.querySelector('button'),text=root.querySelector('.grow');
      btn.onclick=()=>{
        const undo=btn.textContent==='撤销';
        text.textContent=undo?'《清晨》已恢复到稍后播放':'已从稍后播放中移除《清晨》';
        btn.textContent=undo?'再次移除':'撤销';
      };
    }));
  extend('empty',
    ex('搜索无结果 · 清空条件',`<div class="at-panel at-drift at-feature"><small>素材库</small><strong>暂无匹配素材</strong><p>当前筛选：仅显示未归档视频</p>${b('清空筛选','secondary sm')}</div>`,root=>{
      root.querySelector('button').onclick=()=>{
        root.firstElementChild.classList.remove('at-drift');
        root.querySelector('strong').textContent='绿波';
        root.querySelector('p').textContent='全部素材 · 已归档视频 1 项';
        root.querySelector('button').remove();
      };
    }));
  extend('progress',
    ex('后台任务 · 不定进度切换',`<div class="at-flow"><div class="inline"><output class="grow">正在扫描音轨…</output>${b('模拟完成','secondary xs')}</div>
      <div class="at-scan" role="progressbar" aria-label="音轨扫描"></div></div>`,root=>{
      const btn=root.querySelector('button'),bar=root.querySelector('[role="progressbar"]');
      btn.onclick=()=>{
        const done=bar.classList.contains('at-scan');
        bar.className=done?'meter':'at-scan';
        bar.innerHTML=done?'<i style="width:100%"></i>':'';
        if(done)bar.setAttribute('aria-valuenow','100');else bar.removeAttribute('aria-valuenow');
        root.querySelector('output').textContent=done?'已扫描 16 条音轨':'正在扫描音轨…';
        btn.textContent=done?'重新扫描':'模拟完成';
      };
    }));
  extend('audio',dock,record,noise,photo,orbPlayer,
    ex('音乐控制台 · 专辑卡片与收藏',t.music,r=>V3.music(r.firstElementChild,{covers:['assets/echo.svg','assets/orbit.svg']})),
    ex('音乐控制台 · 紧凑通栏',t.bar,r=>V3.music(r.firstElementChild).setVariant('bar')));
  extend('video',room,stage);
  extend('orb',orbPlayer);
  extend('audio',ex('迷你播放条 · 点击收为唱片',target,r=>Atlas.miniPlayer(r.firstElementChild,{
    // 默认使用演示歌单。取消下面两行注释可播放自己的单曲。
    // src:'assets/echo.wav', cover:'assets/echo.svg', title:'清晨回声',
    // artist:'Atlas', lyrics:[[0,'晨雾刚刚散开'],[2,'风穿过空白的站台']],
    position:'inline',collapsed:false
  })));
  return {groups,all,get:id=>all.find(c=>c.id===id)};
})();

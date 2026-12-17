/* These apps use the public components directly or the same mounts as the docs. */
const Scenes = (() => {
  const {icon,esc}=UI;
  const sample=(id,index=0)=>Catalog.get(id).examples[index];
  const metric=(name,value,note)=>`<div class="card metric"><div class="k">${name}</div><div class="v">${value}</div><div class="s">${note}</div></div>`;
  const analytics={
    id:'analytics',name:'运营看板',icon:'activity',tags:['统计数值','图表','表格'],desc:'切换统计周期，查看访问趋势，导出各渠道的转化数据。',
    html:()=>`<div class="at-flow"><div class="inline"><div class="tabs raised"><button class="active" data-tab="7">近 7 天</button><button data-tab="30">近 30 天</button></div><div class="grow"></div><button class="btn sm ink" id="export">${icon('download')}导出 CSV</button></div>
      <div class="at-grid" id="totals"></div><div class="card"><div class="card-head"><h2>每日访问</h2><span class="tag">单位 · 次</span></div><div class="chart-wrap"><canvas class="at-chart" role="img" aria-label="访问量趋势"></canvas></div></div>
      <div class="card at-flow"><div class="card-head"><h2>渠道表现</h2></div><div class="at-flow" id="channels"></div></div></div>`,
    mount(root){
      const columns=[{key:'name',label:'渠道'},{key:'visits',label:'访问',numeric:true},{key:'signups',label:'注册',numeric:true}];
      const data=Atlas.table(root.querySelector('#channels'),{columns,rows:[],pageSize:4});
      let rows,chart;
      function show(count){
        const days=Array.from({length:+count},(_,j)=>j-count+1);
        rows=['自然搜索','直接访问','社区分享','邮件订阅','合作伙伴','活动推广'].map((name,i)=>{
          const visits=days.map(j=>Math.round((160-i*22)*(1.6+Math.cos(j*1.15+i*.31)+j*.014)));
          return {name,visits:visits.reduce((a,b)=>a+b),signups:Math.round(visits.reduce((a,b)=>a+b)*(.036+i*.017)),series:visits};
        });
        const daily=days.map((_,i)=>rows.reduce((sum,r)=>sum+r.series[i],0));
        const total=daily.reduce((a,b)=>a+b),signups=rows.reduce((sum,r)=>sum+r.signups,0);
        root.querySelector('#totals').innerHTML=metric('总访问量',total.toLocaleString(),'覆盖 6 个渠道')+metric('新增注册',signups.toLocaleString(),'近 '+count+' 天')+metric('转化率',(100*signups/total).toFixed(2)+'%','注册 / 访问');
        const series={labels:days.map(j=>j?(-j)+'天前':'今天'),series:[{name:'访问',data:daily}]};
        if(chart)chart.update(series);
        else chart=Advanced.chart.line(root.querySelector('canvas'),{...series,animate:false});
        data.update(rows);
      }
      show(7);UI.tabs(root.querySelector('.tabs'),{onChange:show});
      root.querySelector('#export').onclick=()=>{
        const csv=['渠道,访问,注册',...rows.map(r=>[r.name,r.visits,r.signups].join(','))].join('\r\n');
        const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv'}));a.download='渠道表现.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
      };
    }
  };
  const board={
    id:'board',name:'项目协作',icon:'columns',tags:['任务看板','弹窗','进度'],desc:'创建任务，拖动卡片或用方向按钮推进流程。任务保存在当前浏览器。',
    html:()=>`<div class="at-flow"><div class="inline"><b>Atlas 版本迭代</b><div class="grow"></div><button class="btn sm" id="newTask">${icon('plus')}添加任务</button></div>
    <div class="inline"><div class="meter grow"><i></i></div><output></output></div><div id="board"></div></div>`,
    mount(root){
      const key='atlas.board.v1';
      let tasks;
      try{tasks=JSON.parse(localStorage.getItem(key));}catch{}
      if(!Array.isArray(tasks))tasks=['整理图标清单','邀请用户试用','检查移动端交互','评审浅色主题','更新快速开始'].map((title,i)=>({title,column:Math.floor(i/2)}));
      const board=Atlas.board(root.querySelector('#board'),{items:tasks});
      function update(){
        const items=board.items(),done=items.filter(t=>t.column===2).length;
        root.querySelector('output').textContent=done+' / '+items.length+' 已完成';
        root.querySelector('.meter i').style.width=(100*done/(items.length||1))+'%';
      }
      root.querySelector('#board').addEventListener('atlas:change',()=>{update();try{localStorage.setItem(key,JSON.stringify(board.items()));}catch{UI.toast('浏览器禁止保存，刷新后将重置','warn');}});
      update();
      root.querySelector('#newTask').onclick=()=>UI.modal({title:'新建任务',narrow:true,body:'<input type="text" maxlength="60" placeholder="任务名称" aria-label="任务名称">',actions:[{label:'添加',onClick(btn){
        const value=btn.closest('.modal-box').querySelector('input').value.trim();
        if(!value)return UI.toast('请输入名称','warn');
        board.add(value);UI.closeModal();
      }}],onMount(box){box.querySelector('input').onkeydown=e=>{if(!e.isComposing&&e.key==='Enter')box.querySelector('[data-action]').click();};}});
    }
  };
  const drive={
    id:'drive',name:'团队文件库',icon:'folder',tags:['文件管理','上传','统计数值'],desc:'拖入本地文件并整理星标，统计信息随列表更新。刷新后文件列表重置。',
    html:()=>'<div class="at-flow"><div class="at-grid" id="file-stats"></div><div class="card" id="files"></div><div class="notice">文件仅在当前标签页中处理，下载可保存副本。</div></div>',
    mount(root){
      const items=[new File(['# Atlas 交付清单\n\n设计稿、源代码、使用说明'],'交付清单.md',{type:'text/markdown'}),new File(['name,amount\nAtlas,120'],'预算.csv',{type:'text/csv'}),new File(['{"mode":"light"}'],'配置.json',{type:'application/json'})];
      const stats=rows=>root.querySelector('#file-stats').innerHTML=metric('文件数量',rows.length,'当前会话')+metric('文件总量',UI.fmtSize(rows.reduce((a,b)=>a+b.file.size,0)),'本地文件')+metric('星标文件',rows.filter(r=>r.star).length,'重点关注');
      stats(items.map(file=>({file})));
      const list=root.querySelector('#files');
      list.addEventListener('atlas:change',e=>stats(e.detail));
      Atlas.files(list,{items});
    }
  };
  const review={
    id:'review',name:'影片审阅',icon:'video',tags:['视频播放','评论','评分'],desc:'暂停到需要修改的画面，发送时间标记。点击标记即可跳回对应片段。',
    html:()=>`<div class="scene-grid"><div class="at-flow"><div class="card at-flow"><div id="video"></div><div class="inline"><span>整体评分</span><div id="score"></div><output></output></div></div>
      <div class="card at-flow"><b>时间标记</b><form class="inline"><input class="grow input sm" type="text" placeholder="记录当前帧的修改建议" required maxlength="160" aria-label="修改建议"><button class="btn sm">添加标记</button></form><div class="at-flow" id="notes"></div></div></div>
      <div class="card at-flow"><b>评审讨论</b><div id="discussion"></div></div></div>`,
    mount(root){
      const {player}=Atlas.media(root.querySelector('#video'),{kind:'video',src:'assets/orbit.webm',poster:'assets/orbit.svg',title:'Orbit · 绿波',picker:false});
      Atlas.rating(root.querySelector('#score'));
      root.querySelector('#score').addEventListener('atlas:change',e=>root.querySelector('output').textContent=e.detail?e.detail+' / 5':'');
      Atlas.discussion(root.querySelector('#discussion'),{messages:[{author:'林知远',text:'第二段的节奏如何？请直接在画面上打点。',likes:3}]});
      const form=root.querySelector('form'),notes=root.querySelector('#notes');
      function mark(t,label){
        const btn=document.createElement('button');btn.className='at-line review-mark';btn.innerHTML='<b class="mono">00:'+t.toFixed(1).padStart(4,'0')+'</b> '+esc(label);
        btn.onclick=()=>{player.pause();player.currentTime=t;};
        notes.prepend(btn);
      }
      mark(2.3,'检查波峰的过渡');
      form.onsubmit=e=>{e.preventDefault();const text=form.elements[0].value.trim();if(text){mark(player.currentTime,text);form.reset();}};
    }
  };
  const creative={
    id:'creative',name:'AI 创作台',icon:'sparkle',tags:['对话','生成画布','智能体'],desc:'在对话、图像与智能体之间切换。对话使用预设回复，画面由浏览器在本地绘制。',
    html:()=>'<div class="at-flow"><div><div class="tabs raised"><button data-tab="chat" class="active">对话</button><button data-tab="studio">生成画布</button><button data-tab="agents">智能体</button></div></div><section class="at-flow" id="creative"></section></div>',
    mount(root){
      const stage=root.querySelector('#creative');
      function show(id){
        let pane=stage.querySelector('[data-view="'+id+'"]');
        [...stage.children].forEach(el=>el.classList.toggle('hidden',el!==pane));
        if(pane)return;
        const spec=sample(id);
        pane=document.createElement('div');pane.dataset.view=id;pane.className='at-flow';pane.innerHTML=spec.html;stage.append(pane);
        UI.bindAll(pane);Advanced.init(pane);spec.mount(pane);
      }
      UI.tabs(root.querySelector('.tabs'),{onChange:show});show('chat');
    }
  };
  const messenger={
    id:'messenger',name:'消息中心',icon:'message',tags:['多会话','聊天气泡','文件'],desc:'查看未读、切换会话、引用回复或发送本地文件。消息仅在当前页面保留，回复为模拟内容。',
    html:()=>'<div id="inbox">'+sample('messenger',2).html+'</div>',
    mount(root){sample('messenger',2).mount(root.querySelector('#inbox'));}
  };
  return [analytics,board,drive,review,creative,messenger];
})();

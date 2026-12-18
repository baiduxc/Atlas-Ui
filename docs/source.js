/* 文档专用。高亮只处理展示副本，复制与导出仍读取原始示例。 */
const SourceView = (() => {
  const {esc,icon}=UI;
  const token=(name,value)=>'<span class="src-'+name+'">'+esc(value)+'</span>';
  const jsTokens=/(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|`(?:\\[\s\S]|[^`\\])*`)|(\b(?:const|let|var|function|return|throw|if|else|for|while|new|async|await|try|catch|finally|of|in|typeof|this|true|false|null|undefined)\b|=>)|(\b\d+(?:\.\d+)?\b)|([$\w]+)(?=\s*\()/g;
  const htmlTokens=/(<!--[\s\S]*?-->)|(<\/?[\w!:-]+)|("[^"]*"|'[^']*')|([\w:-]+)(?=\s*=)/g;
  function highlight(text,js){
    const types=js?['comment','value','keyword','number','call']:['comment','tag','value','attr'];
    let out='',pos=0;
    for(const match of text.matchAll(js?jsTokens:htmlTokens)){
      out+=esc(text.slice(pos,match.index));
      const name=types[match.slice(1).findIndex(v=>v!==undefined)];
      out+=match[0].split('\n').map(v=>token(name,v)).join('\n');
      pos=match.index+match[0].length;
    }
    return out+esc(text.slice(pos));
  }

  // 在结构标签之间断行。内联文字、预格式文本和脚本内容保留原有边界。
  function markup(html){
    const rows=[];
    const structural=/^(?:section|div|header|footer|nav|main|form|article|aside|ul|ol|li|table|thead|tbody|tr|fieldset|figure|body|head|html)$/i;
    let depth=0,previous='';
    for(const part of html.match(/<!--[\s\S]*?-->|<(pre|textarea)\b[^>]*>[\s\S]*?<\/\1>|<[\w!/-]+(?:[^<>"']|"[^"]*"|'[^']*')*>|[^<]+|</gi)||[]){
      const tag=part.match(/^<(\/?)([\w!:-]+)/);
      if(!tag){
        if(!part.trim())continue;
        if(rows.length)rows[rows.length-1]+=part;
        else rows.push(part);
        previous='';
        continue;
      }
      const [,close,name]=tag,block=structural.test(name);
      if(block&&close)depth=Math.max(0,depth-1);
      if(!rows.length||(block&&(!close||previous!==name))||(!close&&previous==='end')||(!close&&structural.test(previous)))
        rows.push('  '.repeat(depth)+part);
      else rows[rows.length-1]+=part;
      if(block&&!close)depth++;
      previous=close||/^(?:!doctype|br|hr|img|input|link|meta|source)$/i.test(name)||part.includes('</')?'end':name;
    }
    return highlight(rows.join('\n'),false);
  }
  function render(text,js=false){
    const lines=[];
    function add(content){
      if(content)lines.push(...content.split('\n'));
    }
    if(js)add(highlight(text,true));
    else {
      let offset=0;
      for(const script of text.matchAll(/(<script\b[^>]*>)([\s\S]*?)(<\/script>)/gi)){
        add(markup(text.slice(offset,script.index)));
        const [,open,body,close]=script;
        if(!body.trim())add(highlight(open+close,false));
        else {
          add(highlight(open,false));
          add(highlight(body.trim(),true).split('\n').map(line=>'  '+line).join('\n'));
          add(highlight(close,false));
        }
        offset=script.index+script[0].length;
      }
      add(markup(text.slice(offset)));
    }
    return lines.map(line=>'<span class="src-line">'+line+'</span>').join('\n');
  }
  const fragments=[];
  function box(text,full=false,js=false){
    const index=fragments.push(text)-1;
    const language=js?'JavaScript':full?'HTML + JS':'HTML';
    const tools='<div class="source-tools">'+(full?'':'<b>'+icon('code')+language+'</b>')+
      '<button type="button" data-wrap aria-pressed="true" title="自动换行" aria-label="自动换行">'+icon('wrap')+'<span>自动换行</span></button>'+
      '<button type="button" data-copy title="复制代码" aria-label="复制代码">'+icon('copy')+'<span>复制</span></button>'+
      (full?'<button type="button" data-full title="复制完整页面" aria-label="复制完整页面">'+icon('file')+'<span>复制完整页面</span></button>':'')+'</div>';
    const panel='<div class="source" data-source="'+index+'">'+tools+
      '<pre tabindex="0" aria-label="'+language+' 代码"><code>'+render(text,js)+'</code></pre></div>';
    return full?'<details class="source-fold"><summary>'+icon('code')+'示例代码'+icon('chevron')+
      '<small>'+language+'</small></summary>'+panel+'</details>':panel;
  }
  function fragment(box){return fragments[box.dataset.source];}
  function density(box,value){
    const source=fragment(box).replace(/class="at-flow"( data-density="\w+")?/, 'class="at-flow"'+(value?' data-density="'+value+'"':''));
    fragments[box.dataset.source]=source;
    // 密度只影响首行的 section，不重绘整段代码。
    box.querySelector('.src-line').innerHTML=highlight(source.split('\n',1)[0],false);
  }
  return {box,fragment,density};
})();

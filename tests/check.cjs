/* Run from the repository root: node tests/check.cjs */
'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const read = name => fs.readFileSync(name, 'utf8');
const files = ['assets','docs'].flatMap(dir => fs.readdirSync(dir).map(n=>dir+'/'+n));
const site = read('index.html');
for(const path of site.matchAll(/(?:src|href)="((?:assets|docs)\/.*?)"/g)) assert(fs.existsSync(path[1].split('?')[0]),path[1]);
assert(!/(?:src|href)="https?:/.test(site));
for(const path of files){
  if(path.endsWith('.js'))new vm.Script(read(path),{filename:path});
  if(path.endsWith('.css')&&!path.endsWith('tokens.css')){
    const style=read(path).replace(/\/\*[\s\S]*?\*\//g,'');
    assert(!/transition:\s*all\b/.test(style),path);
    const colors=style.match(/#[0-9a-f]{3,8}\b/gi)||[];
    for(const hex of colors)assert(['#fff','#000','#3a3b41'].includes(hex.toLowerCase()),path+' '+hex);
  }
}
const sources=['assets/icons.js','docs/templates.js','docs/examples.js','docs/scenes.js','docs/thumbs.js'];
const context={UI:{icon:n=>n,esc:String}};
const {Catalog, Scenes, previews, ICONS} = vm.runInNewContext(sources.map(read).join('\n')+'\n;({Catalog,Scenes,previews,ICONS})',context);
const unique=(rows)=>assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
unique(Catalog.all);unique(Catalog.groups);unique(Scenes);
let count=0;
for(const group of Catalog.groups)assert(group.items.length&&ICONS[group.icon],group.id);
for(const c of Catalog.all){
  assert(c.name&&c.en&&c.api&&c.desc&&ICONS[c.icon],c.id);
  assert(c.examples.length>=2,c.id);
  assert(previews[c.id]||siteThumb(c.id),c.id);
  for(const spec of c.examples){
    assert(spec.label&&spec.html,spec.label);
    assert(!/undefined|<script\b/i.test(spec.html),c.id);
    for(const [,file] of (spec.html+' '+(spec.mount||'')).matchAll(/['"](assets\/[\w.-]+\.(?:svg|wav|webm))['"]/g))
      assert(fs.existsSync(file),file);
    if(spec.mount)new vm.Script('('+spec.mount.toString()+')(root);');
    count++;
  }
}
function siteThumb(id){return new RegExp('\\b'+id+'\\s*:').test(read('docs/site.js'));}
console.log('Atlas UI · '+Catalog.groups.length+' groups · '+Catalog.all.length+' pages · '+count+' examples · '+Scenes.length+' apps');

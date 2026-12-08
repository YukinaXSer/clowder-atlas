import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createHash, webcrypto } from 'node:crypto';
const host={Plugin:class{},ItemView:class{},PluginSettingTab:class{},Modal:class{},Notice:class{}};
const box={module:{exports:{}},require:()=>host,console,URL,TextEncoder,crypto:webcrypto,setTimeout,clearTimeout,setInterval,clearInterval};
const names=['captureLocalEvidence','readLocalEvidence','localNoteEvidence','collectStarPassages','CafeChatView'];
vm.runInNewContext(fs.readFileSync(new URL('../src/main.js',import.meta.url),'utf8')+'\nmodule.exports.t={'+names.map(n=>n+':typeof '+n+'==="function"?'+n+':null').join(',')+'};',box);
const Plugin=box.module.exports,t=Plugin.t;
const source='# Release approval\n\n周五发版\n';
const file={path:'notes/Approval.md',basename:'Approval',extension:'md'};
const passage={path:file.path,basename:file.basename,text:'周五发版',from:{line:2,ch:0},to:{line:2,ch:4}};
let content=source,reads=0,writes=0;
const app={vault:{getAbstractFileByPath:p=>p===file.path?file:null,read:async()=>{reads++;return content;}},workspace:{getLeavesOfType:()=>[]}};
const hash=s=>createHash('sha256').update(s).digest('hex');
let passed=0,failed=0;
async function test(name,fn){try{content=source;await fn();passed++;console.log('PASS '+name);}catch(e){failed++;console.log('FAIL '+name+': '+e.message);}}
await test('pending replies record every actually cited local paragraph, at the request version',async()=>{
 const p=new Plugin();p.settings={atlasDir:'_atlas',revisionTargets:{r:{id:'r',cafe:'http://cafe.invalid',threadId:'t',messageIds:['u'],passages:[passage,{...passage,text:'另一段原话',from:{line:5,ch:0},to:{line:5,ch:5}}]}}};
 let created;p.app={...app,vault:{...app.vault,createFolder:async()=>{},create:async(path,text)=>{created=text;return {path,basename:'pending'};}},workspace:{...app.workspace,getActiveFile:()=>null,getLeaf:()=>({openFile:async()=>{}})}};
 p._generateUUID=()=> 'test-id';p._localDate=()=> '2026-12-08';p.updateStatusBar=()=>{};
 content=source.replace('周五','周一');
 await p.saveMessageAsPendingNote({content:'结论',lifecycle:{kind:'response',inputMessageIds:['u']}},{nickname:'砚砚'},'t','http://cafe.invalid');
 assert.match(created,/type: note/);assert(created.includes('excerpt-sha256:'+hash(passage.text)));
 assert(created.includes('excerpt-sha256:'+hash('另一段原话')));assert(!created.includes('excerpt-sha256:'+hash('周一发版')));
});
await test('UTF-8 SHA256 uses the original selected text, and keeps a stable heading locator',async()=>{
 const e=await t.captureLocalEvidence(passage,source);assert.equal(e.version,'excerpt-sha256:'+hash(passage.text));assert.equal(e.ref,file.path);assert.equal(e.locator.heading,'# Release approval');
});
await test('offline fresh reads show an unchanged exact source sentence; no cached read or Cafe required',async()=>{
 const e=await t.captureLocalEvidence(passage,source),s=await t.readLocalEvidence(app,e);assert.equal(s.state,'ok');assert.equal(s.passage.text,'周五发版');
 content=source.replace('周五','周一');const changed=await t.readLocalEvidence(app,e);assert.equal(changed.state,'updated');assert.equal(changed.passage.text,'周一发版');
});
await test('inserting lines before the unique heading preserves the cited paragraph',async()=>{
 const e=await t.captureLocalEvidence(passage,source);content='A preface\n\n'+source;
 const s=await t.readLocalEvidence(app,e);assert.equal(s.state,'ok');assert.equal(s.passage.from.line,4);
});
await test('duplicate or deleted heading cannot silently bind a different sentence',async()=>{
 const e=await t.captureLocalEvidence(passage,source);content=source+'\n'+source;let s=await t.readLocalEvidence(app,e);assert.equal(s.state,'updated');assert.equal(s.passage,null);
 content='# Other\n\n周一发版\n';s=await t.readLocalEvidence(app,e);assert.equal(s.state,'updated');assert.equal(s.passage,null);
});
await test('missing files are unavailable; malformed/outside paths never reach the vault reader',async()=>{
 const before=reads;for(const ref of ['../private.md','/tmp/private.md','file:///tmp/a.md','https://host/a.md','a/../secret.md'])assert.equal((await t.readLocalEvidence(app,{type:'note',ref})).state,'unknown');assert.equal(reads,before);
 assert.equal((await t.readLocalEvidence(app,{type:'note',ref:'missing.md',version:'file-sha256:'+hash('')})).state,'gone');
});
await test('legacy missing or unsupported fingerprints are unverified, never green or falsely crimson',async()=>{
 for(const version of [undefined,'legacy:1',{},17]){const s=await t.readLocalEvidence(app,{type:'note',ref:file.path,version});assert.equal(s.state,'unverified');}
});
await test('whole-file fingerprints use raw UTF-8 including frontmatter and newlines',async()=>{
 content='---\nx: 1\n---\n正文\n';const e={type:'note',ref:file.path,version:'file-sha256:'+hash(content)};
 assert.equal((await t.readLocalEvidence(app,e)).state,'ok');content=content.replace('x: 1','x: 2');assert.equal((await t.readLocalEvidence(app,e)).state,'updated');
});
await test('local note portals exist offline and do not group with a same-named Cafe coordinate',async()=>{
 const e=await t.captureLocalEvidence(passage,source),p=t.collectStarPassages({file:{path:'derived.md'},note:{atlas_evidence:[e]},settings:{}});
 assert.equal(p.length,1);assert.equal(p[0].type,'note');assert(p[0].actionable);assert.equal(p[0].localEvidence.ref,file.path);assert(p[0].key.includes('local-note'));
});
await test('review refresh stores the displayed new sentence fingerprint, preserves other metadata and never rewrites the conclusion',async()=>{
 const e=await t.captureLocalEvidence(passage,source);content=source.replace('周五','周一');const review=await t.readLocalEvidence(app,e);
 const fm={atlas_evidence:[e,{type:'paper',ref:'other'}],custom:'keep'};const p=new Plugin();p.app={...app,fileManager:{processFrontMatter:async(_,fn)=>{writes++;fn(fm);}}};p._refreshLocalEvidenceViews=()=>{};
 await p.refreshLocalEvidence({path:'derived.md'},0,e,review);assert.equal(fm.atlas_evidence[0].version,'excerpt-sha256:'+hash('周一发版'));assert.equal(fm.custom,'keep');assert.equal(fm.atlas_evidence[1].ref,'other');
 assert.equal((await t.readLocalEvidence(app,fm.atlas_evidence[0])).state,'ok');assert.equal(fm.atlas_evidence[0].label,e.label);
});
await test('refreshing whole-file evidence preserves its declared verification scope',async()=>{
 const e={type:'note',ref:file.path,label:'Custom source label',version:'file-sha256:'+hash(source)},review=await t.readLocalEvidence(app,e),fm={atlas_evidence:[e]};
 const p=new Plugin();p.app={...app,fileManager:{processFrontMatter:async(_,fn)=>fn(fm)}};p._refreshLocalEvidenceViews=()=>{};
 await p.refreshLocalEvidence({path:'derived.md'},0,e,review);assert.equal(fm.atlas_evidence[0].version,e.version);assert.equal(fm.atlas_evidence[0].label,e.label);
 assert.equal(fm.atlas_evidence[0].locator,undefined,'whole-file confirmation must not inject a first-paragraph locator');
 content=source+'\nAn unrelated change';assert.equal((await t.readLocalEvidence(app,fm.atlas_evidence[0])).state,'updated');
});
await test('whole-file review displays and signs every byte, including changed frontmatter and later paragraphs',async()=>{
 const before='---\napproved: friday\n---\n# Approval\n\n第一段背景未变。\n\n周五发版\n';
 const e={type:'note',ref:file.path,version:'file-sha256:'+hash(before)};
 content=before.replace('approved: friday','approved: cancelled').replace('周五发版','取消发版');
 const review=await t.readLocalEvidence(app,e);assert.equal(review.state,'updated');assert.equal(review.scope,'file');assert.equal(review.passage.text,content);
 const fm={atlas_evidence:[e]},p=new Plugin();p.app={...app,fileManager:{processFrontMatter:async(_,fn)=>fn(fm)}};p._refreshLocalEvidenceViews=()=>{};
 await p.refreshLocalEvidence({path:'derived.md'},0,e,review);assert.equal(fm.atlas_evidence[0].version,'file-sha256:'+hash(review.passage.text));assert.equal(fm.atlas_evidence[0].locator,undefined);
});
await test('a metadata-only, heading-only, code-only or empty source remains reviewable in whole-file scope',async()=>{
 for(const text of ['---\napproved: cancelled\n---\n','# Heading\n','```text\ncode\n```\n','']){
  content=text;const e={type:'note',ref:file.path,version:'file-sha256:'+hash('old')},review=await t.readLocalEvidence(app,e);
  assert(review.passage);assert.equal(review.passage.text,text);
  const fm={atlas_evidence:[e]},p=new Plugin();p.app={...app,fileManager:{processFrontMatter:async(_,fn)=>fn(fm)}};p._refreshLocalEvidenceViews=()=>{};
  await p.refreshLocalEvidence({path:'derived.md'},0,e,review);assert.equal(fm.atlas_evidence[0].version,'file-sha256:'+hash(text));assert.equal(fm.atlas_evidence[0].locator,undefined);
 }
});
await test('an explicit source reselection switches a full-file review to the displayed excerpt only',async()=>{
 const e={type:'note',ref:file.path,version:'file-sha256:'+hash(source)},review=await t.readLocalEvidence(app,e);
 review.passage={...passage};review.scope='excerpt';
 const fm={atlas_evidence:[e]},p=new Plugin();p.app={...app,fileManager:{processFrontMatter:async(_,fn)=>fn(fm)}};p._refreshLocalEvidenceViews=()=>{};
 await p.refreshLocalEvidence({path:'derived.md'},0,e,review);assert.equal(fm.atlas_evidence[0].version,'excerpt-sha256:'+hash(passage.text));assert(fm.atlas_evidence[0].locator);
});
await test('editing source after preview blocks refresh without a write',async()=>{
 const e=await t.captureLocalEvidence(passage,source),review=await t.readLocalEvidence(app,e);content=source.replace('周五','周二');const before=writes;
 const p=new Plugin();p.app={...app,fileManager:{processFrontMatter:async()=>{writes++;}}};
 await assert.rejects(()=>p.refreshLocalEvidence({path:'derived.md'},0,e,review),/再次改动/);assert.equal(writes,before);
});
await test('a reordered or concurrently edited evidence entry is never overwritten',async()=>{
 const e=await t.captureLocalEvidence(passage,source),review=await t.readLocalEvidence(app,e);const fm={atlas_evidence:[{...e,label:'changed'}]};
 const p=new Plugin();p.app={...app,fileManager:{processFrontMatter:async(_,fn)=>fn(fm)}};
 await assert.rejects(()=>p.refreshLocalEvidence({path:'derived.md'},0,e,review),/依据记录已变/);assert.equal(fm.atlas_evidence[0].label,'changed');
});
await test('whole-note discussion records the attached request version without making it a paragraph replacement target',async()=>{
 const p=new Plugin();p.settings={atlasDir:'_atlas'};p.app=app;p.saveSettings=async()=>{};p._refreshLensViews=()=>{};
 const e={type:'note',ref:file.path,label:'Approval',version:'file-sha256:'+hash(source)};
 await p.rememberPassageRequest('whole','http://cafe.invalid','t',[],[],[e]);
 await p.bindRevisionMessage('whole','u-whole');
 const msg={content:'结论',lifecycle:{kind:'response',inputMessageIds:['u-whole']}};
 assert.equal(p.passagesForReply('http://cafe.invalid',msg,'t').length,0);
 let created;p.app={...app,vault:{...app.vault,createFolder:async()=>{},create:async(path,text)=>{created=text;return {path,basename:'pending'};}},workspace:{...app.workspace,getActiveFile:()=>null,getLeaf:()=>({openFile:async()=>{}})}};
 p._generateUUID=()=> 'whole-id';p._localDate=()=> '2026-12-08';p.updateStatusBar=()=>{};
 content=source.replace('周五','周二');
 await p.saveMessageAsPendingNote(msg,{nickname:'砚砚'},'t','http://cafe.invalid');
 assert(created.includes(e.version),'pending note must retain the attached bytes at request time');
 assert(created.includes('related: [\"[[notes/Approval]]\"]'),'whole-note source must be a related note as well');
 assert(!p.revisionTargetForReply('http://cafe.invalid',msg,'t').target,'whole-note context must not become a replaceable selected paragraph');
});
await test('source comparison stages the owner and displayed current source, preserves existing materials, and sends nothing',async()=>{
 const p=new Plugin();p.settings={chatPassages:[{...passage,path:'keep.md'}],chatCitations:[]};
 const owner={path:'derived.md',basename:'Derived',extension:'md'};let opened=null;
 p.app={...app,vault:{...app.vault,getAbstractFileByPath:path=>path===file.path?file:path===owner.path?owner:null,read:async f=>f===owner?'Old conclusion':content}};
 p.saveSettings=async()=>{};p._refreshLensViews=()=>{};p._renderChatPassage=()=>{};p.openCafeChat=async opts=>{opened=opts;};
 const e=await t.captureLocalEvidence(passage,source);content=source.replace('周五','周一');const review=await t.readLocalEvidence(p.app,e);
 await p.prepareSourceComparison(owner,e,review);
 assert.equal(p.chatPassages.length,3);assert.equal(p.chatPassages[0].path,'keep.md');
 assert(p.chatPassages.some(x=>x.path===owner.path&&x.text==='Old conclusion'));
 assert(p.chatPassages.some(x=>x.path===file.path&&x.text==='周一发版'));
 assert(opened.appendText.includes('对照'),'the action prepares a draft for human sending');
 assert.equal(opened.sourceComparison,true,'offline chat must identify the prepared comparison for connection guidance');
});
await test('an offline comparison shows connection guidance and keeps its context for reconnect without sending',async()=>{
 const plugin={cafeClient:null},view=new t.CafeChatView({},plugin);
 view._offlineComparisonHint={hidden:true};
 const context={passage:true,sourceComparison:true,appendText:'请对照最新源文'};
 assert.equal(await view.applyChatContext(context),true);
 assert.equal(view._offlineComparisonHint.hidden,false);
 assert.equal(view._pendingContext,context);
 await view.applyChatContext({}); // returning to the offline chat must not replace its prepared context
 assert.equal(view._pendingContext,context);
 assert.equal(view._offlineComparisonHint.hidden,false);
 view._input={value:'保留我的草稿',focus:()=>{}};view._renderPassage=()=>{};
 view._loadMessages=async()=>{};view._pollSoon=()=>{};
 await view.applyChatContext(view._pendingContext);
 assert.equal(view._input.value,'保留我的草稿\n\n请对照最新源文');
});
await test('a star portal for a second excerpt of the same source scrolls to that exact reference row',async()=>{
 const p=new Plugin(),owner={path:'derived.md'};let scrolled=-1,active=null;
 const rows=[0,1].map(i=>({dataset:{ref:file.path,index:String(i)},scrollIntoView:()=>{scrolled=i;}}));
 const section={querySelectorAll:()=>rows,scrollIntoView:()=>{scrolled=9;}};
 const lens={view:{updateForActiveFile:async()=>{},containerEl:{querySelector:()=>section}}};
 const leaf={view:{file:owner},openFile:async()=>{}};
 p.app={workspace:{getLeavesOfType:type=>type==='markdown'?[leaf]:[lens],setActiveLeaf:l=>{active=l;},revealLeaf:async()=>{}}};p.activateLens=async()=>{};
 await p.openReference(owner,file.path,1);assert.equal(scrolled,1);
 assert.equal(active,leaf,'the visible owner must become the active document so the Lens follows it');
});
console.log(JSON.stringify({passed,failed}));if(failed)process.exitCode=1;

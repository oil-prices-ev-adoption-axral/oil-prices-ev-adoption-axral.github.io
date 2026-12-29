/* Reads the text files in /text, so that group members can edit the site on GitHub. Add ?edit to the address for the editing version. */
(()=>{
const REPO='oil-prices-ev-adoption-axral/oil-prices-ev-adoption-axral.github.io',TV=document.documentElement.dataset.tv,FILES=document.documentElement.dataset.tf.split(' ');
const $$=(s,e=document)=>[...e.querySelectorAll(s)],ws=t=>t.replace(/[\s\u00a0]+/g,' ');
const TAG={STRONG:'**',B:'**',EM:'*',I:'*'};
function md(n){let o='';n.childNodes.forEach(c=>{if(c.nodeType===3)o+=c.data;else if(c.nodeType===1){const x=md(c),t=c.tagName;o+=TAG[t]?TAG[t]+x+TAG[t]:t==='A'?`[${x}](${c.getAttribute('href')})`:t==='CODE'?'`'+x+'`':t==='BR'?'<br>':t==='SUB'||t==='SUP'?`<${t.toLowerCase()}>${x}</${t.toLowerCase()}>`:x}});return ws(o)}
const esc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const okay=h=>/^(https?:\/\/|mailto:|#|code\/|data\/|img\/)/i.test(h);
function html(t){const L=[];return esc(t).replace(/&lt;(\/?(?:sub|sup)|br)&gt;/g,'<$1>')
  .replace(/\[([^\]]+)\]\(([^()\s]*(?:\([^()\s]*\)[^()\s]*)*)\)/g,(m,a,h)=>{if(!okay(h.replace(/&amp;/g,'&')))return a;L.push(h);return `<a href="\u0001${L.length-1}\u0001">${a}</a>`})
  .replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+(?:\*[^*]+\*[^*]*)*)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>').replace(/\u0001(\d+)\u0001/g,(m,i)=>L[i])}
function parse(t){const v=(t.match(/version ([0-9a-f]{8})/)||[])[1],o={};t.replace(/\r/g,'').split(/^### +/m).slice(1).forEach(p=>{const i=p.indexOf('\n'),k=(i<0?p:p.slice(0,i)).trim();o[k]=(i<0?'':p.slice(i+1)).trim()});return{v,o}}
const clean=t=>t.split(/\n\s*\n/).map(p=>ws(p).trim()).filter(Boolean);
const EL={};$$('[data-txt]').forEach(e=>(EL[e.dataset.txt]??=[]).push(e));
const BASE={},ORIG={};for(const k in EL)BASE[k]=ORIG[k]=md(EL[k][0]).trim();
const KEEP={};for(const k in EL)KEEP[k]=EL[k].map(e=>$$('a,b,strong',e).map(x=>[x.tagName,x.getAttribute('href'),[...x.attributes].filter(a=>a.name!=='href').map(a=>[a.name,a.value])]));
function put(k,t){const P=clean(t);(EL[k]||[]).forEach((e,j)=>{
  $$(`[data-extra="${k}-${j}"]`).forEach(x=>x.remove());e.hidden=!P.length;if(!P.length)return;
  const one=e.tagName==='P';e.innerHTML=html(one?P[0]:P.join(' '));
  KEEP[k][j].forEach(([t,h,A])=>{const x=t==='A'?$$('a',e).find(a=>a.getAttribute('href')===h):$$('strong',e)[0];if(x)A.forEach(([n,v])=>x.setAttribute(n,v))});
  if(one){let at=e;P.slice(1).forEach(p=>{const x=e.cloneNode(false);x.removeAttribute('data-txt');x.removeAttribute('id');x.dataset.extra=`${k}-${j}`;x.style.marginTop='.8em';x.innerHTML=html(p);at.after(x);at=x})}});
  $$(`[data-mir="${k}"]`).forEach(e=>e.innerHTML=html(P.join(' ')).replace(/<\/?a[^>]*>/g,''))}
const same=(a,b)=>clean(a).join('\n')===clean(b).join('\n');
const SITE={};let bad=[];
const ready=Promise.all(FILES.map(f=>fetch(`text/${f}.txt`,{cache:'no-cache'}).then(r=>r.ok?r.text():Promise.reject()).then(t=>{const p=parse(t);if(p.v!==TV){bad.push(f);return}
  for(const k in p.o)if(EL[k]){SITE[k]=p.o[k];if(!same(p.o[k],BASE[k])){put(k,p.o[k]);BASE[k]=p.o[k]}}}).catch(()=>bad.push(f))));
window.siteText={md,html,parse,put,BASE,ORIG,EL,ready,bad};

if(!new URLSearchParams(location.search).has('edit'))return;
/* ---------- editing version ---------- */
const css=document.createElement('style');css.textContent=`
body{padding-bottom:84px}
[data-txt]{cursor:text;outline:2px dashed transparent;outline-offset:5px;border-radius:3px;transition:outline-color .12s}
[data-txt]:hover{outline-color:#ffb400}[data-txt].ed-on{outline:3px solid #ffb400}[data-txt].ed-new{outline:2px solid #0a8f63}
.ed-bar,.ed-box{font:16px/1.5 var(--text,system-ui);color:#15211d;background:#fff}
.ed-bar{position:fixed;left:0;right:0;bottom:0;z-index:60;display:flex;gap:10px 18px;align-items:center;flex-wrap:wrap;padding:12px 4vw;border-top:6px solid #ffc72c;box-shadow:0 -4px 18px rgba(0,0,0,.18)}
.ed-bar b{font-weight:700}.ed-bar span{flex:1 1 260px}
.ed-b{font:600 16px/1.2 var(--text,system-ui);min-height:44px;padding:0 18px;border-radius:8px;border:2px solid #00694f;background:#00694f;color:#fff;cursor:pointer}
.ed-b.alt{background:#fff;color:#00694f}.ed-b[disabled]{opacity:.45;cursor:default}
.ed-b:focus-visible,.ed-box textarea:focus-visible{outline:3px solid #1f5fbf;outline-offset:2px}
.ed-box{position:fixed;z-index:70;right:3vw;bottom:92px;width:min(560px,94vw);max-height:min(74vh,720px);overflow:auto;border-radius:12px;padding:20px 22px;box-shadow:0 10px 44px rgba(0,0,0,.35);border:1px solid #c9d6d1}
.ed-box h2{font:700 20px/1.3 var(--disp,system-ui);margin:0 0 6px;color:#15211d}.ed-box p{margin:6px 0;font-size:15px;color:#33443e;max-width:none}
.ed-box textarea{display:block;width:100%;min-height:170px;margin:12px 0;padding:12px;font:16px/1.55 var(--text,system-ui);border:1px solid #8aa098;border-radius:8px;resize:vertical;color:#15211d;background:#fff}
.ed-box ol{margin:8px 0 14px;padding-left:22px}.ed-box li{margin:7px 0;font-size:15.5px;color:#15211d}.ed-row{display:flex;gap:10px;flex-wrap:wrap}.ed-file{border-top:1px solid #d5dfdb;padding:14px 0}
.ed-warn{background:#fff3cf;border-radius:8px;padding:10px 12px}
@media(max-width:600px){.ed-box{right:3vw;left:3vw;width:auto;bottom:128px}}`;document.head.append(css);
const store={get(){try{return JSON.parse(localStorage.getItem('axral-edit')||'{}')}catch{return{}}},set(d){try{localStorage.setItem('axral-edit',JSON.stringify({v:TV,d}))}catch{}}};
const D={};let box=null,cur=null;
const mk=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const bar=mk('div','ed-bar','<span><b>Group editing version 小组编辑版</b><br><small></small></span><button type="button" class="ed-b">Save 保存</button>');document.body.append(bar);
const say=()=>{const n=Object.keys(D).length;bar.querySelector('small').textContent=n?`${n} ${n===1?'change':'changes'} not saved yet. 有 ${n} 处修改还没有保存。`:'Click any text to change it. 点击任意文字即可修改。';bar.querySelector('button').disabled=!n;$$('.ed-new').forEach(e=>e.classList.remove('ed-new'));for(const k in D)EL[k].forEach(e=>e.classList.add('ed-new'));store.set(D)};
const shut=()=>{box?.remove();box=null;$$('.ed-on').forEach(e=>e.classList.remove('ed-on'));cur=null};
function open(k){shut();cur=k;EL[k].forEach(e=>e.classList.add('ed-on'));
  box=mk('div','ed-box','<h2>Edit this text 修改这段文字</h2><p></p><textarea spellcheck="true" lang="en-GB" aria-label="Text"></textarea><p><small>**bold** &nbsp; *italic* &nbsp; [link](https://…) &nbsp; Leave an empty line to start a new paragraph. 空一行就是新的一段。</small></p><div class="ed-row"><button type="button" class="ed-b">Done 完成</button><button type="button" class="ed-b alt">Undo my change 撤销修改</button></div>');box.setAttribute('role','dialog');box.setAttribute('aria-label','Edit this text');
  const n=EL[k].length+$$(`[data-mir="${k}"]`).length;box.querySelector('p').textContent=n>1?`This text appears in ${n} places. All of them will change. 这段文字出现在 ${n} 个地方，会一起改。`:'The page shows your change as you type. 页面会实时显示你的修改。';
  const a=box.querySelector('textarea'),[ok,un]=$$('button',box);a.value=k in D?D[k]:BASE[k];
  a.oninput=()=>{if(same(a.value,BASE[k]))delete D[k];else D[k]=a.value.trim();put(k,a.value);say()};ok.onclick=shut;un.onclick=()=>{delete D[k];put(k,BASE[k]);a.value=BASE[k];say()};
  document.body.append(box);a.focus()}
const api=f=>fetch(`https://api.github.com/repos/${REPO}/contents/text/${f}.txt`,{headers:{Accept:'application/vnd.github.raw+json'},cache:'no-store'}).then(r=>r.ok?r.text():Promise.reject()).catch(()=>fetch(`text/${f}.txt`,{cache:'no-store'}).then(r=>r.text()));
function merge(t,E){return t.replace(/\r/g,'').split(/^(?=### )/m).map(p=>{const k=(p.match(/^### +(.+)/)||[])[1]?.trim();return k in E?`### ${k}\n${E[k]}\n\n`:p}).join('').trimEnd()+'\n'}
async function save(){shut();box=mk('div','ed-box','<h2>Save 保存</h2><p>Checking the latest version… 正在检查最新版本…</p>');box.setAttribute('role','dialog');document.body.append(box);
  const by={};for(const k in D){const f=k.replace(/-\d+$/,'');(by[f]??=[]).push(k)}const me=box,out=[];
  for(const f in by){let t='';try{t=await api(f)}catch{}const p=parse(t),E={},hit=[];for(const k of by[f])(k in p.o&&!same(p.o[k],BASE[k])&&!same(p.o[k],D[k])?hit.push(k):E[k]=D[k]);out.push({f,t,p,E,hit})}
  if(box!==me)return;
  box.innerHTML='<h2>Save 保存</h2><ol><li>Press the green button. The new text is copied and GitHub opens.<br>点绿色按钮：新文字会自动复制，并打开 GitHub。</li><li>Click inside the text on GitHub. Select all (Ctrl or ⌘ + A), then paste (Ctrl or ⌘ + V).<br>在 GitHub 的文字里点一下，全选，再粘贴。</li><li>Press <b>Commit changes</b> twice. The public site updates in one or two minutes.<br>点两次 <b>Commit changes</b>。一两分钟后公开网站会更新。</li></ol>';
  out.forEach(({f,t,p,E,hit})=>{const n=Object.keys(E).length,d=mk('div','ed-file');box.append(d);
    if(!t||p.v!==TV){d.append(mk('p','ed-warn',`<b>${f}</b>: the site was rebuilt after you opened this page. Copy your new text somewhere safe, then reload. 网站刚更新过，请先把你的新文字复制到别处，再刷新页面。`));return}
    if(hit.length)d.append(mk('p','ed-warn',`<b>${f}</b>: someone else has just changed ${hit.length} of the same texts. Reload to see their version. 有人刚改了同一段文字，刷新后可以看到他们的版本。`));
    if(!n)return;const b=mk('button','ed-b',`Copy and open GitHub 复制并打开 GitHub`);b.type='button';d.append(mk('p','',`<b>${f}</b>: ${n} ${n===1?'change':'changes'}`),b);
    b.onclick=async()=>{const x=merge(t,E);let ok=false;try{await navigator.clipboard.writeText(x);ok=true}catch{}
      if(!ok){const a=mk('textarea');a.value=x;a.readOnly=true;d.append(mk('p','','Copy all of this text by hand. 请手动复制下面的全部文字。'),a);a.focus();a.select();try{ok=document.execCommand('copy')}catch{}}
      const u=`https://github.com/${REPO}/edit/main/text/${f}.txt`;window.open(u,'_blank','noopener');b.textContent='Copied 已复制';if(!d.querySelector('a'))d.append(mk('p','',`GitHub did not open? <a href="${u}" target="_blank" rel="noopener">Open it here</a>. 没有打开？点这个链接。`))}});
  const c=mk('button','ed-b alt','Close 关闭');c.type='button';c.onclick=shut;const r=mk('div','ed-row');r.append(c);box.append(r)}
bar.querySelector('button').onclick=save;
addEventListener('click',e=>{const t=e.target.closest?.('[data-txt]');if(!t||e.target.closest('.ed-box,.ed-bar'))return;e.preventDefault();e.stopPropagation();open(t.dataset.txt)},true);
addEventListener('keydown',e=>{if(e.key==='Escape')shut()});addEventListener('hashchange',shut);
ready.then(()=>{const s=store.get();if(s.v&&s.v!==TV&&Object.keys(s.d||{}).length){box=mk('div','ed-box','<h2>Your unsaved text 你还没保存的文字</h2><p>The site was rebuilt since your last visit. Copy what you still need, then add it to the page again. 网站已经更新，请复制还需要的文字，再重新修改。</p>');box.setAttribute('role','dialog');
  for(const k in s.d){const a=mk('textarea');a.readOnly=true;a.value=s.d[k];a.setAttribute('aria-label',k);box.append(a)}const c=mk('button','ed-b','Discard 不需要了');c.type='button';c.onclick=()=>{shut();say()};box.append(c);document.body.append(box);bar.querySelector('small').textContent='Click any text to change it. 点击任意文字即可修改。';bar.querySelector('button').disabled=true;return}
  if(s.v===TV)for(const k in s.d||{})if(EL[k]&&!same(s.d[k],BASE[k])){D[k]=s.d[k];put(k,D[k])}say();
  if(bad.length){bar.querySelector('small').textContent=`These text files cannot be read: ${bad.join(', ')}. Check their first lines on GitHub. 这些文件读不出来，请在 GitHub 上检查第一行。`}});
document.title='Edit: '+document.title;
})();

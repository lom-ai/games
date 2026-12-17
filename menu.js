// 每个游戏的开始页：先选模式再进游戏。游戏里需要提供 window.GAME = {L, setMode(m), onMenu?()}
(function(){
const me=document.currentScript,d=me.dataset,G=window.GAME||{};
const modes=(d.modes||'local,cpu').split(',');
const T={zh:{list:'游戏列表',other:'日本語',rules:'查看规则',local:'本地对战',localS:'一台 iPad，两人面对面',cpu:'人机对战',cpuS:'和电脑打，开始前选难度',online:'联机对战',onlineS:'两台设备，连同一个 Wi-Fi',solo:'开始游戏',soloS:'一个人玩，看能走多远',close:'知道了',rulesT:'规则'},
         ja:{list:'ゲーム一覧',other:'中文',rules:'ルールを見る',local:'2人で対戦',localS:'1台の iPad で向かい合って',cpu:'CPU と対戦',cpuS:'始める前に強さを選ぶ',online:'オンライン対戦',onlineS:'2台で、同じ Wi-Fi につなぐ',solo:'スタート',soloS:'ひとりで、どこまで行けるか',close:'OK',rulesT:'ルール'}};
let lang;try{const v=localStorage.getItem('minigames-lang');lang=v==='ja'||v==='zh'?v:null}catch(e){}
if(!lang)lang=/^ja/i.test(navigator.language||'')?'ja':'zh';
const css=`#gm{position:fixed;inset:0;z-index:50;color:#fff;font:16px/1.5 var(--ui-font);overflow:auto;touch-action:manipulation;-webkit-user-select:none;user-select:none}
#gm[hidden]{display:none}
#gm *{box-sizing:border-box}
#gm .top{max-width:560px;margin:0 auto;padding:14px 16px 0;display:flex;justify-content:space-between}
#gm .hero{text-align:center;margin:26px 0 26px}
#gm .badge{width:104px;height:104px;margin:0 auto 14px;border-radius:32px;background:var(--ui-y);border:4px solid var(--ui-line);box-shadow:0 7px 0 var(--ui-line);display:flex;align-items:center;justify-content:center;font-size:56px;transform:rotate(-4deg)}
#gm h1{margin:0;font-size:40px;line-height:1.1;font-weight:900;text-shadow:0 4px 0 var(--ui-line)}
#gm .list{display:flex;flex-direction:column;align-items:center;gap:18px;padding:0 16px 40px}
#gm .b{width:min(340px,100%);justify-content:flex-start;text-align:left;min-height:68px;gap:14px}
#gm .b i{font-style:normal;font-size:24px;width:44px;height:44px;flex:none;border-radius:14px;background:rgba(0,0,0,.22);display:flex;align-items:center;justify-content:center}
#gm .b.y i{background:rgba(255,255,255,.45)}
#gm .b b{display:block;font-size:19px;font-weight:900;line-height:1.25}
#gm .b small{display:block;font-size:13px;font-weight:600;color:var(--ui-dim);line-height:1.3}
#gm .b.y small{color:#6b4a00}
#gm .b.rules{min-height:52px;width:auto;padding:4px 20px 4px 8px;font-size:16px}
#gm .b.rules i{width:36px;height:36px;font-size:19px;border-radius:12px}
#gm .modal{position:fixed;inset:0;background:rgba(14,9,32,.72);display:flex;align-items:center;justify-content:center;padding:20px}
#gm .modal[hidden]{display:none}
#gm .card{padding:24px 22px 22px;width:min(460px,100%);max-height:85vh;overflow:auto}
#gm .card h2{margin:0 0 12px;font-size:22px;font-weight:900;color:var(--ui-y)}
#gm .card ul{margin:0 0 20px;padding-left:20px}#gm .card li{margin:6px 0}
#gm .card .b{margin:0 auto;justify-content:center;min-height:54px;width:min(240px,100%)}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const el=document.createElement('div');el.id='gm';el.className='ui-bg';document.body.appendChild(el);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function rules(){const l=(G.L&&G.L[lang])||{};return Object.keys(l).filter(k=>/^(how|rule\d*|hearts)$/.test(k)&&typeof l[k]==='string').map(k=>l[k])}
const ICON={rules:'💡',local:'👥',cpu:'🤖',online:'🌐',solo:'▶️'};
function render(){const t=T[lang],lab=(m,x)=>d[m+x+(lang==='ja'?'Ja':'Zh')]||t[m+x],title=lang==='ja'?d.titleJa:d.titleZh;document.documentElement.lang=lang;
  el.innerHTML=`<div class="top"><a class="ui-pill" href="../">← ${esc(t.list)}</a><button class="ui-pill" data-a="lang">${esc(t.other)}</button></div>
  <div class="hero"><div class="badge" aria-hidden="true">${esc(d.icon||'🎮')}</div><h1>${esc(title)}</h1></div>
  <div class="list">
   ${modes.map((m,i)=>`<button class="ui-btn b${i===0?' y':''}" data-a="${m}"><i aria-hidden="true">${ICON[m]}</i><span><b>${esc(lab(m,''))}</b><small>${esc(lab(m,'S'))}</small></span></button>`).join('')}
   <button class="ui-btn b rules" data-a="rules"><i aria-hidden="true">${ICON.rules}</i>${esc(t.rules)}</button>
  </div>
  <div class="modal" hidden><div class="ui-card card" role="dialog" aria-modal="true"><h2>${esc(title)} · ${esc(t.rulesT)}</h2><ul>${rules().map(r=>`<li>${esc(r)}</li>`).join('')}</ul><button class="ui-btn y b" data-a="close"><span><b>${esc(t.close)}</b></span></button></div></div>`}
el.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
  if(a==='lang'){lang=lang==='zh'?'ja':'zh';try{localStorage.setItem('minigames-lang',lang)}catch(err){}render()}
  else if(a==='rules')el.querySelector('.modal').hidden=false;
  else if(a==='close')el.querySelector('.modal').hidden=true;
  else{el.hidden=true;try{G.setMode&&G.setMode(a)}catch(err){}}});
// 游戏里的“← 主页”改成回到这个开始页
const home=document.getElementById('home');
if(home)home.addEventListener('click',e=>{e.preventDefault();try{G.onMenu&&G.onMenu()}catch(err){}render();el.hidden=false});
render();
window.MENU={show(){render();el.hidden=false}};
})();

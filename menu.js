// 每个游戏的开始页：先选模式再进游戏。游戏里需要提供 window.GAME = {L, setMode(m), onMenu?()}
(function(){
const me=document.currentScript,d=me.dataset,G=window.GAME||{};
const modes=(d.modes||'local,cpu').split(',');
const T={zh:{list:'游戏列表',other:'日本語',rules:'查看规则',local:'本地对战',localS:'一台 iPad，两人面对面',cpu:'人机对战',cpuS:'和电脑打，开始前选难度',online:'联机对战',onlineS:'两台设备，连同一个 Wi-Fi',solo:'开始游戏',soloS:'一个人玩，看能走多远',close:'知道了',rulesT:'规则'},
         ja:{list:'ゲーム一覧',other:'中文',rules:'ルールを見る',local:'2人で対戦',localS:'1台の iPad で向かい合って',cpu:'CPU と対戦',cpuS:'始める前に強さを選ぶ',online:'オンライン対戦',onlineS:'2台で、同じ Wi-Fi につなぐ',solo:'スタート',soloS:'ひとりで、どこまで行けるか',close:'OK',rulesT:'ルール'}};
let lang;try{const v=localStorage.getItem('minigames-lang');lang=v==='ja'||v==='zh'?v:null}catch(e){}
if(!lang)lang=/^ja/i.test(navigator.language||'')?'ja':'zh';
const css=`#gm{position:fixed;inset:0;z-index:50;background:#161616;color:#f2f2f2;font:16px/1.5 "PingFang SC","Hiragino Sans",system-ui,-apple-system,sans-serif;overflow:auto;touch-action:manipulation;-webkit-user-select:none;user-select:none}
#gm[hidden]{display:none}
#gm *{box-sizing:border-box}
#gm .top{max-width:560px;margin:0 auto;padding:14px 16px 0;display:flex;justify-content:space-between}
#gm .pill{background:#3a3a3a;border:0;border-radius:99px;padding:6px 14px;font:inherit;font-size:14px;min-height:36px;color:#f2f2f2;text-decoration:none;display:inline-flex;align-items:center;cursor:pointer}
#gm h1{margin:30px 0 26px;text-align:center;font-size:38px;line-height:1.1;display:flex;align-items:center;justify-content:center;gap:14px}
#gm h1 span.ic{font-size:44px}
#gm .list{display:flex;flex-direction:column;align-items:center;gap:16px;padding:0 16px 40px}
#gm .b{width:min(320px,100%);border:0;border-radius:99px;background:#2e2e2e;color:#f2f2f2;min-height:64px;padding:8px 22px;display:flex;align-items:center;gap:14px;text-align:left;cursor:pointer;font:inherit;transition:transform .12s}
#gm .b:active{transform:scale(.97)}
#gm .b i{font-style:normal;font-size:26px;width:32px;text-align:center}
#gm .b b{display:block;font-size:19px}
#gm .b small{display:block;font-size:13px;color:#9a9a9a;line-height:1.3}
#gm .b.main{background:#ffb020;color:#161616}#gm .b.main small{color:#5a4210}
#gm .b:focus-visible,#gm .pill:focus-visible{outline:3px solid #ffb020;outline-offset:2px}
#gm .modal{position:fixed;inset:0;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:20px}
#gm .modal[hidden]{display:none}
#gm .card{background:#262626;border-radius:18px;padding:22px 22px 18px;width:min(460px,100%);max-height:85vh;overflow:auto}
#gm .card h2{margin:0 0 12px;font-size:22px}
#gm .card ul{margin:0 0 18px;padding-left:20px}#gm .card li{margin:6px 0}
#gm .card .b{margin:0 auto;justify-content:center;min-height:50px}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const el=document.createElement('div');el.id='gm';document.body.appendChild(el);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function rules(){const l=(G.L&&G.L[lang])||{};return Object.keys(l).filter(k=>/^(how|rule\d*|hearts)$/.test(k)&&typeof l[k]==='string').map(k=>l[k])}
const ICON={rules:'💡',local:'👥',cpu:'🤖',online:'🌐',solo:'▶️'};
function render(){const t=T[lang],title=lang==='ja'?d.titleJa:d.titleZh;document.documentElement.lang=lang;
  el.innerHTML=`<div class="top"><a class="pill" href="../">← ${esc(t.list)}</a><button class="pill" data-a="lang">${esc(t.other)}</button></div>
  <h1><span class="ic" aria-hidden="true">${esc(d.icon||'🎮')}</span>${esc(title)}</h1>
  <div class="list">
   <button class="b" data-a="rules"><i>${ICON.rules}</i><span><b>${esc(t.rules)}</b></span></button>
   ${modes.map((m,i)=>`<button class="b${i===0?' main':''}" data-a="${m}"><i>${ICON[m]}</i><span><b>${esc(t[m])}</b><small>${esc(t[m+'S'])}</small></span></button>`).join('')}
  </div>
  <div class="modal" hidden><div class="card" role="dialog" aria-modal="true"><h2>${esc(title)} · ${esc(t.rulesT)}</h2><ul>${rules().map(r=>`<li>${esc(r)}</li>`).join('')}</ul><button class="b main" data-a="close"><span><b>${esc(t.close)}</b></span></button></div></div>`}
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

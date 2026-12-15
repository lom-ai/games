// 全站共用的界面风格（派对游戏风）：粗描边、底部厚度阴影、圆角。
// 网页部分：CSS 变量 + .ui-btn / .ui-pill / .ui-card / .ui-home / .ui-bg
// 画布部分：UI.panel / UI.btn / UI.opt / UI.rr / UI.FONT
(function(){
if(window.UI)return;
const C={
  bg:'#1c1538',     // 页面底色
  card:'#2c2352',   // 面板
  btn:'#3e3374',    // 普通按钮
  btnDeep:'#1d1640',// 普通按钮的厚度
  line:'#110b24',   // 描边
  ink:'#ffffff',
  dim:'#b9b2dc',
  yellow:'#ffc933',yellowDeep:'#c7880a',
  red:'#ff5a6e',redDeep:'#b52a40',
  teal:'#2ed3b7',blue:'#4da3ff',pink:'#ff7ad9',green:'#7ed957'
};
const FONT='"PingFang SC","Hiragino Sans","Microsoft YaHei",system-ui,-apple-system,sans-serif';
const css=`:root{--ui-bg:${C.bg};--ui-card:${C.card};--ui-btn:${C.btn};--ui-deep:${C.btnDeep};--ui-line:${C.line};--ui-ink:${C.ink};--ui-dim:${C.dim};--ui-y:${C.yellow};--ui-yd:${C.yellowDeep};--ui-r:${C.red};--ui-rd:${C.redDeep};--ui-t:${C.teal};--ui-b:${C.blue};--ui-p:${C.pink};--ui-font:${FONT}}
.ui-bg{background-color:${C.bg};background-image:radial-gradient(circle at 12% 18%,rgba(255,201,51,.16) 0 3px,transparent 4px),radial-gradient(circle at 62% 8%,rgba(46,211,183,.16) 0 4px,transparent 5px),radial-gradient(circle at 85% 55%,rgba(255,90,110,.16) 0 3px,transparent 4px),radial-gradient(circle at 35% 70%,rgba(77,163,255,.16) 0 5px,transparent 6px),radial-gradient(circle at 78% 90%,rgba(255,122,217,.14) 0 3px,transparent 4px);background-size:220px 220px}
.ui-btn,.ui-pill,.ui-home{font-family:${FONT};font-weight:800;color:${C.ink};background:${C.btn};border:3px solid ${C.line};box-shadow:0 5px 0 ${C.line};cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:10px;transition:transform .08s,box-shadow .08s,filter .12s;-webkit-tap-highlight-color:transparent}
.ui-btn{border-radius:20px;min-height:60px;padding:8px 20px;font-size:19px}
.ui-pill{border-radius:99px;min-height:40px;padding:4px 16px;font-size:14px;box-shadow:0 4px 0 ${C.line}}
.ui-btn:hover,.ui-pill:hover{filter:brightness(1.1)}
.ui-btn:active,.ui-pill:active,.ui-home:active{transform:translateY(4px);box-shadow:0 1px 0 ${C.line}}
.ui-btn.y{background:${C.yellow};color:${C.line}}
.ui-btn.r{background:${C.red}}
.ui-btn.ghost{background:transparent;box-shadow:none;border-color:rgba(255,255,255,.3);color:${C.dim}}
.ui-btn.ghost:active{transform:translateY(2px)}
.ui-btn:focus-visible,.ui-pill:focus-visible,.ui-home:focus-visible{outline:3px solid ${C.yellow};outline-offset:3px}
.ui-card{background:${C.card};border:4px solid ${C.line};border-radius:26px;box-shadow:0 8px 0 ${C.line}}
.ui-home{position:fixed;z-index:20;left:12px;top:12px;border-radius:99px;min-height:44px;padding:4px 16px 4px 12px;font-size:15px;box-shadow:0 4px 0 ${C.line}}
.ui-home.mid{top:50%;transform:translateY(-50%)}
.ui-home.mid:active{transform:translateY(calc(-50% + 3px))}
@media (prefers-reduced-motion:reduce){.ui-btn,.ui-pill,.ui-home{transition:none}}`;
const st=document.createElement('style');st.id='ui-css';st.textContent=css;(document.head||document.documentElement).appendChild(st);

function rr(cx,x,y,w,h,r){r=Math.max(0,Math.min(r,w/2,h/2));cx.beginPath();cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath()}
function text(cx,s,x,y,size,col,weight){cx.font=(weight||800)+' '+size+'px '+FONT;cx.fillStyle=col;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(s,x,y)}
// 大面板：深色卡片 + 粗描边 + 玩家颜色的内框 + 底部厚度
function panel(cx,x,y,w,h,accent,o){o=o||{};const r=o.r||22,d=o.depth==null?7:o.depth;cx.save();
  cx.fillStyle=C.line;rr(cx,x,y+d,w,h,r);cx.fill();
  cx.globalAlpha=o.alpha==null?.96:o.alpha;cx.fillStyle=o.fill||C.card;rr(cx,x,y,w,h,r);cx.fill();cx.globalAlpha=1;
  cx.lineWidth=4;cx.strokeStyle=C.line;cx.stroke();
  if(accent){cx.lineWidth=3;cx.strokeStyle=accent;rr(cx,x+5,y+5,w-10,h-10,Math.max(4,r-5));cx.stroke()}
  cx.restore()}
// 按钮：o.hot 红色（确认认输等），o.main 黄色，o.size 字号
function btn(cx,b,label,o){o=o||{};const d=o.depth==null?4:o.depth,r=o.r==null?Math.min(b.h/2,14):o.r,
  face=o.hot?C.red:o.main?C.yellow:(o.fill||C.btn),ink=o.main?C.line:'#fff';cx.save();
  cx.fillStyle=C.line;rr(cx,b.x,b.y+d,b.w,b.h,r);cx.fill();
  cx.fillStyle=face;rr(cx,b.x,b.y,b.w,b.h,r);cx.fill();
  cx.fillStyle='rgba(255,255,255,.14)';rr(cx,b.x+4,b.y+3,b.w-8,Math.max(2,b.h*.28),Math.max(2,r-4));cx.fill();
  cx.lineWidth=2.5;cx.strokeStyle=C.line;rr(cx,b.x,b.y,b.w,b.h,r);cx.stroke();cx.restore();
  if(label!=null&&label!=='')text(cx,label,b.x+b.w/2,b.y+b.h/2,o.size||Math.min(15,(b.w-12)/(String(label).length*1.02)),ink,o.weight||800)}
// 选项按钮（难度、枪型、动物）：选中时玩家颜色描边并抬起
function opt(cx,b,on,accent,o){o=o||{};const r=o.r||12,d=on?4:2;cx.save();
  cx.fillStyle=C.line;rr(cx,b.x,b.y+d,b.w,b.h,r);cx.fill();
  cx.fillStyle=on?C.btn:'#2a2150';rr(cx,b.x,b.y,b.w,b.h,r);cx.fill();
  if(on){cx.globalAlpha=.28;cx.fillStyle=accent||C.yellow;cx.fill();cx.globalAlpha=1}
  cx.lineWidth=on?3.5:2.5;cx.strokeStyle=on?(accent||C.yellow):C.line;rr(cx,b.x,b.y,b.w,b.h,r);cx.stroke();cx.restore()}
// 小标签（HUD 上的分数底板等）
function chip(cx,x,y,w,h,o){o=o||{};cx.save();cx.globalAlpha=o.alpha==null?.85:o.alpha;cx.fillStyle=o.fill||C.card;rr(cx,x,y,w,h,o.r==null?h/2:o.r);cx.fill();cx.globalAlpha=1;cx.lineWidth=2.5;cx.strokeStyle=C.line;cx.stroke();cx.restore()}
// 「← 返回」链接统一外观
function home(){const a=document.getElementById('home');if(!a)return;const mid=/50%/.test(a.style.top||'');a.removeAttribute('style');a.className='ui-home'+(mid?' mid':'')}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',home);else home();
window.UI={C,FONT,rr,text,panel,btn,opt,chip,home};
})();

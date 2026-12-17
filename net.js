// 通用联机（局域网 P2P，用 PeerJS）：房主跑全部游戏逻辑，客机只把触摸发过去、收画面来画。
// 游戏里要做的：
//   NET.bind({id, canvas, toArena, snap, apply, start, audio, beep, myLang, setLang})
//   toArena 开头 if(e._a)return e._a; 结尾按 NET.flip 翻转
//   pointerdown 里的 pl 用 NET.pl(e, 默认值)
//   beep 开头调用 NET.b(f,d,type,vol)
//   loop 里：if(!NET.guest)update(dt); NET.frame(); draw();
//   draw 里 cx.scale(k,k) 之后：if(NET.flip){cx.translate(W,H);cx.rotate(Math.PI)}
(function(){
const css=`#netp{position:fixed;inset:0;z-index:60;background:rgba(14,9,32,.78);display:flex;align-items:center;justify-content:center;font:16px/1.5 "PingFang SC","Hiragino Sans","Microsoft YaHei",system-ui,sans-serif;color:#fff;touch-action:manipulation;-webkit-user-select:none;user-select:none}
#netp[hidden]{display:none}
#netp .box{background:#2c2352;border:4px solid #110b24;box-shadow:0 8px 0 #110b24,inset 0 0 0 3px #ffc933;border-radius:26px;padding:22px 20px 20px;width:min(420px,92vw);text-align:center}
#netp h2{margin:0 0 6px;font-size:22px;font-weight:900;color:#ffc933}
#netp .hint{margin:0 0 14px;font-size:13px;color:#b9b2dc}
#netp button{font:800 17px "PingFang SC","Hiragino Sans",system-ui,sans-serif;padding:10px 18px;border:3px solid #110b24;border-radius:16px;background:#ffc933;color:#110b24;min-height:50px;cursor:pointer;box-shadow:0 4px 0 #110b24;transition:transform .08s,box-shadow .08s}
#netp button:active{transform:translateY(3px);box-shadow:0 1px 0 #110b24}
#netp button.ghost{background:transparent;color:#b9b2dc;border-color:rgba(255,255,255,.3);box-shadow:none;margin-top:14px}
#netp .row{display:flex;gap:10px;justify-content:center;align-items:center;margin-top:14px}
#netp .pin{font:900 26px system-ui,sans-serif;width:130px;text-align:center;letter-spacing:8px;border-radius:16px;background:#fff;color:#110b24;border:3px solid #110b24;padding:6px 0 6px 8px;min-height:50px}
#netp .pad{display:grid;grid-template-columns:repeat(3,64px);gap:10px;justify-content:center;margin-top:14px}
#netp .pad button{background:#3e3374;color:#fff;font-size:22px;padding:0;min-height:50px}
#netp .code{font:900 44px system-ui,sans-serif;letter-spacing:10px;color:#ffc933;min-height:10px;margin-top:8px}
#netp .st{min-height:24px;margin-top:10px;font-size:14px;color:#b9b2dc}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const el=document.createElement('div');el.id='netp';el.hidden=true;
el.innerHTML=`<div class="box"><h2>联机对战 / オンライン対戦</h2>
<p class="hint">两台设备连同一个 Wi-Fi：一台创建房间，另一台输入房间号<br>同じ Wi-Fi で、片方が部屋を作り、もう片方が番号を入力</p>
<button data-n="host">创建房间 / 部屋を作る</button><div class="code"></div>
<div class="row"><div class="pin">····</div><button data-n="join">加入 / 参加</button></div>
<div class="pad"></div><div class="st"></div>
<button data-n="close" class="ghost">取消 / キャンセル</button></div>`;
document.body.appendChild(el);
const $=s=>el.querySelector(s),nst=t=>{$('.st').textContent=t};
let cfg=null,peer=null,conn=null,pin='',lastRx=0,lastPing=0,down=new Set();
const NET={on:false,guest:false,flip:false,me:0,
  bind(c){cfg=c},
  pl(e,def){return NET.on?(e&&e._r?1:0):def},
  lbl(other){return other==='中文'?'オンライン · タップで切断':'联机中 · 点击断开'},
  b(f,d,type,vol){if(NET.on&&!NET.guest)send({t:'b',a:[f,d,type,vol]})},
  open(){el.hidden=false;$('h2').textContent=(cfg&&cfg.title)||'联机对战 / オンライン対戦';pin='';pinShow();$('.code').textContent='';nst('')},
  hide(){el.hidden=true;if(!NET.on)killPeer()},
  close(msg){const was=conn;conn=null;NET.on=NET.guest=NET.flip=false;NET.me=0;down.clear();try{was&&was.close()}catch(e){}killPeer();
    try{cfg&&cfg.start()}catch(e){}if(msg){NET.open();nst(msg)}},
  frame(){if(!NET.on)return;const now=performance.now();
    if(now-lastRx>6000){NET.close('连接断了 / 接続が切れました');return}
    if(NET.guest){if(now-lastPing>1000){lastPing=now;send({t:'k'})}return}
    const dc=conn&&conn.dataChannel;if(dc&&dc.bufferedAmount>65536)return;
    let s;try{s=cfg.snap()}catch(e){return}if(!s)return;s.t='s';s.oa=Math.round(s.oa||0);send(s)}};
NET.send=o=>send(o);
window.NET=NET;
const rep=(k,v)=>typeof v==='number'?(Number.isInteger(v)?v:Math.round(v*1000)/1000):v instanceof Set?{__s:[...v]}:v;
const rev=(k,v)=>v&&typeof v==='object'&&v.__s?new Set(v.__s):v;
function send(o){try{if(conn&&conn.open)conn.send(JSON.stringify(o,rep))}catch(e){}}
function loadPeer(cb){if(window.Peer)return cb();nst('加载中… / 読み込み中…');const sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';sc.onload=cb;sc.onerror=()=>nst('PeerJS 加载失败，检查网络 / 読み込み失敗');document.head.appendChild(sc)}
function killPeer(){try{peer&&peer.destroy()}catch(e){}peer=null}
const prefix=()=>'lomgames-'+cfg.id+'-';
function peerErr(e){if(e.type==='peer-unavailable')nst('找不到这个房间 / 部屋が見つからない');else if(e.type==='unavailable-id')host();else if(!NET.on)nst('连接失败：'+e.type+' / 接続失敗')}
function host(){loadPeer(()=>{killPeer();const code=String(1000+Math.floor(Math.random()*9000));$('.code').textContent=code;nst('等待对方加入… / 相手を待っています…');
  peer=new Peer(prefix()+code);peer.on('error',peerErr);
  peer.on('connection',c=>{if(NET.on){c.close();return}c.on('open',()=>startNet('host',c))})})}
function join(){const code=pin;if(!/^\d{4}$/.test(code)){nst('请输入 4 位数字 / 4桁の数字');return}
  loadPeer(()=>{killPeer();nst('连接中… / 接続中…');$('.code').textContent='';peer=new Peer();peer.on('error',peerErr);
    peer.on('open',()=>{const c=peer.connect(prefix()+code,{reliable:true,serialization:'raw'});c.on('open',()=>startNet('guest',c));
      setTimeout(()=>{if(!NET.on)nst('连不上：确认两台在同一个 Wi-Fi / 同じ Wi-Fi か確認')},12000)})})}
const pinShow=()=>{$('.pin').textContent=(pin+'····').slice(0,4)};
$('.pad').innerHTML=['1','2','3','4','5','6','7','8','9','C','0','⌫'].map(k=>'<button data-k="'+k+'">'+k+'</button>').join('');
el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.k){const k=b.dataset.k;if(k==='⌫')pin=pin.slice(0,-1);else if(k==='C')pin='';else if(pin.length<4)pin+=k;pinShow();return}
  const n=b.dataset.n;try{cfg&&cfg.audio()}catch(err){}
  if(n==='host')host();else if(n==='join')join();else if(n==='close'){NET.hide();if(!NET.on&&window.MENU)MENU.show()}});
function startNet(role,c){conn=c;NET.on=true;NET.guest=role==='guest';NET.flip=NET.guest;NET.me=NET.guest?1:0;el.hidden=true;lastRx=performance.now();down.clear();
  try{cfg.start()}catch(e){}
  c.on('data',onData);c.on('close',()=>{if(conn===c)NET.close('对方断开了 / 相手が切断しました')});c.on('error',()=>{});
  if(NET.guest)send({t:'l',v:cfg.myLang()});try{cfg.beep(880,.1,'square',.05)}catch(e){}}
function onData(raw){let d;try{d=typeof raw==='string'?JSON.parse(raw,rev):raw}catch(e){return}if(!d||!d.t)return;lastRx=performance.now();
  if(NET.guest){if(d.t==='s'){d.oa=performance.now()-d.oa;cfg.apply(d)}else if(d.t==='b')cfg.beep.apply(null,d.a);else if(cfg.msg)cfg.msg(d);return}
  if(d.t==='l')cfg.setLang(d.v==='ja'?'ja':'zh');
  else if(d.t==='p'){const ev=new Event(d.e,{cancelable:true});Object.defineProperty(ev,'pointerId',{value:1e6+d.id});ev._a={x:d.x,y:d.y};ev._r=1;cfg.canvas.dispatchEvent(ev)}
  else if(cfg.msg)cfg.msg(d)}
// 客机：拦下画布上的触摸，换成场地坐标发给房主
function grab(e){if(!NET.on||!NET.guest||e._r||!cfg||e.target!==cfg.canvas)return;e.stopImmediatePropagation();if(e.cancelable)e.preventDefault();
  const t=e.type;if(t==='pointerdown'){try{cfg.audio()}catch(err){}down.add(e.pointerId)}else if(!down.has(e.pointerId))return;
  if(t==='pointerup'||t==='pointercancel')down.delete(e.pointerId);
  const a=cfg.toArena(e);send({t:'p',e:t,id:e.pointerId,x:a.x,y:a.y})}
['pointerdown','pointermove','pointerup','pointercancel'].forEach(t=>addEventListener(t,grab,{capture:true,passive:false}));
})();

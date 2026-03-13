// ═══════════════════════════════════════════════════════════════
// ResolveNow Frontend App — v2.0
// ═══════════════════════════════════════════════════════════════

const API = window.location.hostname === 'localhost'
  ? 'http://localhost:8000'
  : 'https://resolvenow-backend.up.railway.app'; // update after Railway deploy

// ── State ──────────────────────────────────────────────────────
const State = {
  token: localStorage.getItem('rn_token') || null,
  user: JSON.parse(localStorage.getItem('rn_user') || 'null'),
  currentPage: 'home',
  chatSessionId: localStorage.getItem('rn_chat_session') || null,
  chatOpen: false,
  notifications: [],
};

function saveState() {
  localStorage.setItem('rn_token', State.token || '');
  localStorage.setItem('rn_user', JSON.stringify(State.user));
}

// ── API Helper ─────────────────────────────────────────────────
async function api(method, path, body = null) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  if (State.token) opts.headers['Authorization'] = `Bearer ${State.token}`;
  if (body) opts.body = JSON.stringify(body);
  try {
    const res = await fetch(API + path, opts);
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || 'Request failed');
    return data;
  } catch (e) {
    throw e;
  }
}

// ── CSS Injection ──────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;800;900&family=Syne:wght@400;600;700&display=swap');

:root {
  --neon: #00f5ff;
  --neon2: #7b2fff;
  --neon3: #ff2d78;
  --gold: #ffb800;
  --blue-brand: #1a56ff;
  --glass: rgba(255,255,255,0.05);
  --glass-b: rgba(255,255,255,0.12);
  --glass-h: rgba(255,255,255,0.09);
  --bg: #050a14;
  --bg2: #080f1e;
  --text: #e8f4ff;
  --muted: rgba(232,244,255,0.5);
  --success: #00ffb3;
  --warn: #ffb800;
  --danger: #ff2d78;
  --r: 16px;
}

*{margin:0;padding:0;box-sizing:border-box;}
html{scroll-behavior:smooth;}
body{font-family:'Syne',sans-serif;background:var(--bg);color:var(--text);min-height:100vh;overflow-x:hidden;}

body::before{content:'';position:fixed;inset:0;background:
  radial-gradient(ellipse 80% 60% at 15% 10%,rgba(0,245,255,0.07) 0%,transparent 60%),
  radial-gradient(ellipse 60% 70% at 85% 85%,rgba(123,47,255,0.09) 0%,transparent 60%),
  radial-gradient(ellipse 40% 40% at 50% 50%,rgba(255,45,120,0.03) 0%,transparent 70%);
  pointer-events:none;z-index:0;}

body::after{content:'';position:fixed;inset:0;
  background-image:linear-gradient(rgba(0,245,255,0.02) 1px,transparent 1px),linear-gradient(90deg,rgba(0,245,255,0.02) 1px,transparent 1px);
  background-size:60px 60px;pointer-events:none;z-index:0;}

/* ── Particles ── */
#particles{position:fixed;inset:0;pointer-events:none;z-index:0;overflow:hidden;}
.prt{position:absolute;border-radius:50%;animation:pfloat linear infinite;opacity:0;}
@keyframes pfloat{0%{transform:translateY(100vh) scale(0);opacity:0;}10%{opacity:.8;}90%{opacity:.3;}100%{transform:translateY(-10vh) scale(1.2);opacity:0;}}

/* ── Nav ── */
nav{position:fixed;top:0;left:0;right:0;z-index:200;height:66px;padding:0 28px;
  display:flex;align-items:center;justify-content:space-between;gap:12px;
  background:rgba(5,10,20,.88);backdrop-filter:blur(24px);
  border-bottom:1px solid var(--glass-b);}

.nav-logo{display:flex;align-items:center;gap:10px;cursor:pointer;flex-shrink:0;}
.nav-logo img{width:38px;height:38px;border-radius:50%;object-fit:cover;
  box-shadow:0 0 16px rgba(0,245,255,.35);border:2px solid rgba(0,245,255,.3);}
.nav-logo-text{font-family:'Orbitron',monospace;font-size:1.1rem;font-weight:900;letter-spacing:1px;}
.nav-logo-text .r{background:linear-gradient(90deg,#fff,rgba(255,255,255,.85));-webkit-background-clip:text;-webkit-text-fill-color:transparent;}
.nav-logo-text .n{background:linear-gradient(90deg,var(--neon),var(--neon2));-webkit-background-clip:text;-webkit-text-fill-color:transparent;}
.nav-logo-text .d{color:var(--gold);-webkit-text-fill-color:var(--gold);}

.nav-links{display:flex;gap:6px;align-items:center;flex-wrap:wrap;}
.nav-btn{padding:7px 16px;border:1px solid var(--glass-b);border-radius:30px;
  background:var(--glass);color:var(--muted);cursor:pointer;
  font-family:'Syne',sans-serif;font-size:.78rem;font-weight:600;
  letter-spacing:1px;text-transform:uppercase;transition:all .3s ease;
  position:relative;overflow:hidden;white-space:nowrap;}
.nav-btn::before{content:'';position:absolute;inset:0;background:linear-gradient(135deg,var(--neon),var(--neon2));opacity:0;transition:opacity .3s;}
.nav-btn:hover::before,.nav-btn.active::before{opacity:.15;}
.nav-btn:hover,.nav-btn.active{border-color:var(--neon);color:var(--neon);transform:translateY(-1px);box-shadow:0 0 18px rgba(0,245,255,.2);}
.nav-btn span{position:relative;z-index:1;}

.nav-notif-wrap{position:relative;cursor:pointer;}
.notif-badge{position:absolute;top:-3px;right:-3px;min-width:16px;height:16px;border-radius:8px;
  background:var(--neon3);font-size:.6rem;font-weight:700;color:#fff;display:flex;
  align-items:center;justify-content:center;padding:0 4px;animation:pulse2 1.5s infinite;}
@keyframes pulse2{0%,100%{box-shadow:0 0 0 0 rgba(255,45,120,.5);}50%{box-shadow:0 0 0 6px rgba(255,45,120,0);}}

.nav-avatar{width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;
  font-family:'Orbitron',monospace;font-size:.85rem;font-weight:800;cursor:pointer;
  border:2px solid var(--glass-b);transition:all .3s;position:relative;}
.nav-avatar:hover{border-color:var(--neon);box-shadow:0 0 16px rgba(0,245,255,.3);}
.nav-avatar-menu{position:absolute;top:46px;right:0;background:rgba(8,15,30,.97);
  border:1px solid var(--glass-b);border-radius:14px;padding:8px;min-width:180px;
  display:none;z-index:300;animation:fadein .2s ease;}
.nav-avatar-menu.open{display:block;}
.nav-avatar-item{padding:10px 14px;cursor:pointer;border-radius:8px;font-size:.85rem;
  transition:background .2s;display:flex;align-items:center;gap:10px;}
.nav-avatar-item:hover{background:var(--glass-h);}

/* ── Pages ── */
.page{display:none;padding:76px 0 60px;min-height:100vh;position:relative;z-index:1;}
.page.active{display:block;animation:pageIn .4s ease;}
@keyframes pageIn{from{opacity:0;transform:translateY(16px);}to{opacity:1;transform:translateY(0);}}
.container{max-width:1140px;margin:0 auto;padding:0 20px;}

/* ── Glass Card ── */
.gc{background:var(--glass);backdrop-filter:blur(24px);border:1px solid var(--glass-b);
  border-radius:var(--r);padding:28px;transition:all .35s cubic-bezier(.23,1,.32,1);position:relative;overflow:hidden;}
.gc::before{content:'';position:absolute;top:-1px;left:-1px;right:-1px;height:1px;
  background:linear-gradient(90deg,transparent,var(--neon),transparent);opacity:0;transition:opacity .3s;}
.gc:hover::before{opacity:1;}
.gc:hover{border-color:rgba(0,245,255,.22);background:var(--glass-h);
  transform:translateY(-4px);box-shadow:0 20px 60px rgba(0,0,0,.4),0 0 40px rgba(0,245,255,.06);}
.gc.nh:hover{transform:none;box-shadow:none;}

/* ── Hero ── */
.hero{text-align:center;padding:52px 24px 36px;}
.hero-badge{display:inline-flex;align-items:center;gap:8px;padding:6px 18px;
  border:1px solid rgba(0,245,255,.3);border-radius:30px;background:rgba(0,245,255,.05);
  font-size:.72rem;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:var(--neon);margin-bottom:20px;}
.hero-badge::before{content:'';width:6px;height:6px;border-radius:50%;background:var(--neon);animation:pulse 1.5s infinite;}
@keyframes pulse{0%,100%{opacity:1;transform:scale(1);}50%{opacity:.5;transform:scale(1.5);}}
.hero h1{font-family:'Orbitron',monospace;font-size:clamp(1.9rem,5vw,3.4rem);font-weight:900;line-height:1.1;margin-bottom:14px;}
.h1-l1{background:linear-gradient(90deg,#fff,rgba(255,255,255,.8));-webkit-background-clip:text;-webkit-text-fill-color:transparent;}
.h1-l2{background:linear-gradient(90deg,var(--neon),var(--neon2),var(--neon3));-webkit-background-clip:text;-webkit-text-fill-color:transparent;}
.hero p{color:var(--muted);font-size:1rem;max-width:540px;margin:0 auto 28px;line-height:1.7;}
.hero-logo{width:90px;height:90px;border-radius:50%;object-fit:cover;margin:0 auto 16px;display:block;
  box-shadow:0 0 40px rgba(0,245,255,.3),0 0 80px rgba(123,47,255,.2);
  border:3px solid rgba(0,245,255,.3);animation:heroGlow 3s ease infinite;}
@keyframes heroGlow{0%,100%{box-shadow:0 0 40px rgba(0,245,255,.3),0 0 80px rgba(123,47,255,.2);}
  50%{box-shadow:0 0 60px rgba(0,245,255,.5),0 0 100px rgba(123,47,255,.3);}}

/* ── Stats ── */
.stats-row{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:28px;}
.stat-c{text-align:center;padding:20px 12px;}
.stat-v{font-family:'Orbitron',monospace;font-size:1.8rem;font-weight:800;margin-bottom:4px;}
.sv-c{color:var(--neon);text-shadow:0 0 20px rgba(0,245,255,.5);}
.sv-p{color:var(--neon2);text-shadow:0 0 20px rgba(123,47,255,.5);}
.sv-r{color:var(--neon3);text-shadow:0 0 20px rgba(255,45,120,.5);}
.sv-g{color:var(--success);text-shadow:0 0 20px rgba(0,255,179,.5);}
.stat-l{font-size:.7rem;color:var(--muted);letter-spacing:2px;text-transform:uppercase;font-weight:600;}

/* ── Forms ── */
.fg{display:flex;flex-direction:column;gap:6px;}
.fg2{display:grid;grid-template-columns:1fr 1fr;gap:16px;}
.fgf{grid-column:1/-1;}
label{font-size:.72rem;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:var(--neon);}
input,select,textarea{background:rgba(255,255,255,.04);border:1px solid var(--glass-b);border-radius:10px;
  padding:11px 14px;color:var(--text);font-family:'Syne',sans-serif;font-size:.9rem;outline:none;
  transition:all .3s ease;width:100%;}
input:focus,select:focus,textarea:focus{border-color:var(--neon);background:rgba(0,245,255,.05);box-shadow:0 0 0 3px rgba(0,245,255,.1);}
select option{background:#0d1a2e;}
textarea{resize:vertical;min-height:100px;}
input::placeholder,textarea::placeholder{color:var(--muted);}

/* ── Buttons ── */
.btn{padding:11px 26px;border:none;border-radius:10px;font-family:'Orbitron',monospace;
  font-size:.75rem;font-weight:700;letter-spacing:2px;text-transform:uppercase;cursor:pointer;
  position:relative;overflow:hidden;transition:all .35s cubic-bezier(.23,1,.32,1);display:inline-flex;align-items:center;gap:8px;}
.btn::after{content:'';position:absolute;inset:0;background:rgba(255,255,255,.1);transform:translateX(-100%);transition:transform .4s ease;}
.btn:hover::after{transform:translateX(0);}
.btn-p{background:linear-gradient(135deg,var(--neon),var(--neon2));color:#000;box-shadow:0 4px 20px rgba(0,245,255,.3);}
.btn-p:hover{transform:translateY(-3px);box-shadow:0 8px 36px rgba(0,245,255,.5);}
.btn-d{background:linear-gradient(135deg,var(--neon3),#a00040);color:#fff;box-shadow:0 4px 16px rgba(255,45,120,.25);}
.btn-d:hover{transform:translateY(-3px);box-shadow:0 8px 32px rgba(255,45,120,.5);}
.btn-g{background:var(--glass);border:1px solid var(--glass-b);color:var(--text);}
.btn-g:hover{border-color:var(--neon);color:var(--neon);transform:translateY(-2px);}
.btn-s{background:linear-gradient(135deg,var(--success),#00a070);color:#000;}
.btn-s:hover{transform:translateY(-3px);box-shadow:0 8px 28px rgba(0,255,179,.4);}
.btn-w{background:linear-gradient(135deg,var(--warn),#c08000);color:#000;}
.btn-pur{background:linear-gradient(135deg,var(--neon2),#4a00b0);color:#fff;}
.btn-google{background:#fff;color:#222;font-family:'Syne',sans-serif;border:1px solid #ddd;font-size:.82rem;}
.btn-google:hover{box-shadow:0 4px 16px rgba(255,255,255,.2);transform:translateY(-2px);}
.btn-sm{padding:7px 16px;font-size:.68rem;}
.btn-xs{padding:5px 12px;font-size:.65rem;}
.btn:disabled{opacity:.5;cursor:not-allowed;transform:none!important;}

/* ── Section Title ── */
.st{font-family:'Orbitron',monospace;font-size:.95rem;font-weight:700;letter-spacing:3px;
  text-transform:uppercase;color:var(--neon);margin-bottom:18px;display:flex;align-items:center;gap:12px;}
.st::after{content:'';flex:1;height:1px;background:linear-gradient(90deg,rgba(0,245,255,.3),transparent);}
.st.pink{color:var(--neon3);}
.st.pink::after{background:linear-gradient(90deg,rgba(255,45,120,.3),transparent);}
.st.pur{color:var(--neon2);}
.st.gold{color:var(--gold);}

/* ── Badges ── */
.badge{padding:3px 11px;border-radius:20px;font-size:.67rem;font-weight:700;letter-spacing:1px;text-transform:uppercase;white-space:nowrap;}
.b-open{background:rgba(255,184,0,.15);color:var(--warn);border:1px solid rgba(255,184,0,.3);}
.b-prog{background:rgba(0,245,255,.1);color:var(--neon);border:1px solid rgba(0,245,255,.3);}
.b-res{background:rgba(0,255,179,.1);color:var(--success);border:1px solid rgba(0,255,179,.3);}
.b-cat{background:rgba(123,47,255,.1);color:var(--neon2);border:1px solid rgba(123,47,255,.3);}
.b-crit{background:rgba(255,0,64,.15);color:#ff2040;border:1px solid rgba(255,0,64,.3);}

/* ── Alert ── */
.alert{padding:13px 17px;border-radius:12px;margin-bottom:16px;font-size:.87rem;font-weight:600;display:none;animation:slideD .3s ease;}
@keyframes slideD{from{opacity:0;transform:translateY(-8px);}to{opacity:1;transform:translateY(0);}}
.al-s{background:rgba(0,255,179,.1);border:1px solid rgba(0,255,179,.3);color:var(--success);}
.al-e{background:rgba(255,45,120,.1);border:1px solid rgba(255,45,120,.3);color:var(--neon3);}
.al-w{background:rgba(255,184,0,.1);border:1px solid rgba(255,184,0,.3);color:var(--warn);}
.alert.show{display:flex;align-items:center;gap:10px;}

/* ── Modal ── */
.modal-ov{display:none;position:fixed;inset:0;background:rgba(0,0,0,.78);backdrop-filter:blur(12px);
  z-index:500;align-items:center;justify-content:center;padding:20px;}
.modal-ov.open{display:flex;animation:fadeIn .3s ease;}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
.modal-box{background:rgba(7,14,28,.97);border:1px solid var(--glass-b);border-radius:22px;
  padding:36px;max-width:620px;width:100%;position:relative;max-height:90vh;overflow-y:auto;}
.modal-box::before{content:'';position:absolute;top:-1px;left:40px;right:40px;height:1px;
  background:linear-gradient(90deg,transparent,var(--neon),transparent);}
.modal-close{position:absolute;top:14px;right:18px;background:none;border:none;
  color:var(--muted);font-size:1.4rem;cursor:pointer;transition:color .2s;}
.modal-close:hover{color:var(--neon3);}
.modal-box h3{font-family:'Orbitron',monospace;font-size:.9rem;font-weight:700;color:var(--neon);margin-bottom:18px;letter-spacing:2px;}

/* ── Auth Pages ── */
.auth-wrap{min-height:calc(100vh - 66px);display:flex;align-items:center;justify-content:center;padding:40px 20px;}
.auth-card{max-width:440px;width:100%;}
.auth-title{font-family:'Orbitron',monospace;font-size:1.1rem;font-weight:800;letter-spacing:2px;
  text-align:center;margin-bottom:6px;background:linear-gradient(90deg,var(--neon),var(--neon2));
  -webkit-background-clip:text;-webkit-text-fill-color:transparent;}
.auth-sub{text-align:center;color:var(--muted);font-size:.82rem;margin-bottom:24px;}
.auth-logo{width:70px;height:70px;border-radius:50%;object-fit:cover;margin:0 auto 14px;display:block;
  box-shadow:0 0 30px rgba(0,245,255,.3);border:2px solid rgba(0,245,255,.3);}
.auth-divider{display:flex;align-items:center;gap:12px;margin:16px 0;}
.auth-divider::before,.auth-divider::after{content:'';flex:1;height:1px;background:var(--glass-b);}
.auth-divider span{color:var(--muted);font-size:.78rem;}

/* ── Ticket List ── */
.tk-card{padding:18px 20px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;}
.tk-left{display:flex;align-items:center;gap:12px;flex:1;min-width:0;}
.tk-id{font-family:'Orbitron',monospace;font-size:.7rem;font-weight:700;color:var(--neon);white-space:nowrap;text-shadow:0 0 10px rgba(0,245,255,.4);}
.tk-info h4{font-size:.9rem;font-weight:700;margin-bottom:2px;}
.tk-info p{font-size:.77rem;color:var(--muted);}

/* ── Timeline ── */
.timeline{position:relative;padding-left:26px;margin-top:16px;}
.timeline::before{content:'';position:absolute;left:8px;top:0;bottom:0;width:1px;background:linear-gradient(to bottom,var(--neon),var(--neon2),transparent);}
.tl-item{position:relative;margin-bottom:16px;}
.tl-item::before{content:'';position:absolute;left:-22px;top:4px;width:10px;height:10px;border-radius:50%;background:var(--neon);box-shadow:0 0 10px rgba(0,245,255,.6);}
.tl-item.dim::before{background:rgba(255,255,255,.15);box-shadow:none;}
.tl-item h5{font-size:.83rem;font-weight:700;margin-bottom:2px;}
.tl-item p{font-size:.76rem;color:var(--muted);}

/* ── Chat Bot ── */
#chatbot-fab{position:fixed;bottom:28px;right:28px;width:58px;height:58px;border-radius:50%;
  background:linear-gradient(135deg,var(--neon),var(--neon2));
  display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:400;
  box-shadow:0 8px 32px rgba(0,245,255,.4);transition:all .3s;border:none;font-size:1.4rem;}
#chatbot-fab:hover{transform:scale(1.1) translateY(-2px);box-shadow:0 12px 40px rgba(0,245,255,.6);}
#chatbot-fab.open{background:linear-gradient(135deg,var(--neon3),#a00040);}

#chatbot-win{position:fixed;bottom:100px;right:28px;width:360px;max-height:520px;
  background:rgba(7,14,28,.97);border:1px solid var(--glass-b);border-radius:20px;
  display:none;flex-direction:column;z-index:400;overflow:hidden;
  box-shadow:0 20px 60px rgba(0,0,0,.6),0 0 40px rgba(0,245,255,.1);}
#chatbot-win.open{display:flex;animation:chatIn .3s ease;}
@keyframes chatIn{from{opacity:0;transform:translateY(20px) scale(.95);}to{opacity:1;transform:translateY(0) scale(1);}}

.chat-header{padding:16px 18px;border-bottom:1px solid var(--glass-b);
  background:linear-gradient(135deg,rgba(0,245,255,.08),rgba(123,47,255,.08));
  display:flex;align-items:center;justify-content:space-between;}
.chat-header-left{display:flex;align-items:center;gap:10px;}
.chat-avatar{width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,var(--neon),var(--neon2));
  display:flex;align-items:center;justify-content:center;font-size:1.1rem;}
.chat-name{font-weight:700;font-size:.88rem;}
.chat-status{font-size:.72rem;color:var(--success);display:flex;align-items:center;gap:4px;}
.chat-status::before{content:'';width:6px;height:6px;border-radius:50%;background:var(--success);display:inline-block;}
.chat-msgs{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;}
.chat-msg{max-width:85%;animation:msgIn .2s ease;}
@keyframes msgIn{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}
.chat-msg.user{align-self:flex-end;}
.chat-msg.bot{align-self:flex-start;}
.chat-bubble{padding:10px 14px;border-radius:14px;font-size:.84rem;line-height:1.5;}
.chat-msg.user .chat-bubble{background:linear-gradient(135deg,var(--neon),var(--neon2));color:#000;border-radius:14px 14px 0 14px;}
.chat-msg.bot .chat-bubble{background:rgba(255,255,255,.07);border:1px solid var(--glass-b);border-radius:14px 14px 14px 0;}
.chat-time{font-size:.65rem;color:var(--muted);margin-top:3px;text-align:right;}
.chat-msg.bot .chat-time{text-align:left;}
.chat-input-wrap{padding:12px 14px;border-top:1px solid var(--glass-b);display:flex;gap:8px;}
.chat-input{flex:1;background:rgba(255,255,255,.05);border:1px solid var(--glass-b);border-radius:10px;
  padding:9px 12px;color:var(--text);font-family:'Syne',sans-serif;font-size:.85rem;outline:none;}
.chat-input:focus{border-color:var(--neon);}
.chat-send{width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,var(--neon),var(--neon2));
  border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;
  font-size:1rem;transition:all .2s;flex-shrink:0;}
.chat-send:hover{transform:scale(1.1);}
.chat-typing{display:flex;align-items:center;gap:4px;padding:10px 14px;}
.typing-dot{width:7px;height:7px;border-radius:50%;background:var(--muted);animation:tdot 1.2s infinite;}
.typing-dot:nth-child(2){animation-delay:.2s;}
.typing-dot:nth-child(3){animation-delay:.4s;}
@keyframes tdot{0%,80%,100%{transform:scale(0.7);opacity:0.5;}40%{transform:scale(1);opacity:1;}}

/* ── Profile ── */
.profile-avatar-big{width:88px;height:88px;border-radius:50%;display:flex;align-items:center;justify-content:center;
  font-family:'Orbitron',monospace;font-size:2rem;font-weight:900;flex-shrink:0;
  box-shadow:0 0 30px rgba(0,245,255,.4);border:3px solid rgba(0,245,255,.3);}
.av-mini{width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;
  font-family:'Orbitron',monospace;font-size:.75rem;font-weight:800;}

/* ── Analytics ── */
.bar-wrap{display:flex;flex-direction:column;gap:10px;}
.bar-row{display:flex;align-items:center;gap:10px;}
.bar-lbl{font-size:.75rem;color:var(--muted);width:130px;flex-shrink:0;text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.bar-track{flex:1;height:8px;background:rgba(255,255,255,.06);border-radius:8px;overflow:hidden;}
.bar-fill{height:100%;border-radius:8px;transition:width 1s cubic-bezier(.23,1,.32,1);}
.bar-num{font-family:'Orbitron',monospace;font-size:.7rem;color:var(--neon);width:28px;text-align:right;}

/* ── FAQ ── */
.faq-item{border:1px solid var(--glass-b);border-radius:14px;margin-bottom:10px;overflow:hidden;transition:border-color .3s;}
.faq-item:hover{border-color:rgba(0,245,255,.25);}
.faq-q{padding:15px 18px;cursor:pointer;display:flex;justify-content:space-between;align-items:center;font-weight:600;font-size:.88rem;background:var(--glass);transition:background .3s;}
.faq-q:hover{background:var(--glass-h);}
.faq-icon{font-size:1rem;color:var(--neon);transition:transform .3s;flex-shrink:0;}
.faq-a{max-height:0;overflow:hidden;transition:max-height .4s ease,padding .3s;background:rgba(0,0,0,.2);font-size:.84rem;color:var(--muted);line-height:1.7;}
.faq-a.open{max-height:250px;padding:14px 18px;}
.faq-item.open .faq-icon{transform:rotate(45deg);}

/* ── Announcement ── */
.ann-card{background:linear-gradient(135deg,rgba(0,245,255,.06),rgba(123,47,255,.06));
  border:1px solid rgba(0,245,255,.12);border-radius:14px;padding:18px 20px;
  display:flex;gap:14px;align-items:flex-start;margin-bottom:10px;transition:all .3s;cursor:pointer;}
.ann-card:hover{border-color:rgba(0,245,255,.28);transform:translateX(4px);}
.ann-icon{font-size:1.4rem;flex-shrink:0;}
.ann-body h4{font-size:.88rem;font-weight:700;margin-bottom:4px;}
.ann-body p{font-size:.8rem;color:var(--muted);line-height:1.5;}
.ann-meta{font-size:.69rem;color:var(--neon);margin-top:5px;font-weight:600;}

/* ── Notification ── */
.notif-item{display:flex;gap:12px;padding:13px 16px;border-radius:14px;border:1px solid var(--glass-b);
  background:var(--glass);margin-bottom:9px;transition:all .3s;cursor:pointer;}
.notif-item:hover{border-color:rgba(0,245,255,.22);background:var(--glass-h);}
.notif-item.unread{border-left:2px solid var(--neon);}
.notif-dot{width:8px;height:8px;border-radius:50%;background:var(--neon);flex-shrink:0;margin-top:5px;box-shadow:0 0 8px var(--neon);}
.notif-dot.read{background:var(--muted);box-shadow:none;}

/* ── Response ── */
.resp-history{background:rgba(0,0,0,.3);border:1px solid var(--glass-b);border-radius:12px;padding:12px;margin-bottom:12px;max-height:200px;overflow-y:auto;}
.resp-msg{padding:9px 13px;border-radius:8px;margin-bottom:8px;font-size:.83rem;line-height:1.5;}
.resp-msg.admin{background:rgba(0,245,255,.07);border-left:2px solid var(--neon);}
.resp-msg.user{background:rgba(123,47,255,.07);border-left:2px solid var(--neon2);}
.resp-hdr{font-size:.67rem;color:var(--muted);margin-bottom:4px;display:flex;justify-content:space-between;}

/* ── SLA ── */
.sla-bar{height:5px;border-radius:5px;background:rgba(255,255,255,.07);overflow:hidden;margin-top:3px;}
.sla-fill{height:100%;border-radius:5px;transition:width .8s ease;}

/* ── OTP ── */
.otp-wrap{display:flex;gap:10px;justify-content:center;margin:16px 0;}
.otp-input{width:46px;height:52px;text-align:center;font-size:1.4rem;font-weight:700;
  font-family:'Orbitron',monospace;border-radius:10px;background:rgba(0,245,255,.07);
  border:2px solid rgba(0,245,255,.2);color:var(--neon);outline:none;transition:all .3s;}
.otp-input:focus{border-color:var(--neon);box-shadow:0 0 14px rgba(0,245,255,.3);}

/* ── Tabs ── */
.tab-bar{display:flex;gap:4px;border-bottom:1px solid var(--glass-b);margin-bottom:22px;flex-wrap:wrap;}
.tab-btn{padding:9px 18px;background:none;border:none;color:var(--muted);font-family:'Syne',sans-serif;
  font-size:.83rem;font-weight:600;cursor:pointer;border-bottom:2px solid transparent;transition:all .3s;letter-spacing:1px;}
.tab-btn.active{color:var(--neon);border-bottom-color:var(--neon);}
.tab-btn:hover{color:var(--text);}
.tab-pane{display:none;}
.tab-pane.active{display:block;animation:fadeIn .3s ease;}

/* ── Admin Table ── */
.admin-tbl{width:100%;border-collapse:collapse;font-size:.85rem;}
.admin-tbl th{font-family:'Orbitron',monospace;font-size:.65rem;letter-spacing:2px;text-transform:uppercase;
  color:var(--neon);padding:12px 14px;text-align:left;border-bottom:1px solid var(--glass-b);font-weight:600;}
.admin-tbl td{padding:11px 14px;border-bottom:1px solid rgba(255,255,255,.04);vertical-align:middle;}
.admin-tbl tr{transition:background .2s;}
.admin-tbl tr:hover td{background:rgba(255,255,255,.02);}

/* ── Misc ── */
.flex-b{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;}
.flex-g{display:flex;gap:8px;flex-wrap:wrap;align-items:center;}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:14px;}
.g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;}
.mt8{margin-top:8px;}.mt12{margin-top:12px;}.mt16{margin-top:16px;}.mt20{margin-top:20px;}.mt24{margin-top:24px;}
.mb8{margin-bottom:8px;}.mb12{margin-bottom:12px;}.mb16{margin-bottom:16px;}.mb20{margin-bottom:20px;}.mb24{margin-bottom:24px;}
.text-c{text-align:center;}.text-m{color:var(--muted);}.text-n{color:var(--neon);}
.text-sm{font-size:.82rem;}.text-xs{font-size:.72rem;}
.divider{height:1px;background:var(--glass-b);margin:18px 0;}
.pill{display:inline-block;padding:3px 10px;border-radius:20px;font-size:.68rem;font-weight:700;letter-spacing:1px;}
.pill-n{background:rgba(0,245,255,.1);color:var(--neon);border:1px solid rgba(0,245,255,.2);}
.pill-g{background:rgba(0,255,179,.1);color:var(--success);border:1px solid rgba(0,255,179,.2);}
.spinner{width:24px;height:24px;border:3px solid rgba(0,245,255,.2);border-top-color:var(--neon);
  border-radius:50%;animation:spin .7s linear infinite;display:inline-block;}
@keyframes spin{to{transform:rotate(360deg);}}
.loading-overlay{position:fixed;inset:0;background:rgba(5,10,20,.8);display:flex;align-items:center;
  justify-content:center;z-index:999;flex-direction:column;gap:16px;}
.loading-overlay p{color:var(--neon);font-family:'Orbitron',monospace;font-size:.85rem;letter-spacing:2px;}

/* ── Emoji Rating ── */
.emoji-rate{display:flex;gap:10px;margin:10px 0;}
.emoji-btn{font-size:1.5rem;cursor:pointer;transition:all .2s;filter:grayscale(1);opacity:.45;padding:4px;border:none;background:none;}
.emoji-btn:hover,.emoji-btn.active{filter:grayscale(0);opacity:1;transform:scale(1.25);}

/* ── Scrollbar ── */
::-webkit-scrollbar{width:5px;}
::-webkit-scrollbar-track{background:rgba(255,255,255,.02);}
::-webkit-scrollbar-thumb{background:rgba(0,245,255,.18);border-radius:3px;}
::-webkit-scrollbar-thumb:hover{background:rgba(0,245,255,.35);}

/* ── Responsive ── */
@media(max-width:768px){
  .stats-row{grid-template-columns:1fr 1fr;}
  .fg2{grid-template-columns:1fr;}
  .g2,.g3{grid-template-columns:1fr;}
  nav{padding:0 14px;}
  .nav-logo-text{font-size:.9rem;}
  .nav-btn{padding:5px 11px;font-size:.72rem;}
  .hero h1{font-size:1.8rem;}
  #chatbot-win{width:calc(100vw - 40px);right:20px;}
  .modal-box{padding:24px 18px;}
  .admin-tbl{font-size:.78rem;}
  .auth-card{max-width:100%;}
}
@media(max-width:480px){
  .stats-row{grid-template-columns:1fr 1fr;}
  .nav-links .nav-btn:not(.always){display:none;}
  .hero-logo{width:70px;height:70px;}
}
`;

// ── Inject CSS ─────────────────────────────────────────────────
const styleEl = document.createElement('style');
styleEl.textContent = CSS;
document.head.appendChild(styleEl);

// ── SLA Config ─────────────────────────────────────────────────
const SLA = { Low: 120, Medium: 48, High: 24, Critical: 4 };
function getSLA(ticket) {
  const slaH = SLA[ticket.priority] || 48;
  const created = new Date(ticket.created_at);
  const elapsed = (Date.now() - created.getTime()) / (1000 * 60 * 60);
  const pct = Math.min((elapsed / slaH) * 100, 100);
  const remaining = Math.max(slaH - elapsed, 0);
  const breached = elapsed > slaH && ticket.status !== 'Resolved';
  return { pct: pct.toFixed(0), remaining: remaining.toFixed(1), breached };
}

// ── Utils ──────────────────────────────────────────────────────
function fmtDate(iso) {
  if (!iso) return '';
  try { return new Date(iso).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
  catch { return iso; }
}
function fmtRelative(iso) {
  if (!iso) return '';
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}
function statusBadge(s) {
  const cls = s === 'Open' ? 'b-open' : s === 'In Progress' ? 'b-prog' : 'b-res';
  return `<span class="badge ${cls}">${s}</span>`;
}
function priorityColor(p) {
  return p === 'Critical' ? '#ff2040' : p === 'High' ? 'var(--warn)' : p === 'Medium' ? 'var(--neon)' : 'var(--muted)';
}
function animNum(id, target) {
  const el = document.getElementById(id);
  if (!el) return;
  let cur = 0; const step = Math.max(1, Math.ceil(target / 25));
  const t = setInterval(() => { cur = Math.min(cur + step, target); el.textContent = cur; if (cur >= target) clearInterval(t); }, 40);
}
function showAlert(id, msg = null) {
  const el = document.getElementById(id);
  if (!el) return;
  if (msg) el.innerHTML = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 5000);
}
function hideAlert(id) { const el = document.getElementById(id); if (el) el.classList.remove('show'); }
function avatar(name = '', color = '#00f5ff') {
  const init = (name || 'U').charAt(0).toUpperCase();
  return `<div class="nav-avatar" style="background:${color};color:#000" id="nav-av" onclick="toggleAvatarMenu()">${init}</div>`;
}
function avatarBig(name = '', color = '#00f5ff') {
  const init = (name || 'U').charAt(0).toUpperCase();
  return `<div class="profile-avatar-big" style="background:${color};color:#000">${init}</div>`;
}

// ── Toast ──────────────────────────────────────────────────────
function toast(msg, type = 'success') {
  const t = document.createElement('div');
  t.style.cssText = `position:fixed;bottom:100px;left:50%;transform:translateX(-50%);
    padding:12px 24px;border-radius:12px;font-size:.88rem;font-weight:600;z-index:600;
    animation:slideD .3s ease;${type === 'success' ? 'background:rgba(0,255,179,.15);border:1px solid rgba(0,255,179,.3);color:var(--success);' : 'background:rgba(255,45,120,.15);border:1px solid rgba(255,45,120,.3);color:var(--neon3);'}`;
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3500);
}

// ── RENDER ENGINE ──────────────────────────────────────────────
function render(html) {
  document.getElementById('app').innerHTML = html;
}

// ═══════════════════════════════════════════════════════════════
// PAGES
// ═══════════════════════════════════════════════════════════════

// ── NAV ────────────────────────────────────────────────────────
function renderNav() {
  const u = State.user;
  const notifCount = State.notifications.filter(n => !n.read).length;
  const userLinks = u ? `
    <button class="nav-btn always" onclick="showPage('submit')"><span>⚡ Submit</span></button>
    <button class="nav-btn" onclick="showPage('my-tickets')"><span>📋 My Tickets</span></button>
    <button class="nav-btn" onclick="showPage('announcements')"><span>📢 News</span></button>
    <button class="nav-btn" onclick="showPage('faq')"><span>❓ FAQ</span></button>
    <div class="nav-notif-wrap" onclick="showPage('notifications')">
      <button class="nav-btn"><span>🔔</span></button>
      ${notifCount > 0 ? `<div class="notif-badge">${notifCount}</div>` : ''}
    </div>
    ${u.role === 'admin' ? `<button class="nav-btn" onclick="showPage('admin')"><span>⚡ Admin</span></button>` : ''}
    <div style="position:relative">
      ${avatar(u.name, u.avatar_color)}
      <div class="nav-avatar-menu" id="av-menu">
        <div class="nav-avatar-item" onclick="showPage('profile')">👤 Profile</div>
        <div class="nav-avatar-item" onclick="showPage('my-tickets')">📋 My Tickets</div>
        <div class="nav-avatar-item" onclick="showPage('notifications')">🔔 Notifications</div>
        <div class="divider" style="margin:6px 0"></div>
        <div class="nav-avatar-item" onclick="logout()" style="color:var(--neon3)">🚪 Logout</div>
      </div>
    </div>
  ` : `
    <button class="nav-btn" onclick="showPage('announcements')"><span>📢 News</span></button>
    <button class="nav-btn" onclick="showPage('faq')"><span>❓ FAQ</span></button>
    <button class="nav-btn btn-g" onclick="showPage('login')"><span>Login</span></button>
    <button class="nav-btn btn-p" onclick="showPage('register')"><span>Sign Up</span></button>
  `;

  let nav = document.getElementById('main-nav');
  if (!nav) {
    nav = document.createElement('nav');
    nav.id = 'main-nav';
    document.body.prepend(nav);
  }
  nav.innerHTML = `
    <div class="nav-logo" onclick="showPage('home')">
      <img src="${typeof LOGO_SRC !== 'undefined' ? LOGO_SRC : ''}" alt="ResolveNow Logo" id="nav-logo-img">
      <div class="nav-logo-text"><span class="r">Resolve</span><span class="n">Now</span><span class="d">.</span></div>
    </div>
    <div class="nav-links">${userLinks}</div>
  `;
}

function toggleAvatarMenu() {
  const m = document.getElementById('av-menu');
  if (m) m.classList.toggle('open');
}
document.addEventListener('click', e => {
  const m = document.getElementById('av-menu');
  const av = document.getElementById('nav-av');
  if (m && !m.contains(e.target) && !av?.contains(e.target)) m.classList.remove('open');
});

// ── PAGE ROUTER ─────────────────────────────────────────────────
async function showPage(name) {
  State.currentPage = name;
  const app = document.getElementById('app');
  app.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;min-height:60vh"><div class="spinner"></div></div>`;
  renderNav();

  try {
    switch (name) {
      case 'home': await renderHome(); break;
      case 'login': renderLogin(); break;
      case 'register': renderRegister(); break;
      case 'verify': renderVerify(); break;
      case 'forgot': renderForgot(); break;
      case 'reset': renderReset(); break;
      case 'submit': State.user ? await renderSubmit() : showPage('login'); break;
      case 'my-tickets': State.user ? await renderMyTickets() : showPage('login'); break;
      case 'profile': State.user ? await renderProfile() : showPage('login'); break;
      case 'notifications': State.user ? await renderNotifications() : showPage('login'); break;
      case 'announcements': await renderAnnouncements(); break;
      case 'faq': renderFAQ(); break;
      case 'admin': State.user?.role === 'admin' ? await renderAdmin() : showPage('login'); break;
      case 'admin-analytics': State.user?.role === 'admin' ? await renderAnalytics() : showPage('login'); break;
      case 'admin-announce': State.user?.role === 'admin' ? await renderAdminAnnounce() : showPage('login'); break;
      default: await renderHome();
    }
  } catch (e) {
    app.innerHTML = `<div class="container mt24 text-c"><p style="color:var(--neon3)">Error loading page: ${e.message}</p><button class="btn btn-g mt12" onclick="showPage('home')">← Home</button></div>`;
  }
}

// ═══════════════════════════════════════════════════════════════
// HOME
// ═══════════════════════════════════════════════════════════════
async function renderHome() {
  const stats = await api('GET', '/api/stats').catch(() => ({ total: 0, open: 0, in_progress: 0, resolved: 0 }));
  const anns = await api('GET', '/api/announcements').catch(() => []);

  document.getElementById('app').innerHTML = `
  <div class="hero">
    <div class="hero-badge">🔴 Live System · CodeFiesta 6.0</div>
    <img src="${typeof LOGO_SRC !== 'undefined' ? LOGO_SRC : ''}" class="hero-logo" alt="ResolveNow">
    <h1>
      <div class="h1-l1">Digital Grievance</div>
      <div class="h1-l2">ResolveNow.</div>
    </h1>
    <p>Structured, transparent, and fast complaint management. Submit your issue, track real-time, get resolved.</p>
    <div class="flex-g" style="justify-content:center;margin-bottom:8px">
      ${State.user ? `<button class="btn btn-p" onclick="showPage('submit')">⚡ Submit Complaint</button>
      <button class="btn btn-g" onclick="showPage('my-tickets')">📋 My Tickets</button>` :
      `<button class="btn btn-p" onclick="showPage('register')">🚀 Get Started</button>
      <button class="btn btn-g" onclick="showPage('login')">Login</button>`}
      <button class="btn btn-g" onclick="showPage('faq')">❓ FAQ</button>
    </div>
  </div>
  <div class="container">
    <div class="stats-row">
      <div class="gc stat-c"><div class="stat-v sv-c" id="s-total">0</div><div class="stat-l">Total Tickets</div></div>
      <div class="gc stat-c"><div class="stat-v sv-p" id="s-open">0</div><div class="stat-l">Open</div></div>
      <div class="gc stat-c"><div class="stat-v sv-r" id="s-prog">0</div><div class="stat-l">In Progress</div></div>
      <div class="gc stat-c"><div class="stat-v sv-g" id="s-res">0</div><div class="stat-l">Resolved</div></div>
    </div>

    <div class="g3 mb24">
      <div class="gc"><div style="font-size:1.5rem;margin-bottom:8px">🎯</div><div style="font-weight:700;margin-bottom:4px">Smart Routing</div><div class="text-sm text-m">Auto-routes to the right department.</div></div>
      <div class="gc"><div style="font-size:1.5rem;margin-bottom:8px">⏱️</div><div style="font-weight:700;margin-bottom:4px">SLA Tracking</div><div class="text-sm text-m">Real-time deadline monitoring.</div></div>
      <div class="gc"><div style="font-size:1.5rem;margin-bottom:8px">🤖</div><div style="font-weight:700;margin-bottom:4px">AI Assistant</div><div class="text-sm text-m">24/7 chatbot support.</div></div>
    </div>

    <div class="st">Latest Announcements</div>
    ${anns.slice(0,3).map(a => `
      <div class="ann-card mb12">
        <div class="ann-icon">${{info:'ℹ️',alert:'⚠️',success:'✅',event:'📅'}[a.type]||'📢'}</div>
        <div class="ann-body"><h4>${a.title}</h4><p>${a.body}</p>
          <div class="ann-meta">${a.dept !== 'All' ? a.dept + ' · ' : ''}${fmtRelative(a.created_at)}</div>
        </div>
      </div>`).join('') || '<p class="text-m text-sm">No announcements yet.</p>'}
    <button class="btn btn-g btn-sm mt12" onclick="showPage('announcements')">View All →</button>
  </div>`;

  setTimeout(() => {
    animNum('s-total', stats.total);
    animNum('s-open', stats.open);
    animNum('s-prog', stats.in_progress);
    animNum('s-res', stats.resolved);
  }, 100);
}

// ═══════════════════════════════════════════════════════════════
// AUTH
// ═══════════════════════════════════════════════════════════════
function renderLogin() {
  document.getElementById('app').innerHTML = `
  <div class="auth-wrap">
    <div class="auth-card">
      <div class="gc nh" style="padding:40px">
        <img src="${typeof LOGO_SRC !== 'undefined' ? LOGO_SRC : ''}" class="auth-logo" alt="ResolveNow">
        <div class="auth-title">Welcome Back</div>
        <div class="auth-sub">Sign in to your ResolveNow account</div>
        <div class="alert al-e" id="login-err"></div>
        <div style="display:flex;flex-direction:column;gap:14px">
          <div class="fg"><label>Email</label><input id="l-email" type="email" placeholder="you@email.com" onkeydown="if(event.key==='Enter')doLogin()"></div>
          <div class="fg"><label>Password</label><input id="l-pass" type="password" placeholder="••••••••" onkeydown="if(event.key==='Enter')doLogin()"></div>
          <div style="text-align:right"><a href="#" onclick="showPage('forgot')" style="color:var(--neon);font-size:.8rem">Forgot password?</a></div>
          <button class="btn btn-p" id="login-btn" onclick="doLogin()">Login →</button>
        </div>
        <div class="auth-divider"><span>or</span></div>
        <button class="btn btn-google" style="width:100%;justify-content:center;gap:10px" onclick="toast('Google OAuth requires backend OAuth2 setup. Use email/password for now.','error')">
          <svg width="18" height="18" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
          Continue with Google
        </button>
        <p class="text-c text-sm text-m mt16">Don't have an account? <a href="#" onclick="showPage('register')" style="color:var(--neon)">Sign up</a></p>
      </div>
    </div>
  </div>`;
}

async function doLogin() {
  const email = document.getElementById('l-email').value.trim();
  const pass = document.getElementById('l-pass').value;
  if (!email || !pass) { showAlert('login-err', '⚠ Fill all fields'); return; }
  const btn = document.getElementById('login-btn');
  btn.disabled = true; btn.innerHTML = '<div class="spinner"></div>';
  try {
    const data = await api('POST', '/api/auth/login', { email, password: pass });
    State.token = data.token;
    State.user = data.user;
    saveState();
    await loadNotifications();
    toast('Welcome back, ' + data.user.name + '!');
    showPage(data.user.role === 'admin' ? 'admin' : 'home');
  } catch (e) {
    showAlert('login-err', '⚠ ' + e.message);
    btn.disabled = false; btn.innerHTML = 'Login →';
  }
}

function renderRegister() {
  document.getElementById('app').innerHTML = `
  <div class="auth-wrap">
    <div class="auth-card" style="max-width:500px">
      <div class="gc nh" style="padding:36px">
        <img src="${typeof LOGO_SRC !== 'undefined' ? LOGO_SRC : ''}" class="auth-logo" alt="ResolveNow">
        <div class="auth-title">Create Account</div>
        <div class="auth-sub">Join ResolveNow today</div>
        <div class="alert al-e" id="reg-err"></div>
        <div class="alert al-s" id="reg-ok"></div>
        <div class="fg2">
          <div class="fg"><label>Full Name *</label><input id="r-name" placeholder="John Doe"></div>
          <div class="fg"><label>Email *</label><input id="r-email" type="email" placeholder="you@email.com"></div>
          <div class="fg"><label>Password *</label><input id="r-pass" type="password" placeholder="Min 6 characters"></div>
          <div class="fg"><label>Phone</label><input id="r-phone" placeholder="+91 XXXXX XXXXX"></div>
          <div class="fg"><label>Roll / ID No</label><input id="r-roll" placeholder="Optional"></div>
          <div class="fg"><label>Department</label>
            <select id="r-dept"><option value="">Select...</option>
              <option>Academic Affairs</option><option>Administration</option><option>Finance / Fees</option>
              <option>Library</option><option>Hostel</option><option>IT / Systems</option><option>Other</option>
            </select>
          </div>
        </div>
        <button class="btn btn-p mt16" id="reg-btn" style="width:100%;justify-content:center" onclick="doRegister()">Create Account →</button>
        <div class="auth-divider"><span>or</span></div>
        <button class="btn btn-google" style="width:100%;justify-content:center;gap:10px" onclick="toast('Google OAuth requires backend setup. Use email/password.','error')">
          <svg width="18" height="18" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
          Continue with Google
        </button>
        <p class="text-c text-sm text-m mt12">Already have an account? <a href="#" onclick="showPage('login')" style="color:var(--neon)">Login</a></p>
      </div>
    </div>
  </div>`;
}

let pendingVerifyEmail = '';
async function doRegister() {
  const name = document.getElementById('r-name').value.trim();
  const email = document.getElementById('r-email').value.trim();
  const pass = document.getElementById('r-pass').value;
  const phone = document.getElementById('r-phone').value.trim();
  const roll = document.getElementById('r-roll').value.trim();
  const dept = document.getElementById('r-dept').value;
  if (!name || !email || !pass) { showAlert('reg-err', '⚠ Name, email and password are required'); return; }
  if (pass.length < 6) { showAlert('reg-err', '⚠ Password must be at least 6 characters'); return; }
  const btn = document.getElementById('reg-btn');
  btn.disabled = true; btn.innerHTML = '<div class="spinner"></div>';
  try {
    await api('POST', '/api/auth/register', { name, email, password: pass, phone, roll_no: roll, department: dept });
    pendingVerifyEmail = email;
    toast('Account created! Check your email for OTP.');
    showPage('verify');
  } catch (e) {
    showAlert('reg-err', '⚠ ' + e.message);
    btn.disabled = false; btn.innerHTML = 'Create Account →';
  }
}

function renderVerify() {
  document.getElementById('app').innerHTML = `
  <div class="auth-wrap">
    <div class="auth-card">
      <div class="gc nh" style="padding:40px">
        <img src="${typeof LOGO_SRC !== 'undefined' ? LOGO_SRC : ''}" class="auth-logo" alt="ResolveNow">
        <div class="auth-title">Verify Email</div>
        <div class="auth-sub">Enter the 6-digit OTP sent to <strong style="color:var(--neon)">${pendingVerifyEmail || 'your email'}</strong></div>
        <div class="alert al-e" id="otp-err"></div>
        <div class="otp-wrap">
          ${[0,1,2,3,4,5].map(i => `<input class="otp-input" id="otp${i}" maxlength="1" type="text" inputmode="numeric" oninput="otpNext(this,${i})" onkeydown="otpKey(event,${i})">`).join('')}
        </div>
        <button class="btn btn-p mt16" style="width:100%;justify-content:center" id="otp-btn" onclick="doVerify()">Verify OTP →</button>
        <p class="text-c text-sm text-m mt12">Didn't receive? <a href="#" onclick="resendOTP()" style="color:var(--neon)">Resend OTP</a></p>
        <p class="text-c text-sm text-m mt8"><a href="#" onclick="showPage('login')" style="color:var(--muted)">← Back to login</a></p>
      </div>
    </div>
  </div>`;
  setTimeout(() => document.getElementById('otp0')?.focus(), 100);
}

function otpNext(el, i) {
  el.value = el.value.replace(/\D/g,'');
  if (el.value && i < 5) document.getElementById(`otp${i+1}`)?.focus();
}
function otpKey(e, i) {
  if (e.key === 'Backspace' && !e.target.value && i > 0) document.getElementById(`otp${i-1}`)?.focus();
}

async function doVerify() {
  const otp = [0,1,2,3,4,5].map(i => document.getElementById(`otp${i}`)?.value || '').join('');
  if (otp.length < 6) { showAlert('otp-err', '⚠ Enter all 6 digits'); return; }
  const btn = document.getElementById('otp-btn');
  btn.disabled = true; btn.innerHTML = '<div class="spinner"></div>';
  try {
    const data = await api('POST', '/api/auth/verify-otp', { email: pendingVerifyEmail, otp });
    State.token = data.token; State.user = data.user; saveState();
    toast('Email verified! Welcome to ResolveNow 🎉');
    showPage('home');
  } catch (e) {
    showAlert('otp-err', '⚠ ' + e.message);
    btn.disabled = false; btn.innerHTML = 'Verify OTP →';
  }
}

async function resendOTP() {
  try {
    await api('POST', '/api/auth/resend-otp', { email: pendingVerifyEmail });
    toast('OTP resent to ' + pendingVerifyEmail);
  } catch (e) { toast(e.message, 'error'); }
}

function renderForgot() {
  document.getElementById('app').innerHTML = `
  <div class="auth-wrap">
    <div class="auth-card">
      <div class="gc nh" style="padding:40px">
        <img src="${typeof LOGO_SRC !== 'undefined' ? LOGO_SRC : ''}" class="auth-logo" alt="ResolveNow">
        <div class="auth-title">Forgot Password</div>
        <div class="auth-sub">Enter your email to receive a reset OTP</div>
        <div class="alert al-s" id="fp-ok"></div>
        <div class="alert al-e" id="fp-err"></div>
        <div class="fg mb16"><label>Email</label><input id="fp-email" type="email" placeholder="you@email.com" onkeydown="if(event.key==='Enter')doForgot()"></div>
        <button class="btn btn-p" style="width:100%;justify-content:center" id="fp-btn" onclick="doForgot()">Send Reset OTP →</button>
        <p class="text-c text-sm text-m mt12"><a href="#" onclick="showPage('login')" style="color:var(--muted)">← Back to login</a></p>
      </div>
    </div>
  </div>`;
}

async function doForgot() {
  const email = document.getElementById('fp-email').value.trim();
  if (!email) { showAlert('fp-err', '⚠ Enter your email'); return; }
  const btn = document.getElementById('fp-btn');
  btn.disabled = true; btn.innerHTML = '<div class="spinner"></div>';
  try {
    await api('POST', '/api/auth/forgot-password', { email });
    pendingVerifyEmail = email;
    showAlert('fp-ok', '✓ OTP sent to your email');
    setTimeout(() => showPage('reset'), 1500);
  } catch (e) {
    showAlert('fp-err', '⚠ ' + e.message);
    btn.disabled = false; btn.innerHTML = 'Send Reset OTP →';
  }
}

function renderReset() {
  document.getElementById('app').innerHTML = `
  <div class="auth-wrap">
    <div class="auth-card">
      <div class="gc nh" style="padding:40px">
        <img src="${typeof LOGO_SRC !== 'undefined' ? LOGO_SRC : ''}" class="auth-logo" alt="ResolveNow">
        <div class="auth-title">Reset Password</div>
        <div class="auth-sub">Enter OTP and new password</div>
        <div class="alert al-e" id="rp-err"></div>
        <div class="otp-wrap">
          ${[0,1,2,3,4,5].map(i => `<input class="otp-input" id="rp-otp${i}" maxlength="1" type="text" inputmode="numeric" oninput="otpNext2(this,${i})" onkeydown="otpKey2(event,${i})">`).join('')}
        </div>
        <div class="fg mt16 mb16"><label>New Password</label><input id="rp-pass" type="password" placeholder="Min 6 characters"></div>
        <button class="btn btn-p" style="width:100%;justify-content:center" id="rp-btn" onclick="doReset()">Reset Password →</button>
      </div>
    </div>
  </div>`;
  setTimeout(() => document.getElementById('rp-otp0')?.focus(), 100);
}

function otpNext2(el, i) { el.value = el.value.replace(/\D/g,''); if (el.value && i < 5) document.getElementById(`rp-otp${i+1}`)?.focus(); }
function otpKey2(e, i) { if (e.key === 'Backspace' && !e.target.value && i > 0) document.getElementById(`rp-otp${i-1}`)?.focus(); }

async function doReset() {
  const otp = [0,1,2,3,4,5].map(i => document.getElementById(`rp-otp${i}`)?.value || '').join('');
  const pass = document.getElementById('rp-pass').value;
  if (otp.length < 6 || !pass) { showAlert('rp-err', '⚠ Fill all fields'); return; }
  const btn = document.getElementById('rp-btn');
  btn.disabled = true; btn.innerHTML = '<div class="spinner"></div>';
  try {
    await api('POST', '/api/auth/reset-password', { email: pendingVerifyEmail, otp, new_password: pass });
    toast('Password reset successful!');
    showPage('login');
  } catch (e) {
    showAlert('rp-err', '⚠ ' + e.message);
    btn.disabled = false; btn.innerHTML = 'Reset Password →';
  }
}

function logout() {
  State.token = null; State.user = null; State.notifications = [];
  localStorage.removeItem('rn_token'); localStorage.removeItem('rn_user');
  toast('Logged out successfully');
  showPage('home');
}

// ═══════════════════════════════════════════════════════════════
// SUBMIT COMPLAINT
// ═══════════════════════════════════════════════════════════════
async function renderSubmit() {
  document.getElementById('app').innerHTML = `
  <div class="container">
    <div style="max-width:700px;margin:0 auto">
      <div class="st">⚡ Submit New Complaint</div>
      <div class="alert al-s" id="sub-ok"></div>
      <div class="alert al-e" id="sub-err"></div>
      <div id="sub-tid" style="display:none;margin-bottom:16px">
        <div class="gc nh" style="border-color:rgba(0,245,255,.3);background:rgba(0,245,255,.05);padding:16px 22px">
          <div class="text-xs text-m mb8">YOUR TICKET ID</div>
          <div id="sub-tid-val" style="font-family:'Orbitron',monospace;font-size:1.4rem;font-weight:800;color:var(--neon);text-shadow:0 0 20px rgba(0,245,255,.5)"></div>
          <div class="text-xs text-m mt8">Saved to your account & sent to your email.</div>
        </div>
      </div>
      <div class="gc nh">
        <div class="fg2">
          <div class="fg"><label>Department *</label>
            <select id="sub-dept"><option value="">Select Department</option>
              <option>Academic Affairs</option><option>Administration</option><option>Finance / Fees</option>
              <option>Library</option><option>Hostel</option><option>IT / Systems</option>
              <option>Transport</option><option>Examination Cell</option><option>Sports & Wellness</option><option>Other</option>
            </select>
          </div>
          <div class="fg"><label>Category *</label>
            <select id="sub-cat"><option value="">Select Category</option>
              <option>Infrastructure Issue</option><option>Service Complaint</option><option>Misconduct</option>
              <option>Financial Dispute</option><option>Academic Issue</option><option>Technical Problem</option>
              <option>Delay / No Response</option><option>General Feedback</option>
            </select>
          </div>
          <div class="fg"><label>Priority *</label>
            <select id="sub-prio">
              <option value="Low">🟢 Low</option><option value="Medium" selected>🟡 Medium</option>
              <option value="High">🔴 High</option><option value="Critical">🚨 Critical</option>
            </select>
          </div>
          <div class="fg"><label>Preferred Resolution Date</label><input type="date" id="sub-dead"></div>
          <div class="fg fgf"><label>Subject *</label><input id="sub-sub" placeholder="Brief one-line subject"></div>
          <div class="fg fgf"><label>Description *</label><textarea id="sub-desc" placeholder="Provide full details — dates, people involved, what happened..." style="min-height:110px"></textarea></div>
          <div class="fg"><label>Attachment (optional)</label><input type="file" id="sub-file" accept="image/*,.pdf,.doc,.docx,.txt"></div>
          <div class="fg" style="justify-content:center">
            <label style="display:flex;align-items:center;gap:10px;cursor:pointer;color:var(--muted);text-transform:none;letter-spacing:0;font-size:.85rem;font-weight:600">
              <input type="checkbox" id="sub-anon" style="width:auto;padding:0;margin:0;accent-color:var(--neon)">
              🔒 Submit anonymously (hides your name publicly)
            </label>
          </div>
        </div>
        <div class="mt20 flex-g">
          <button class="btn btn-p" id="sub-btn" onclick="doSubmit()">⚡ Submit Complaint</button>
          <button class="btn btn-g" onclick="showPage('my-tickets')">📋 My Tickets</button>
        </div>
      </div>
    </div>
  </div>`;
}

async function doSubmit() {
  const dept = document.getElementById('sub-dept').value;
  const cat = document.getElementById('sub-cat').value;
  const prio = document.getElementById('sub-prio').value;
  const sub = document.getElementById('sub-sub').value.trim();
  const desc = document.getElementById('sub-desc').value.trim();
  const anon = document.getElementById('sub-anon').checked;
  const deadline = document.getElementById('sub-dead').value;
  const fileEl = document.getElementById('sub-file');
  const fileName = fileEl.files.length ? fileEl.files[0].name : '';

  if (!dept || !cat || !sub || !desc) { showAlert('sub-err', '⚠ Fill all required fields'); return; }
  const btn = document.getElementById('sub-btn');
  btn.disabled = true; btn.innerHTML = '<div class="spinner"></div> Submitting...';
  try {
    const data = await api('POST', '/api/tickets', { dept, category: cat, priority: prio, subject: sub, description: desc, anonymous: anon, deadline, file_name: fileName });
    document.getElementById('sub-tid').style.display = 'block';
    document.getElementById('sub-tid-val').textContent = data.ticket_id;
    showAlert('sub-ok', `✓ Submitted! Ticket: ${data.ticket_id}. Email sent to ${State.user.email}`);
    btn.disabled = false; btn.innerHTML = '⚡ Submit Another';
    // Reset form
    ['sub-dept','sub-cat'].forEach(id => { const e = document.getElementById(id); if(e) e.value = ''; });
    ['sub-sub','sub-desc'].forEach(id => { const e = document.getElementById(id); if(e) e.value = ''; });
  } catch (e) {
    showAlert('sub-err', '⚠ ' + e.message);
    btn.disabled = false; btn.innerHTML = '⚡ Submit Complaint';
  }
}

// ═══════════════════════════════════════════════════════════════
// MY TICKETS
// ═══════════════════════════════════════════════════════════════
async function renderMyTickets() {
  const tickets = await api('GET', '/api/tickets').catch(() => []);
  const open = tickets.filter(t => t.status === 'Open').length;
  const prog = tickets.filter(t => t.status === 'In Progress').length;
  const res = tickets.filter(t => t.status === 'Resolved').length;

  document.getElementById('app').innerHTML = `
  <div class="container">
    <div class="flex-b mb20">
      <div class="st" style="margin:0">📋 My Tickets</div>
      <button class="btn btn-p btn-sm" onclick="showPage('submit')">⚡ New Complaint</button>
    </div>
    <div class="stats-row mb20">
      <div class="gc stat-c"><div class="stat-v sv-c">${tickets.length}</div><div class="stat-l">Total</div></div>
      <div class="gc stat-c"><div class="stat-v sv-p">${open}</div><div class="stat-l">Open</div></div>
      <div class="gc stat-c"><div class="stat-v sv-r">${prog}</div><div class="stat-l">In Progress</div></div>
      <div class="gc stat-c"><div class="stat-v sv-g">${res}</div><div class="stat-l">Resolved</div></div>
    </div>
    ${tickets.length === 0 ? `
      <div class="gc nh text-c" style="padding:60px 20px">
        <div style="font-size:3rem;margin-bottom:12px">📭</div>
        <div style="font-weight:700;margin-bottom:8px">No complaints yet</div>
        <p class="text-m text-sm mb16">Submit your first complaint and track it here.</p>
        <button class="btn btn-p" onclick="showPage('submit')">⚡ Submit Complaint</button>
      </div>` :
      tickets.map(t => {
        const sla = getSLA(t);
        const hasNewResp = t.responses?.some(r => r.author_type === 'admin');
        return `
        <div class="gc tk-card mb12" onclick="openTicketModal('${t.id}')" style="cursor:pointer">
          <div class="tk-left">
            <div>
              <div class="tk-id">${t.id}</div>
              ${hasNewResp ? '<span class="pill pill-n" style="font-size:.6rem">New Response</span>' : ''}
            </div>
            <div class="tk-info">
              <h4>${t.subject}</h4>
              <p>${t.dept} · ${t.category} · ${fmtRelative(t.created_at)}</p>
            </div>
          </div>
          <div class="flex-g">
            <span class="badge b-cat">${t.category.split(' ').slice(0,2).join(' ')}</span>
            ${statusBadge(t.status)}
            ${t.priority === 'Critical' ? '<span class="badge b-crit">🚨</span>' : ''}
          </div>
          <div style="text-align:right;min-width:80px">
            <div style="font-size:.7rem;color:${sla.breached?'var(--neon3)':'var(--muted)'}">${sla.breached ? '🚨 SLA Breached' : '⏱ ' + sla.remaining + 'h left'}</div>
            <div class="sla-bar mt8"><div class="sla-fill" style="width:${sla.pct}%;background:${sla.breached?'var(--neon3)':sla.pct>75?'var(--warn)':'var(--success)'}"></div></div>
          </div>
        </div>`; }).join('')
    }
  </div>
  <div class="modal-ov" id="tk-modal"><div class="modal-box" id="tk-modal-body"></div></div>`;
}

async function openTicketModal(id) {
  const t = await api('GET', `/api/tickets/${id}`).catch(() => null);
  if (!t) return;
  const sla = getSLA(t);
  const stage = { 'Open': 1, 'In Progress': 2, 'Resolved': 3 }[t.status] || 1;
  const stages = [
    { label: 'Submitted', desc: fmtDate(t.created_at) },
    { label: 'Under Review', desc: stage >= 2 ? 'Being worked on' : 'Pending' },
    { label: 'Resolved', desc: stage >= 3 ? 'Issue resolved ✓' : 'Pending' }
  ];

  const respHTML = t.responses?.length ? t.responses.map(r => `
    <div class="resp-msg ${r.author_type}">
      <div class="resp-hdr"><span>${r.author_type === 'admin' ? '🛡 ' + r.author : '👤 ' + r.author}</span><span>${fmtDate(r.created_at)}</span></div>
      <div>${r.message}</div>
    </div>`).join('') : '<p class="text-m text-sm">No responses yet.</p>';

  const canFeedback = t.status === 'Resolved' && !t.feedback;

  document.getElementById('tk-modal-body').innerHTML = `
    <button class="modal-close" onclick="document.getElementById('tk-modal').classList.remove('open')">✕</button>
    <h3>${t.id} · ${t.subject}</h3>
    <div class="flex-b mb16">
      <div>${statusBadge(t.status)}</div>
      <div style="text-align:right">
        <div style="font-size:.7rem;color:${sla.breached?'var(--neon3)':'var(--muted)'}">${sla.breached ? '🚨 SLA Breached' : '⏱ ' + sla.remaining + 'h left'}</div>
        <div class="sla-bar mt8" style="width:100px"><div class="sla-fill" style="width:${sla.pct}%;background:${sla.breached?'var(--neon3)':sla.pct>75?'var(--warn)':'var(--success)'}"></div></div>
      </div>
    </div>
    <div class="g2 mb16">
      ${[['Department',t.dept],['Category',t.category],['Priority',`<span style="color:${priorityColor(t.priority)};font-weight:700">${t.priority}</span>`],['Submitted',fmtDate(t.created_at)]].map(([l,v])=>`<div><div style="font-size:.67rem;color:var(--muted);margin-bottom:3px;text-transform:uppercase;letter-spacing:1px">${l}</div><div>${v}</div></div>`).join('')}
    </div>
    <div class="gc nh" style="padding:12px 16px;margin-bottom:16px;background:rgba(0,0,0,.25)">
      <div style="font-size:.67rem;color:var(--muted);margin-bottom:6px">DESCRIPTION</div>
      <div style="font-size:.87rem;line-height:1.6">${t.description}</div>
    </div>
    ${t.file_name ? `<div class="mb12"><span class="pill pill-n">📎 ${t.file_name}</span></div>` : ''}
    <div class="timeline">
      ${stages.map((s,i) => `<div class="tl-item ${i+1>stage?'dim':''}"><h5>${s.label}</h5><p>${s.desc}</p></div>`).join('')}
    </div>
    <div class="divider"></div>
    <div style="font-size:.7rem;color:var(--neon);font-weight:700;text-transform:uppercase;letter-spacing:2px;margin-bottom:8px">Conversation</div>
    <div class="resp-history">${respHTML}</div>
    <div class="fg mt12"><label>Add Comment</label>
      <textarea id="user-reply-inp" placeholder="Add info or reply to admin..." style="min-height:70px;margin-bottom:8px"></textarea>
      <button class="btn btn-g btn-sm" onclick="addUserReply('${t.id}')">Send Comment</button>
    </div>
    ${canFeedback ? `
    <div class="divider"></div>
    <div class="st pink">Rate Your Experience</div>
    <div class="emoji-rate" id="fb-emojis">
      ${['😡','😞','😐','😊','🤩'].map((e,i) => `<button class="emoji-btn" data-v="${i+1}" onclick="selectEmoji(this)">${e}</button>`).join('')}
    </div>
    <div class="fg mt12"><label>Additional Feedback</label>
      <textarea id="fb-text" placeholder="Tell us about your experience..." style="min-height:70px;margin-bottom:8px"></textarea>
      <button class="btn btn-s btn-sm" onclick="submitFeedback('${t.id}')">Submit Feedback</button>
    </div>` : t.feedback ? `
    <div class="divider"></div>
    <div style="background:rgba(0,255,179,.07);border:1px solid rgba(0,255,179,.2);border-radius:10px;padding:12px 16px">
      <div style="font-size:.7rem;color:var(--muted);margin-bottom:4px">YOUR FEEDBACK</div>
      <div>${'⭐'.repeat(t.feedback.rating)} · ${t.feedback.comment || 'No comment'}</div>
    </div>` : ''}`;
  document.getElementById('tk-modal').classList.add('open');
  document.getElementById('tk-modal').onclick = function(e) { if(e.target===this) this.classList.remove('open'); };
}

let selectedRating = 0;
function selectEmoji(el) {
  document.querySelectorAll('.emoji-btn').forEach(e => e.classList.remove('active'));
  el.classList.add('active');
  selectedRating = parseInt(el.dataset.v);
}

async function submitFeedback(tid) {
  if (!selectedRating) { toast('Please select a rating', 'error'); return; }
  const comment = document.getElementById('fb-text').value.trim();
  try {
    await api('POST', '/api/feedback', { ticket_id: tid, rating: selectedRating, comment });
    toast('Thank you for your feedback! 😊');
    document.getElementById('tk-modal').classList.remove('open');
  } catch (e) { toast(e.message, 'error'); }
}

async function addUserReply(id) {
  const msg = document.getElementById('user-reply-inp')?.value.trim();
  if (!msg) return;
  try {
    await api('POST', `/api/tickets/${id}/respond`, { message: msg });
    toast('Comment added!');
    openTicketModal(id);
  } catch (e) { toast(e.message, 'error'); }
}

// ═══════════════════════════════════════════════════════════════
// PROFILE
// ═══════════════════════════════════════════════════════════════
async function renderProfile() {
  const u = State.user;
  const tickets = await api('GET', '/api/tickets').catch(() => []);
  const colors = ['#00f5ff','#7b2fff','#ff2d78','#00ffb3','#ffb800','#a78bfa','#f472b6','#34d399'];

  document.getElementById('app').innerHTML = `
  <div class="container">
    <div class="st">👤 My Profile</div>
    <div class="g2">
      <div>
        <div class="gc nh mb16">
          <div class="flex-g mb20">
            ${avatarBig(u.name, u.avatar_color)}
            <div>
              <div style="font-size:1.1rem;font-weight:700">${u.name}</div>
              <div class="text-m text-sm">${u.email}</div>
              <div class="pill pill-n mt8">${u.role === 'admin' ? '⚡ Admin' : '👤 User'}</div>
            </div>
          </div>
          <div class="st pur" style="font-size:.8rem">Avatar Color</div>
          <div class="flex-g mb16">
            ${colors.map(c => `<div onclick="pickColor('${c}')" style="width:28px;height:28px;border-radius:50%;background:${c};cursor:pointer;border:2px solid ${c===u.avatar_color?'#fff':'transparent'};transition:all .2s" id="col-${c.replace('#','')}" title="${c}"></div>`).join('')}
          </div>
          <div class="fg2">
            <div class="fg"><label>Full Name</label><input id="p-name" value="${u.name}"></div>
            <div class="fg"><label>Phone</label><input id="p-phone" value="${u.phone||''}"></div>
            <div class="fg"><label>Roll / ID</label><input id="p-roll" value="${u.roll_no||''}"></div>
            <div class="fg"><label>Department</label>
              <select id="p-dept">
                <option value="">Select...</option>
                ${['Academic Affairs','Administration','Finance / Fees','Library','Hostel','IT / Systems','Other'].map(d=>`<option ${u.department===d?'selected':''}>${d}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="flex-g mt16">
            <button class="btn btn-p btn-sm" onclick="saveProfile()">💾 Save Changes</button>
            <button class="btn btn-g btn-sm" onclick="showPage('forgot')">🔐 Change Password</button>
          </div>
          <div class="alert al-s mt12" id="prof-ok"></div>
          <div class="alert al-e mt12" id="prof-err"></div>
        </div>
      </div>
      <div>
        <div class="gc nh mb16">
          <div class="st" style="font-size:.8rem">Account Info</div>
          ${[['Email',u.email],['Role',u.role==='admin'?'⚡ Administrator':'👤 User'],['Member since',fmtDate(u.created_at)],['Last login',fmtDate(u.last_login)]].map(([l,v])=>`
            <div style="display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--glass-b)">
              <span class="text-m text-sm">${l}</span>
              <span style="font-size:.85rem">${v}</span>
            </div>`).join('')}
        </div>
        <div class="gc nh">
          <div class="st" style="font-size:.8rem">Complaint Summary</div>
          ${[['Total',tickets.length,'sv-c'],['Open',tickets.filter(t=>t.status==='Open').length,'sv-p'],['In Progress',tickets.filter(t=>t.status==='In Progress').length,'sv-r'],['Resolved',tickets.filter(t=>t.status==='Resolved').length,'sv-g']].map(([l,v,cl])=>`
            <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--glass-b)">
              <span class="text-m text-sm">${l}</span>
              <span class="stat-v ${cl}" style="font-size:1.2rem">${v}</span>
            </div>`).join('')}
          <button class="btn btn-g btn-sm mt12" onclick="showPage('my-tickets')">View All Tickets →</button>
        </div>
      </div>
    </div>
  </div>`;

  window._pickedColor = u.avatar_color;
}

function pickColor(c) {
  window._pickedColor = c;
  document.querySelectorAll('[id^="col-"]').forEach(el => el.style.border = '2px solid transparent');
  const el = document.getElementById('col-' + c.replace('#',''));
  if (el) el.style.border = '2px solid #fff';
}

async function saveProfile() {
  const name = document.getElementById('p-name').value.trim();
  const phone = document.getElementById('p-phone').value.trim();
  const roll_no = document.getElementById('p-roll').value.trim();
  const department = document.getElementById('p-dept').value;
  const avatar_color = window._pickedColor || State.user.avatar_color;
  try {
    const updated = await api('PUT', '/api/auth/profile', { name, phone, roll_no, department, avatar_color });
    State.user = { ...State.user, ...updated };
    saveState();
    renderNav();
    showAlert('prof-ok', '✓ Profile updated successfully');
  } catch (e) { showAlert('prof-err', '⚠ ' + e.message); }
}

// ═══════════════════════════════════════════════════════════════
// NOTIFICATIONS
// ═══════════════════════════════════════════════════════════════
async function loadNotifications() {
  if (!State.token) return;
  try {
    State.notifications = await api('GET', '/api/notifications');
    renderNav();
  } catch (e) {}
}

async function renderNotifications() {
  await loadNotifications();
  const notifs = State.notifications;
  document.getElementById('app').innerHTML = `
  <div class="container">
    <div style="max-width:720px;margin:0 auto">
      <div class="flex-b mb20">
        <div class="st" style="margin:0">🔔 Notifications</div>
        <button class="btn btn-g btn-sm" onclick="markAllRead()">✓ Mark all read</button>
      </div>
      ${notifs.length === 0 ? '<div class="gc nh text-c" style="padding:40px"><div style="font-size:2rem;margin-bottom:8px">🔕</div><p class="text-m">No notifications yet.</p></div>' :
        notifs.map((n,i) => `
          <div class="notif-item ${!n.read?'unread':''}" onclick="readNotif(${i})">
            <div class="notif-dot ${n.read?'read':''}"></div>
            <div style="flex:1">
              <div style="font-size:.87rem;font-weight:700;margin-bottom:3px">${n.title}</div>
              <div class="text-sm text-m">${n.body}</div>
              <div style="font-size:.68rem;color:var(--neon);margin-top:4px;font-weight:600">${fmtRelative(n.created_at)}</div>
            </div>
          </div>`).join('')}
    </div>
  </div>`;
}

async function readNotif(i) {
  if (!State.notifications[i].read) {
    State.notifications[i].read = true;
    await api('PUT', '/api/notifications/read-all').catch(() => {});
    renderNav();
  }
}

async function markAllRead() {
  await api('PUT', '/api/notifications/read-all').catch(() => {});
  await loadNotifications();
  renderNotifications();
}

// ═══════════════════════════════════════════════════════════════
// ANNOUNCEMENTS
// ═══════════════════════════════════════════════════════════════
async function renderAnnouncements() {
  const anns = await api('GET', '/api/announcements').catch(() => []);
  const icons = { info:'ℹ️', alert:'⚠️', success:'✅', event:'📅' };
  document.getElementById('app').innerHTML = `
  <div class="container">
    <div style="max-width:780px;margin:0 auto">
      <div class="st">📢 Announcements</div>
      ${anns.length === 0 ? '<div class="gc nh text-c" style="padding:40px"><p class="text-m">No announcements yet.</p></div>' :
        anns.map(a => `
          <div class="ann-card">
            <div class="ann-icon">${icons[a.type]||'📢'}</div>
            <div class="ann-body">
              <h4>${a.title}</h4>
              <p>${a.body}</p>
              <div class="ann-meta">${a.dept!=='All'?'📌 '+a.dept+' · ':''} ${a.admin_name||'Admin'} · ${fmtRelative(a.created_at)}</div>
            </div>
          </div>`).join('')}
    </div>
  </div>`;
}

// ═══════════════════════════════════════════════════════════════
// FAQ
// ═══════════════════════════════════════════════════════════════
const FAQS = [
  {q:'How do I submit a complaint?', a:'Click "Submit" in the navigation, sign in, then fill in your department, category, subject, and description. You\'ll receive a Ticket ID via email.'},
  {q:'How do I track my complaint?', a:'Go to "My Tickets" after logging in. You can see real-time status, admin responses, SLA timeline, and conversation for each ticket.'},
  {q:'What is SLA?', a:'SLA (Service Level Agreement) defines resolution timeframes: Critical=4h, High=24h, Medium=48h, Low=120h. Overdue tickets show a breach alert.'},
  {q:'Can I submit anonymously?', a:'Yes! Check "Submit anonymously" when filing a complaint. Your name is hidden from public view, but admin still sees your contact details for resolution.'},
  {q:'How do I reset my password?', a:'Click "Forgot password?" on the login page → Enter your email → Get a 6-digit OTP in your email → Enter OTP → Set your new password.'},
  {q:'How do I give feedback?', a:'After your complaint is marked Resolved, open the ticket in My Tickets → Rate your experience with emojis and optionally add a comment.'},
  {q:'What attachment types are allowed?', a:'You can attach images (JPG, PNG), PDFs, Word documents, and text files as evidence. The filename is stored with your ticket.'},
  {q:'Can I reply to admin responses?', a:'Yes! Open any ticket in My Tickets and use the "Add Comment" box to add information or reply to admin responses.'},
  {q:'What are the complaint categories?', a:'Infrastructure Issue, Service Complaint, Misconduct, Financial Dispute, Academic Issue, Technical Problem, Delay / No Response, and General Feedback.'},
  {q:'How do I change my profile?', a:'Click on your avatar in the top-right and select "Profile". You can update your name, phone, department, and pick an avatar color.'},
];

function renderFAQ() {
  document.getElementById('app').innerHTML = `
  <div class="container">
    <div style="max-width:780px;margin:0 auto">
      <div class="st">❓ Frequently Asked Questions</div>
      <div class="gc nh mb20" style="padding:16px 20px">
        <input id="faq-s" placeholder="Search FAQs..." oninput="filterFAQ()" style="width:100%">
      </div>
      <div id="faq-list"></div>
    </div>
  </div>`;
  renderFAQList();
}

function renderFAQList(filter='') {
  const data = filter ? FAQS.filter(f => f.q.toLowerCase().includes(filter)||f.a.toLowerCase().includes(filter)) : FAQS;
  document.getElementById('faq-list').innerHTML = data.map((f,i) => `
    <div class="faq-item" id="faq-${i}">
      <div class="faq-q" onclick="toggleFAQ(${i})"><span>${f.q}</span><span class="faq-icon">+</span></div>
      <div class="faq-a">${f.a}</div>
    </div>`).join('') || '<p class="text-m text-sm">No results found.</p>';
}

function toggleFAQ(i) {
  const item = document.getElementById('faq-'+i);
  const a = item?.querySelector('.faq-a');
  const open = item?.classList.contains('open');
  document.querySelectorAll('.faq-item').forEach(el => { el.classList.remove('open'); el.querySelector('.faq-a')?.classList.remove('open'); });
  if (!open) { item?.classList.add('open'); a?.classList.add('open'); }
}

function filterFAQ() { renderFAQList(document.getElementById('faq-s').value.toLowerCase()); }

// ═══════════════════════════════════════════════════════════════
// ADMIN DASHBOARD
// ═══════════════════════════════════════════════════════════════
async function renderAdmin() {
  const tickets = await api('GET', '/api/tickets').catch(() => []);
  const stats = await api('GET', '/api/stats').catch(() => {});
  const breached = tickets.filter(t => { const s = getSLA(t); return s.breached; });

  document.getElementById('app').innerHTML = `
  <div class="container">
    <div class="flex-b mb20">
      <div class="st" style="margin:0">⚡ Admin Dashboard</div>
      <div class="flex-g">
        <button class="btn btn-g btn-sm" onclick="showPage('admin-analytics')">📊 Analytics</button>
        <button class="btn btn-w btn-sm" onclick="showPage('admin-announce')">📢 Announce</button>
        <button class="btn btn-d btn-sm" onclick="logout()">Logout</button>
      </div>
    </div>
    <div class="stats-row mb20">
      <div class="gc stat-c"><div class="stat-v sv-c" id="as-t">0</div><div class="stat-l">Total</div></div>
      <div class="gc stat-c"><div class="stat-v sv-p" id="as-o">0</div><div class="stat-l">Open</div></div>
      <div class="gc stat-c"><div class="stat-v sv-r" id="as-p">0</div><div class="stat-l">In Progress</div></div>
      <div class="gc stat-c"><div class="stat-v sv-g" id="as-r">0</div><div class="stat-l">Resolved</div></div>
    </div>
    ${breached.length ? `
    <div class="gc nh mb20" style="border-color:rgba(255,45,120,.3);background:rgba(255,45,120,.05);padding:16px 20px">
      <div style="color:var(--neon3);font-weight:700;margin-bottom:8px">🚨 ${breached.length} SLA Breach${breached.length>1?'es':''}</div>
      ${breached.map(t=>`<div class="text-sm text-m">• <span style="color:var(--text)">${t.id}</span> — ${t.subject} (${t.priority})</div>`).join('')}
    </div>` : ''}
    <div class="gc nh mb20" style="padding:16px 20px">
      <div class="flex-g">
        <select id="f-status" onchange="filterAdmin()" style="width:140px"><option value="">All Status</option><option>Open</option><option>In Progress</option><option>Resolved</option></select>
        <select id="f-cat" onchange="filterAdmin()" style="width:180px"><option value="">All Categories</option><option>Infrastructure Issue</option><option>Service Complaint</option><option>Misconduct</option><option>Financial Dispute</option><option>Academic Issue</option><option>Technical Problem</option><option>Delay / No Response</option><option>General Feedback</option></select>
        <select id="f-prio" onchange="filterAdmin()" style="width:140px"><option value="">All Priority</option><option>Low</option><option>Medium</option><option>High</option><option>Critical</option></select>
        <input id="f-search" placeholder="Search..." oninput="filterAdmin()" style="width:170px">
        <button class="btn btn-g btn-sm" onclick="clearFilters()">Clear</button>
        <button class="btn btn-s btn-sm" onclick="exportCSV()">⬇ CSV</button>
      </div>
    </div>
    <div class="gc nh" style="overflow-x:auto;padding:0">
      <table class="admin-tbl" id="admin-tbl">
        <thead><tr>
          <th>ID</th><th>Name</th><th>Subject</th><th>Category</th><th>Priority</th><th>SLA</th><th>Status</th><th>Date</th><th>Actions</th>
        </tr></thead>
        <tbody id="admin-tbody"></tbody>
      </table>
    </div>
  </div>
  <div class="modal-ov" id="a-modal"><div class="modal-box" id="a-modal-body" style="max-width:660px"></div></div>`;

  window._adminTickets = tickets;
  setTimeout(() => {
    animNum('as-t', stats.total || 0);
    animNum('as-o', stats.open || 0);
    animNum('as-p', stats.in_progress || 0);
    animNum('as-r', stats.resolved || 0);
    renderAdminTable(tickets);
  }, 100);
}

function filterAdmin() {
  const s = document.getElementById('f-status')?.value;
  const c = document.getElementById('f-cat')?.value;
  const p = document.getElementById('f-prio')?.value;
  const q = document.getElementById('f-search')?.value.toLowerCase();
  let data = window._adminTickets || [];
  if (s) data = data.filter(t => t.status === s);
  if (c) data = data.filter(t => t.category === c);
  if (p) data = data.filter(t => t.priority === p);
  if (q) data = data.filter(t => (t.id+t.name+t.subject+t.dept).toLowerCase().includes(q));
  renderAdminTable(data);
}

function clearFilters() {
  ['f-status','f-cat','f-prio','f-search'].forEach(id => { const el=document.getElementById(id); if(el) el.value=''; });
  renderAdminTable(window._adminTickets || []);
}

function renderAdminTable(data) {
  const body = document.getElementById('admin-tbody');
  if (!body) return;
  if (!data.length) { body.innerHTML = '<tr><td colspan="9" class="text-c text-m" style="padding:30px">No records found.</td></tr>'; return; }
  body.innerHTML = data.map(t => {
    const sla = getSLA(t);
    return `<tr>
      <td><span class="tk-id">${t.id}</span></td>
      <td>${t.anonymous?'<em class="text-m">Anon</em>':t.name}<br><small class="text-m">${t.email}</small></td>
      <td style="max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${t.subject}</td>
      <td><span class="badge b-cat">${t.category.split(' ').slice(0,2).join(' ')}</span></td>
      <td style="color:${priorityColor(t.priority)};font-weight:700">${t.priority}</td>
      <td><div class="text-xs" style="color:${sla.breached?'var(--neon3)':'var(--muted)'}">${sla.breached?'🚨':sla.remaining+'h'}</div>
        <div class="sla-bar mt8" style="width:70px"><div class="sla-fill" style="width:${sla.pct}%;background:${sla.breached?'var(--neon3)':sla.pct>75?'var(--warn)':'var(--success)'}"></div></div>
      </td>
      <td><select onchange="adminUpdateStatus('${t.id}',this.value)" style="padding:5px 8px;font-size:.75rem;width:120px">
        <option ${t.status==='Open'?'selected':''}>Open</option>
        <option ${t.status==='In Progress'?'selected':''}>In Progress</option>
        <option ${t.status==='Resolved'?'selected':''}>Resolved</option>
      </select></td>
      <td class="text-m text-xs">${fmtRelative(t.created_at)}</td>
      <td><div class="flex-g">
        <button class="btn btn-g btn-xs" onclick="adminOpenModal('${t.id}')">View</button>
        <button class="btn btn-d btn-xs" onclick="adminDelete('${t.id}')">Del</button>
      </div></td>
    </tr>`;}).join('');
}

async function adminUpdateStatus(id, status) {
  try {
    await api('PUT', `/api/tickets/${id}/status`, { status });
    const t = window._adminTickets?.find(t => t.id === id);
    if (t) t.status = status;
    toast(`Ticket ${id} → ${status}`);
  } catch (e) { toast(e.message, 'error'); }
}

async function adminDelete(id) {
  if (!confirm(`Delete ticket ${id}?`)) return;
  try {
    await api('DELETE', `/api/tickets/${id}`);
    window._adminTickets = window._adminTickets?.filter(t => t.id !== id) || [];
    renderAdminTable(window._adminTickets);
    toast('Ticket deleted');
  } catch (e) { toast(e.message, 'error'); }
}

async function adminOpenModal(id) {
  const t = await api('GET', `/api/tickets/${id}`).catch(() => null);
  if (!t) return;
  const respHTML = t.responses?.length ? t.responses.map(r => `
    <div class="resp-msg ${r.author_type}">
      <div class="resp-hdr"><span>${r.author_type==='admin'?'🛡 '+r.author:'👤 '+r.author}</span><span>${fmtDate(r.created_at)}</span></div>
      <div>${r.message}</div>
    </div>`).join('') : '<p class="text-m text-sm">No responses yet.</p>';

  document.getElementById('a-modal-body').innerHTML = `
    <button class="modal-close" onclick="document.getElementById('a-modal').classList.remove('open')">✕</button>
    <h3>${t.id} · ${t.subject}</h3>
    <div class="g2 mb16">
      ${[['Name',t.anonymous?'Anonymous':t.name],['Email',t.email],['Phone',t.phone||'N/A'],['Roll',t.roll_no||'N/A'],['Department',t.dept],['Category',t.category],['Priority',`<span style="color:${priorityColor(t.priority)};font-weight:700">${t.priority}</span>`],['Submitted',fmtDate(t.created_at)]].map(([l,v])=>`<div><div style="font-size:.65rem;color:var(--muted);margin-bottom:2px;text-transform:uppercase;letter-spacing:1px">${l}</div><div style="font-size:.87rem">${v}</div></div>`).join('')}
    </div>
    ${t.deadline?`<div class="mb12 text-sm text-m">📅 Requested by: <strong style="color:var(--text)">${t.deadline}</strong></div>`:''}
    <div class="gc nh mb14" style="padding:12px 16px;background:rgba(0,0,0,.2)">
      <div style="font-size:.67rem;color:var(--muted);margin-bottom:6px">DESCRIPTION</div>
      <div style="font-size:.86rem;line-height:1.6">${t.description}</div>
    </div>
    ${t.file_name?`<div class="mb12"><span class="pill pill-n">📎 ${t.file_name}</span></div>`:''}
    ${t.feedback?`<div style="background:rgba(0,255,179,.07);border:1px solid rgba(0,255,179,.2);border-radius:10px;padding:12px 16px;margin-bottom:14px"><div style="font-size:.68rem;color:var(--muted);margin-bottom:4px">USER FEEDBACK</div><div>${'⭐'.repeat(t.feedback.rating)} · ${t.feedback.comment||'No comment'}</div></div>`:''}
    <div class="resp-history">${respHTML}</div>
    <div class="fg mt12"><label>Admin Response</label>
      <textarea id="a-resp-inp" placeholder="Write your response..." style="min-height:80px;margin-bottom:10px"></textarea>
      <div class="flex-g">
        <button class="btn btn-p btn-sm" onclick="adminReply('${t.id}')">Send Reply</button>
        <select id="a-status-sel" style="padding:7px 12px;font-size:.8rem">
          <option ${t.status==='Open'?'selected':''}>Open</option>
          <option ${t.status==='In Progress'?'selected':''}>In Progress</option>
          <option ${t.status==='Resolved'?'selected':''}>Resolved</option>
        </select>
        <button class="btn btn-s btn-sm" onclick="adminUpdateFromModal('${t.id}')">Update Status</button>
      </div>
    </div>`;
  document.getElementById('a-modal').classList.add('open');
  document.getElementById('a-modal').onclick = function(e) { if(e.target===this) this.classList.remove('open'); };
}

async function adminReply(id) {
  const msg = document.getElementById('a-resp-inp')?.value.trim();
  if (!msg) return;
  try {
    await api('POST', `/api/tickets/${id}/respond`, { message: msg });
    toast('Reply sent!');
    adminOpenModal(id);
  } catch (e) { toast(e.message, 'error'); }
}

async function adminUpdateFromModal(id) {
  const status = document.getElementById('a-status-sel')?.value;
  const msg = document.getElementById('a-resp-inp')?.value.trim() || '';
  try {
    await api('PUT', `/api/tickets/${id}/status`, { status, message: msg });
    const t = window._adminTickets?.find(t => t.id === id);
    if (t) t.status = status;
    toast(`Status updated to ${status}`);
    adminOpenModal(id);
  } catch (e) { toast(e.message, 'error'); }
}

function exportCSV() {
  const data = window._adminTickets || [];
  const rows = [['Ticket ID','Name','Email','Department','Category','Priority','Status','Date','Subject']];
  data.forEach(t => rows.push([t.id, t.anonymous?'Anonymous':t.name, t.email, t.dept, t.category, t.priority, t.status, fmtDate(t.created_at), `"${t.subject}"`]));
  const csv = rows.map(r => r.join(',')).join('\n');
  const a = document.createElement('a');
  a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
  a.download = 'ResolveNow_Tickets_' + new Date().toISOString().slice(0,10) + '.csv';
  a.click();
  toast('CSV downloaded!');
}

// ═══════════════════════════════════════════════════════════════
// ADMIN ANALYTICS
// ═══════════════════════════════════════════════════════════════
async function renderAnalytics() {
  const data = await api('GET', '/api/analytics').catch(() => ({}));
  const stats = await api('GET', '/api/stats').catch(() => ({}));

  function barChart(items, colors) {
    const max = Math.max(...items.map(i => i.c), 1);
    return items.map((item, i) => `
      <div class="bar-row">
        <div class="bar-lbl" title="${item.category||item.dept||item.priority||item.status||item.rating||''}">${item.category||item.dept||item.priority||item.status||('⭐'.repeat(item.rating||0))}</div>
        <div class="bar-track"><div class="bar-fill" style="width:${(item.c/max)*100}%;background:${Array.isArray(colors)?colors[i%colors.length]:colors}"></div></div>
        <div class="bar-num">${item.c}</div>
      </div>`).join('');
  }

  document.getElementById('app').innerHTML = `
  <div class="container">
    <div class="flex-b mb20">
      <div class="st" style="margin:0">📊 Analytics</div>
      <button class="btn btn-g btn-sm" onclick="showPage('admin')">← Dashboard</button>
    </div>
    <div class="stats-row mb20">
      <div class="gc stat-c"><div class="stat-v sv-c">${stats.total||0}</div><div class="stat-l">Total</div></div>
      <div class="gc stat-c"><div class="stat-v sv-g">${stats.resolved||0?Math.round(stats.resolved/Math.max(stats.total,1)*100):0}%</div><div class="stat-l">Resolution Rate</div></div>
      <div class="gc stat-c"><div class="stat-v sv-r">${(data.by_status||[]).find(s=>s.status==='Open')?.c||0}</div><div class="stat-l">Open</div></div>
      <div class="gc stat-c"><div class="stat-v sv-p">${stats.avg_rating?'⭐'+stats.avg_rating:'N/A'}</div><div class="stat-l">Avg Rating</div></div>
    </div>
    <div class="g2 mb20">
      <div class="gc nh"><div class="st pur">By Category</div><div class="bar-wrap">${barChart(data.by_category||[],'var(--neon2)')}</div></div>
      <div class="gc nh"><div class="st pink">By Priority</div><div class="bar-wrap">${barChart(data.by_priority||[],['#ff2040','var(--neon3)','var(--warn)','var(--success)'])}</div></div>
    </div>
    <div class="g2 mb20">
      <div class="gc nh"><div class="st">By Department</div><div class="bar-wrap">${barChart(data.by_dept||[],'linear-gradient(90deg,var(--neon),var(--neon2))')}</div></div>
      <div class="gc nh"><div class="st gold">Satisfaction Ratings</div>
        <div style="display:flex;gap:14px;align-items:flex-end;padding:10px 0">
          ${[1,2,3,4,5].map(v => {
            const cnt = (data.ratings||[]).find(r=>r.rating===v)?.c||0;
            const maxCnt = Math.max(...(data.ratings||[{c:1}]).map(r=>r.c), 1);
            return `<div style="flex:1;text-align:center">
              <div style="font-size:1.4rem">${['😡','😞','😐','😊','🤩'][v-1]}</div>
              <div style="height:80px;display:flex;align-items:flex-end;justify-content:center">
                <div style="width:36px;height:${(cnt/maxCnt)*70}px;min-height:4px;background:linear-gradient(to top,var(--neon),var(--neon2));border-radius:4px 4px 0 0"></div>
              </div>
              <div style="font-family:'Orbitron',monospace;font-size:.7rem;margin-top:4px;color:var(--neon)">${cnt}</div>
            </div>`; }).join('')}
        </div>
      </div>
    </div>
  </div>`;
}

// ═══════════════════════════════════════════════════════════════
// ADMIN ANNOUNCEMENTS
// ═══════════════════════════════════════════════════════════════
async function renderAdminAnnounce() {
  const anns = await api('GET', '/api/announcements').catch(() => []);
  const icons = { info:'ℹ️', alert:'⚠️', success:'✅', event:'📅' };

  document.getElementById('app').innerHTML = `
  <div class="container">
    <div style="max-width:720px;margin:0 auto">
      <div class="flex-b mb20">
        <div class="st" style="margin:0">📢 Post Announcement</div>
        <button class="btn btn-g btn-sm" onclick="showPage('admin')">← Back</button>
      </div>
      <div class="gc nh mb24">
        <div class="fg2">
          <div class="fg fgf"><label>Title *</label><input id="ann-title" placeholder="Announcement title"></div>
          <div class="fg fgf"><label>Message *</label><textarea id="ann-body" placeholder="Announcement body..." style="min-height:120px"></textarea></div>
          <div class="fg"><label>Type</label>
            <select id="ann-type"><option value="info">ℹ️ Info</option><option value="alert">⚠️ Alert</option><option value="success">✅ Update</option><option value="event">📅 Event</option></select>
          </div>
          <div class="fg"><label>Target Dept</label>
            <select id="ann-dept"><option value="All">All Departments</option><option>Academic Affairs</option><option>Hostel</option><option>Finance / Fees</option><option>Library</option><option>IT / Systems</option></select>
          </div>
        </div>
        <div class="mt20"><button class="btn btn-p" onclick="postAnn()">📢 Post Announcement</button></div>
        <div class="alert al-s mt12" id="ann-ok"></div>
      </div>
      <div class="st mb16">Posted Announcements</div>
      <div id="ann-admin-list">
        ${anns.map(a => `
          <div class="ann-card" style="margin-bottom:10px">
            <div class="ann-icon">${icons[a.type]||'📢'}</div>
            <div class="ann-body" style="flex:1"><h4>${a.title}</h4><p>${a.body}</p>
              <div class="ann-meta">${a.dept} · ${fmtRelative(a.created_at)}</div>
            </div>
            <button class="btn btn-d btn-xs" onclick="deleteAnn('${a.id}',this)">Del</button>
          </div>`).join('') || '<p class="text-m text-sm">No announcements posted yet.</p>'}
      </div>
    </div>
  </div>`;
}

async function postAnn() {
  const title = document.getElementById('ann-title').value.trim();
  const body = document.getElementById('ann-body').value.trim();
  const type = document.getElementById('ann-type').value;
  const dept = document.getElementById('ann-dept').value;
  if (!title || !body) { toast('Fill title and message', 'error'); return; }
  try {
    await api('POST', '/api/announcements', { title, body, type, dept });
    showAlert('ann-ok', '✓ Announcement posted!');
    document.getElementById('ann-title').value = '';
    document.getElementById('ann-body').value = '';
    renderAdminAnnounce();
  } catch (e) { toast(e.message, 'error'); }
}

async function deleteAnn(id, btn) {
  try {
    await api('DELETE', `/api/announcements/${id}`);
    btn.closest('.ann-card').remove();
    toast('Announcement deleted');
  } catch (e) { toast(e.message, 'error'); }
}

// ═══════════════════════════════════════════════════════════════
// CHATBOT
// ═══════════════════════════════════════════════════════════════
function initChatbot() {
  const fab = document.createElement('button');
  fab.id = 'chatbot-fab';
  fab.innerHTML = '🤖';
  fab.title = 'Chat with ResolveBot';
  fab.onclick = toggleChat;

  const win = document.createElement('div');
  win.id = 'chatbot-win';
  win.innerHTML = `
    <div class="chat-header">
      <div class="chat-header-left">
        <div class="chat-avatar">🤖</div>
        <div>
          <div class="chat-name">ResolveBot</div>
          <div class="chat-status">Online — AI Assistant</div>
        </div>
      </div>
      <button onclick="toggleChat()" style="background:none;border:none;color:var(--muted);font-size:1.1rem;cursor:pointer">✕</button>
    </div>
    <div class="chat-msgs" id="chat-msgs">
      <div class="chat-msg bot">
        <div class="chat-bubble">👋 Hi! I'm <strong>ResolveBot</strong>. I can help you submit complaints, track tickets, reset passwords, and more. What do you need help with?</div>
        <div class="chat-time">just now</div>
      </div>
    </div>
    <div class="chat-input-wrap">
      <input class="chat-input" id="chat-inp" placeholder="Type your message..." onkeydown="if(event.key==='Enter')sendChat()">
      <button class="chat-send" onclick="sendChat()">➤</button>
    </div>`;

  document.body.appendChild(fab);
  document.body.appendChild(win);

  if (!State.chatSessionId) {
    State.chatSessionId = 'CHAT-' + Math.random().toString(36).substr(2,8).toUpperCase();
    localStorage.setItem('rn_chat_session', State.chatSessionId);
  }
}

function toggleChat() {
  const fab = document.getElementById('chatbot-fab');
  const win = document.getElementById('chatbot-win');
  State.chatOpen = !State.chatOpen;
  fab.classList.toggle('open', State.chatOpen);
  win.classList.toggle('open', State.chatOpen);
  if (State.chatOpen) setTimeout(() => document.getElementById('chat-inp')?.focus(), 200);
}

async function sendChat() {
  const inp = document.getElementById('chat-inp');
  const msgs = document.getElementById('chat-msgs');
  if (!inp || !msgs) return;
  const text = inp.value.trim();
  if (!text) return;
  inp.value = '';

  // User bubble
  const userDiv = document.createElement('div');
  userDiv.className = 'chat-msg user';
  userDiv.innerHTML = `<div class="chat-bubble">${text}</div><div class="chat-time">just now</div>`;
  msgs.appendChild(userDiv);

  // Typing indicator
  const typing = document.createElement('div');
  typing.className = 'chat-msg bot';
  typing.innerHTML = `<div class="chat-bubble chat-typing"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div>`;
  msgs.appendChild(typing);
  msgs.scrollTop = msgs.scrollHeight;

  try {
    const data = await api('POST', '/api/chat', { message: text, session_id: State.chatSessionId });
    typing.remove();
    const botDiv = document.createElement('div');
    botDiv.className = 'chat-msg bot';
    // Convert markdown-ish to HTML
    const html = data.response.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g,'<br>');
    botDiv.innerHTML = `<div class="chat-bubble">${html}</div><div class="chat-time">just now</div>`;
    msgs.appendChild(botDiv);
  } catch (e) {
    typing.remove();
    const errDiv = document.createElement('div');
    errDiv.className = 'chat-msg bot';
    errDiv.innerHTML = `<div class="chat-bubble" style="color:var(--neon3)">Sorry, I couldn't connect. Please try again.</div>`;
    msgs.appendChild(errDiv);
  }
  msgs.scrollTop = msgs.scrollHeight;
}

// ═══════════════════════════════════════════════════════════════
// PARTICLES
// ═══════════════════════════════════════════════════════════════
function initParticles() {
  const c = document.getElementById('particles');
  if (!c) return;
  for (let i = 0; i < 20; i++) {
    const p = document.createElement('div');
    p.className = 'prt';
    const size = Math.random() * 3 + 1;
    const colors = ['#00f5ff','#7b2fff','#ff2d78','#00ffb3','#ffb800'];
    p.style.cssText = `width:${size}px;height:${size}px;background:${colors[Math.floor(Math.random()*5)]};left:${Math.random()*100}%;animation-duration:${9+Math.random()*14}s;animation-delay:${Math.random()*12}s;box-shadow:0 0 6px currentColor;`;
    c.appendChild(p);
  }
}

// ═══════════════════════════════════════════════════════════════
// INIT
// ═══════════════════════════════════════════════════════════════
async function init() {
  // Create particles container
  const pc = document.createElement('div');
  pc.id = 'particles';
  document.body.prepend(pc);
  initParticles();

  // Init chatbot
  initChatbot();

  // Load notifications if logged in
  if (State.token && State.user) {
    await loadNotifications().catch(() => {});
  }

  // Render nav and home
  renderNav();
  showPage('home');
}

init();

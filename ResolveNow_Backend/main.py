from fastapi import FastAPI, HTTPException, Depends, status, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr
from typing import Optional, List
import os, json, uuid, hashlib, hmac, secrets, random
from datetime import datetime, timedelta
import jwt
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.mime.base import MIMEBase
from email import encoders
import sqlite3
from pathlib import Path

app = FastAPI(title="ResolveNow API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health():
    return {"status": "ok", "time": now()}

# ── Config ──────────────────────────────────────────────────────────────────
SECRET_KEY = os.getenv("JWT_SECRET", "resolvenow-super-secret-2026")
SMTP_EMAIL = os.getenv("SMTP_EMAIL", "saxhin0708@gmail.com")
SMTP_PASS = os.getenv("SMTP_PASS", "hbol qzpg woys zqve")
SMTP_HOST = "smtp.gmail.com"
SMTP_PORT = 587
ALGORITHM = "HS256"
DB_PATH = "resolvenow.db"

security = HTTPBearer(auto_error=False)

SLA_HOURS = {"Low": 120, "Medium": 48, "High": 24, "Critical": 4}

# ── DB Setup ────────────────────────────────────────────────────────────────
# ── Helpers ──────────────────────────────────────────────────────────────────
def now():
    return datetime.utcnow().isoformat()

def now_local():
    return datetime.now().strftime("%d %b %Y, %I:%M %p")

def hash_password(pw: str) -> str:
    return hashlib.sha256(pw.encode()).hexdigest()

def make_jwt(user_id: str, role: str, email: str) -> str:
    payload = {"sub": user_id, "role": role, "email": email,
                "exp": datetime.utcnow() + timedelta(days=7)}
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

def decode_jwt(token: str):
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except:
        return None

def gen_id(prefix="RN"):
    return f"{prefix}-{uuid.uuid4().hex[:6].upper()}"

def gen_otp():
    return str(random.randint(100000, 999999))

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    c = conn.cursor()
    c.executescript("""
    CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT,
        phone TEXT,
        roll_no TEXT,
        department TEXT,
        avatar_color TEXT DEFAULT '#00f5ff',
        google_id TEXT,
        verified INTEGER DEFAULT 0,
        otp TEXT,
        otp_expires TEXT,
        reset_token TEXT,
        reset_expires TEXT,
        created_at TEXT,
        last_login TEXT,
        role TEXT DEFAULT 'user'
    );
    CREATE TABLE IF NOT EXISTS tickets (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        name TEXT,
        email TEXT,
        phone TEXT,
        roll_no TEXT,
        dept TEXT,
        category TEXT,
        priority TEXT DEFAULT 'Medium',
        subject TEXT,
        description TEXT,
        status TEXT DEFAULT 'Open',
        anonymous INTEGER DEFAULT 0,
        file_name TEXT,
        deadline TEXT,
        created_at TEXT,
        updated_at TEXT,
        FOREIGN KEY(user_id) REFERENCES users(id)
    );
    CREATE TABLE IF NOT EXISTS responses (
        id TEXT PRIMARY KEY,
        ticket_id TEXT,
        author TEXT,
        author_type TEXT,
        message TEXT,
        created_at TEXT,
        FOREIGN KEY(ticket_id) REFERENCES tickets(id)
    );
    CREATE TABLE IF NOT EXISTS feedbacks (
        id TEXT PRIMARY KEY,
        ticket_id TEXT,
        user_id TEXT,
        rating INTEGER,
        comment TEXT,
        created_at TEXT
    );
    CREATE TABLE IF NOT EXISTS announcements (
        id TEXT PRIMARY KEY,
        title TEXT,
        body TEXT,
        type TEXT DEFAULT 'info',
        dept TEXT DEFAULT 'All',
        admin_name TEXT,
        created_at TEXT
    );
    CREATE TABLE IF NOT EXISTS notifications (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        title TEXT,
        body TEXT,
        type TEXT,
        read INTEGER DEFAULT 0,
        created_at TEXT
    );
    CREATE TABLE IF NOT EXISTS chat_sessions (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        messages TEXT DEFAULT '[]',
        created_at TEXT
    );
    """)
    # Create default admin
    admin_id = str(uuid.uuid4())
    pw = hash_password("admin123")
    try:
        c.execute("""INSERT INTO users(id,name,email,password_hash,verified,role,created_at)
                     VALUES(?,?,?,?,1,'admin',?)""",
                  (admin_id,"Admin","admin@resolvenow.com",pw,now()))
    except:
        pass
    conn.commit()
    conn.close()

init_db()



def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    if not credentials:
        return None
    data = decode_jwt(credentials.credentials)
    return data

def require_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    user = get_current_user(credentials)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return user

def require_admin(user=Depends(require_user)):
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    return user

def push_notif(db, user_id: str, title: str, body: str, ntype: str = "info"):
    db.execute("""INSERT INTO notifications(id,user_id,title,body,type,read,created_at)
                  VALUES(?,?,?,?,?,0,?)""",
               (gen_id("NT"), user_id, title, body, ntype, now()))
    db.commit()

# ── Email ────────────────────────────────────────────────────────────────────
def send_email(to: str, subject: str, html_body: str):
    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = f"ResolveNow <{SMTP_EMAIL}>"
        msg["To"] = to
        msg.attach(MIMEText(html_body, "html"))
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as s:
            s.ehlo()
            s.starttls()
            s.login(SMTP_EMAIL, SMTP_PASS)
            s.sendmail(SMTP_EMAIL, to, msg.as_string())
        return True
    except Exception as e:
        print(f"Email error: {e}")
        return False

def email_welcome(to: str, name: str, otp: str):
    html = f"""
<!DOCTYPE html><html><body style="margin:0;padding:0;background:#050a14;font-family:Arial,sans-serif">
<div style="max-width:560px;margin:40px auto;background:rgba(255,255,255,0.05);border:1px solid rgba(0,245,255,0.2);border-radius:20px;overflow:hidden">
  <div style="background:linear-gradient(135deg,#00f5ff22,#7b2fff22);padding:32px;text-align:center;border-bottom:1px solid rgba(0,245,255,0.15)">
    <div style="font-size:2rem;font-weight:900;color:#00f5ff;letter-spacing:2px">ResolveNow.</div>
    <div style="color:rgba(232,244,255,0.6);font-size:0.85rem;margin-top:4px">Digital Grievance Redressal</div>
  </div>
  <div style="padding:36px">
    <h2 style="color:#e8f4ff;margin-bottom:8px">Welcome, {name}! 👋</h2>
    <p style="color:rgba(232,244,255,0.7);line-height:1.7">Your account has been created. Verify your email with the OTP below:</p>
    <div style="text-align:center;margin:28px 0">
      <div style="background:rgba(0,245,255,0.1);border:2px solid rgba(0,245,255,0.4);border-radius:16px;padding:20px 32px;display:inline-block">
        <div style="color:rgba(232,244,255,0.6);font-size:0.75rem;letter-spacing:3px;text-transform:uppercase;margin-bottom:8px">Verification OTP</div>
        <div style="font-size:2.2rem;font-weight:900;color:#00f5ff;letter-spacing:12px">{otp}</div>
        <div style="color:rgba(232,244,255,0.5);font-size:0.75rem;margin-top:8px">Expires in 10 minutes</div>
      </div>
    </div>
    <p style="color:rgba(232,244,255,0.5);font-size:0.82rem">If you didn't create this account, ignore this email.</p>
  </div>
  <div style="padding:20px 36px;border-top:1px solid rgba(255,255,255,0.08);text-align:center;color:rgba(232,244,255,0.4);font-size:0.75rem">
    © 2026 ResolveNow · Built for CodeFiesta 6.0
  </div>
</div></body></html>"""
    send_email(to, "Verify your ResolveNow account", html)

def email_ticket_submitted(to: str, name: str, ticket_id: str, subject: str, priority: str):
    html = f"""
<!DOCTYPE html><html><body style="margin:0;padding:0;background:#050a14;font-family:Arial,sans-serif">
<div style="max-width:560px;margin:40px auto;background:rgba(255,255,255,0.05);border:1px solid rgba(0,245,255,0.2);border-radius:20px;overflow:hidden">
  <div style="background:linear-gradient(135deg,#00f5ff22,#7b2fff22);padding:32px;text-align:center;border-bottom:1px solid rgba(0,245,255,0.15)">
    <div style="font-size:2rem;font-weight:900;color:#00f5ff;letter-spacing:2px">ResolveNow.</div>
  </div>
  <div style="padding:36px">
    <h2 style="color:#e8f4ff">Complaint Submitted ✅</h2>
    <p style="color:rgba(232,244,255,0.7)">Hi {name}, your complaint has been received and is being processed.</p>
    <div style="background:rgba(0,0,0,0.3);border:1px solid rgba(255,255,255,0.1);border-radius:14px;padding:20px;margin:24px 0">
      <div style="display:flex;justify-content:space-between;margin-bottom:12px">
        <span style="color:rgba(232,244,255,0.5);font-size:0.82rem">Ticket ID</span>
        <span style="color:#00f5ff;font-weight:700;font-size:1rem">{ticket_id}</span>
      </div>
      <div style="display:flex;justify-content:space-between;margin-bottom:12px">
        <span style="color:rgba(232,244,255,0.5);font-size:0.82rem">Subject</span>
        <span style="color:#e8f4ff;font-size:0.88rem">{subject}</span>
      </div>
      <div style="display:flex;justify-content:space-between">
        <span style="color:rgba(232,244,255,0.5);font-size:0.82rem">Priority</span>
        <span style="color:{'#ff2040' if priority=='Critical' else '#ffb800' if priority=='High' else '#e8f4ff'};font-weight:700">{priority}</span>
      </div>
    </div>
    <p style="color:rgba(232,244,255,0.6);font-size:0.85rem">Save your Ticket ID to track progress. You'll receive updates as your complaint is processed.</p>
  </div>
  <div style="padding:20px 36px;border-top:1px solid rgba(255,255,255,0.08);text-align:center;color:rgba(232,244,255,0.4);font-size:0.75rem">
    © 2026 ResolveNow · <a href="#" style="color:#00f5ff">Track Complaint</a>
  </div>
</div></body></html>"""
    send_email(to, f"✅ Ticket {ticket_id} Submitted — ResolveNow", html)

def email_ticket_resolved(to: str, name: str, ticket_id: str, subject: str, admin_message: str):
    html = f"""
<!DOCTYPE html><html><body style="margin:0;padding:0;background:#050a14;font-family:Arial,sans-serif">
<div style="max-width:560px;margin:40px auto;background:rgba(255,255,255,0.05);border:1px solid rgba(0,255,179,0.2);border-radius:20px;overflow:hidden">
  <div style="background:linear-gradient(135deg,#00ffb322,#00f5ff22);padding:32px;text-align:center;border-bottom:1px solid rgba(0,255,179,0.15)">
    <div style="font-size:2rem;font-weight:900;color:#00f5ff;letter-spacing:2px">ResolveNow.</div>
    <div style="color:#00ffb3;font-size:0.9rem;margin-top:6px;font-weight:700">✅ Issue Resolved</div>
  </div>
  <div style="padding:36px">
    <h2 style="color:#e8f4ff">Great news, {name}!</h2>
    <p style="color:rgba(232,244,255,0.7);line-height:1.7">Your complaint <strong style="color:#00f5ff">{ticket_id}</strong> — "{subject}" has been resolved.</p>
    {f'<div style="background:rgba(0,255,179,0.07);border:1px solid rgba(0,255,179,0.2);border-radius:12px;padding:16px;margin:20px 0"><strong style="color:#00ffb3">Admin Response:</strong><p style="color:rgba(232,244,255,0.8);margin-top:8px">{admin_message}</p></div>' if admin_message else ''}
    <p style="color:rgba(232,244,255,0.6);font-size:0.85rem">Please log in to rate your experience and provide feedback.</p>
  </div>
  <div style="padding:20px 36px;border-top:1px solid rgba(255,255,255,0.08);text-align:center;color:rgba(232,244,255,0.4);font-size:0.75rem">
    © 2026 ResolveNow
  </div>
</div></body></html>"""
    send_email(to, f"🎉 Ticket {ticket_id} Resolved — ResolveNow", html)

def email_otp_reset(to: str, name: str, otp: str):
    html = f"""
<!DOCTYPE html><html><body style="margin:0;padding:0;background:#050a14;font-family:Arial,sans-serif">
<div style="max-width:560px;margin:40px auto;background:rgba(255,255,255,0.05);border:1px solid rgba(255,45,120,0.2);border-radius:20px;overflow:hidden">
  <div style="background:linear-gradient(135deg,#ff2d7822,#7b2fff22);padding:32px;text-align:center;border-bottom:1px solid rgba(255,45,120,0.15)">
    <div style="font-size:2rem;font-weight:900;color:#00f5ff;letter-spacing:2px">ResolveNow.</div>
    <div style="color:#ff2d78;font-size:0.9rem;margin-top:6px">Password Reset Request</div>
  </div>
  <div style="padding:36px">
    <h2 style="color:#e8f4ff">Reset your password 🔐</h2>
    <p style="color:rgba(232,244,255,0.7)">Hi {name}, use this OTP to reset your password:</p>
    <div style="text-align:center;margin:28px 0">
      <div style="background:rgba(255,45,120,0.1);border:2px solid rgba(255,45,120,0.4);border-radius:16px;padding:20px 32px;display:inline-block">
        <div style="color:rgba(232,244,255,0.6);font-size:0.75rem;letter-spacing:3px;text-transform:uppercase;margin-bottom:8px">Reset OTP</div>
        <div style="font-size:2.2rem;font-weight:900;color:#ff2d78;letter-spacing:12px">{otp}</div>
        <div style="color:rgba(232,244,255,0.5);font-size:0.75rem;margin-top:8px">Expires in 10 minutes</div>
      </div>
    </div>
    <p style="color:rgba(232,244,255,0.5);font-size:0.82rem">If you didn't request a reset, please ignore this email.</p>
  </div>
</div></body></html>"""
    send_email(to, "🔐 Password Reset OTP — ResolveNow", html)

def email_admin_new_ticket(ticket_id: str, subject: str, priority: str, dept: str, name: str):
    html = f"""
<!DOCTYPE html><html><body style="margin:0;padding:0;background:#050a14;font-family:Arial,sans-serif">
<div style="max-width:560px;margin:40px auto;background:rgba(255,255,255,0.05);border:1px solid rgba(255,184,0,0.3);border-radius:20px;overflow:hidden">
  <div style="padding:24px 36px;border-bottom:1px solid rgba(255,255,255,0.08)">
    <div style="font-size:1.4rem;font-weight:900;color:#00f5ff">🚨 New Complaint — ResolveNow Admin</div>
  </div>
  <div style="padding:28px 36px">
    <p style="color:rgba(232,244,255,0.7)">A new complaint has been submitted that requires attention.</p>
    <div style="background:rgba(0,0,0,0.3);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:18px;margin:18px 0">
      <div><span style="color:rgba(232,244,255,0.5)">ID:</span> <span style="color:#00f5ff;font-weight:700">{ticket_id}</span></div>
      <div style="margin-top:8px"><span style="color:rgba(232,244,255,0.5)">Subject:</span> <span style="color:#e8f4ff">{subject}</span></div>
      <div style="margin-top:8px"><span style="color:rgba(232,244,255,0.5)">From:</span> <span style="color:#e8f4ff">{name}</span></div>
      <div style="margin-top:8px"><span style="color:rgba(232,244,255,0.5)">Priority:</span> <span style="color:{'#ff2040' if priority=='Critical' else '#ffb800'};font-weight:700">{priority}</span></div>
      <div style="margin-top:8px"><span style="color:rgba(232,244,255,0.5)">Dept:</span> <span style="color:#e8f4ff">{dept}</span></div>
    </div>
  </div>
</div></body></html>"""
    send_email(SMTP_EMAIL, f"🚨 New {priority} Ticket {ticket_id} — ResolveNow", html)

# ─────────────────────────────────────────────────────────────────────────────
# MODELS
# ─────────────────────────────────────────────────────────────────────────────
class RegisterModel(BaseModel):
    name: str
    email: str
    password: str
    phone: Optional[str] = ""
    roll_no: Optional[str] = ""
    department: Optional[str] = ""

class LoginModel(BaseModel):
    email: str
    password: str

class VerifyOTPModel(BaseModel):
    email: str
    otp: str

class ForgotPasswordModel(BaseModel):
    email: str

class ResetPasswordModel(BaseModel):
    email: str
    otp: str
    new_password: str

class UpdateProfileModel(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    roll_no: Optional[str] = None
    department: Optional[str] = None
    avatar_color: Optional[str] = None

class TicketModel(BaseModel):
    dept: str
    category: str
    priority: str = "Medium"
    subject: str
    description: str
    anonymous: bool = False
    file_name: Optional[str] = ""
    deadline: Optional[str] = ""
    phone: Optional[str] = ""

class ResponseModel(BaseModel):
    message: str

class StatusModel(BaseModel):
    status: str
    message: Optional[str] = ""

class FeedbackModel(BaseModel):
    ticket_id: str
    rating: int
    comment: Optional[str] = ""

class AnnouncementModel(BaseModel):
    title: str
    body: str
    type: str = "info"
    dept: str = "All"

class ChatModel(BaseModel):
    message: str
    session_id: Optional[str] = ""

# ─────────────────────────────────────────────────────────────────────────────
# AUTH ROUTES
# ─────────────────────────────────────────────────────────────────────────────
@app.post("/api/auth/register")
async def register(data: RegisterModel, bg: BackgroundTasks):
    db = get_db()
    existing = db.execute("SELECT id FROM users WHERE email=?", (data.email,)).fetchone()
    if existing:
        db.close()
        raise HTTPException(400, "Email already registered")
    
    uid = gen_id("USR")
    otp = gen_otp()
    otp_exp = (datetime.utcnow() + timedelta(minutes=10)).isoformat()
    colors = ["#00f5ff","#7b2fff","#ff2d78","#00ffb3","#ffb800","#a78bfa"]
    import random as rnd
    color = rnd.choice(colors)
    
    db.execute("""INSERT INTO users(id,name,email,password_hash,phone,roll_no,department,avatar_color,verified,otp,otp_expires,role,created_at)
                  VALUES(?,?,?,?,?,?,?,?,0,?,?,?,?)""",
               (uid, data.name, data.email, hash_password(data.password),
                data.phone, data.roll_no, data.department, color,
                otp, otp_exp, "user", now()))
    db.commit()
    db.close()
    
    bg.add_task(email_welcome, data.email, data.name, otp)
    return {"message": "Registration successful. Check your email for OTP.", "user_id": uid}

@app.post("/api/auth/verify-otp")
async def verify_otp(data: VerifyOTPModel):
    db = get_db()
    user = db.execute("SELECT * FROM users WHERE email=?", (data.email,)).fetchone()
    if not user:
        db.close()
        raise HTTPException(404, "User not found")
    if user["otp"] != data.otp:
        db.close()
        raise HTTPException(400, "Invalid OTP")
    if datetime.fromisoformat(user["otp_expires"]) < datetime.utcnow():
        db.close()
        raise HTTPException(400, "OTP expired")
    
    db.execute("UPDATE users SET verified=1, otp=NULL, otp_expires=NULL WHERE email=?", (data.email,))
    db.commit()
    
    token = make_jwt(user["id"], user["role"], user["email"])
    result = dict(user)
    db.close()
    return {"token": token, "user": {k: result[k] for k in ["id","name","email","phone","roll_no","department","avatar_color","role","created_at"]}}

@app.post("/api/auth/resend-otp")
async def resend_otp(data: ForgotPasswordModel, bg: BackgroundTasks):
    db = get_db()
    user = db.execute("SELECT * FROM users WHERE email=?", (data.email,)).fetchone()
    if not user:
        db.close()
        raise HTTPException(404, "User not found")
    otp = gen_otp()
    otp_exp = (datetime.utcnow() + timedelta(minutes=10)).isoformat()
    db.execute("UPDATE users SET otp=?, otp_expires=? WHERE email=?", (otp, otp_exp, data.email))
    db.commit()
    db.close()
    bg.add_task(email_welcome, data.email, user["name"], otp)
    return {"message": "OTP resent"}

@app.post("/api/auth/login")
async def login(data: LoginModel):
    db = get_db()
    user = db.execute("SELECT * FROM users WHERE email=?", (data.email,)).fetchone()
    if not user or user["password_hash"] != hash_password(data.password):
        db.close()
        raise HTTPException(401, "Invalid credentials")
    if not user["verified"]:
        db.close()
        raise HTTPException(403, "Email not verified")
    
    db.execute("UPDATE users SET last_login=? WHERE id=?", (now(), user["id"]))
    db.commit()
    token = make_jwt(user["id"], user["role"], user["email"])
    result = dict(user)
    db.close()
    return {"token": token, "user": {k: result[k] for k in ["id","name","email","phone","roll_no","department","avatar_color","role","created_at","last_login"]}}

@app.post("/api/auth/forgot-password")
async def forgot_password(data: ForgotPasswordModel, bg: BackgroundTasks):
    db = get_db()
    user = db.execute("SELECT * FROM users WHERE email=?", (data.email,)).fetchone()
    if not user:
        db.close()
        return {"message": "If that email exists, an OTP will be sent."}
    otp = gen_otp()
    otp_exp = (datetime.utcnow() + timedelta(minutes=10)).isoformat()
    db.execute("UPDATE users SET reset_token=?, reset_expires=? WHERE email=?", (otp, otp_exp, data.email))
    db.commit()
    db.close()
    bg.add_task(email_otp_reset, data.email, user["name"], otp)
    return {"message": "OTP sent to your email"}

@app.post("/api/auth/reset-password")
async def reset_password(data: ResetPasswordModel):
    db = get_db()
    user = db.execute("SELECT * FROM users WHERE email=?", (data.email,)).fetchone()
    if not user or user["reset_token"] != data.otp:
        db.close()
        raise HTTPException(400, "Invalid OTP")
    if datetime.fromisoformat(user["reset_expires"]) < datetime.utcnow():
        db.close()
        raise HTTPException(400, "OTP expired")
    db.execute("UPDATE users SET password_hash=?, reset_token=NULL, reset_expires=NULL WHERE email=?",
               (hash_password(data.new_password), data.email))
    db.commit()
    db.close()
    return {"message": "Password reset successful"}

@app.get("/api/auth/me")
async def get_me(user=Depends(require_user)):
    db = get_db()
    u = db.execute("SELECT id,name,email,phone,roll_no,department,avatar_color,role,created_at,last_login FROM users WHERE id=?", (user["sub"],)).fetchone()
    db.close()
    if not u:
        raise HTTPException(404, "User not found")
    return dict(u)

@app.put("/api/auth/profile")
async def update_profile(data: UpdateProfileModel, user=Depends(require_user)):
    db = get_db()
    fields = {k: v for k, v in data.dict().items() if v is not None}
    if fields:
        sets = ", ".join(f"{k}=?" for k in fields)
        db.execute(f"UPDATE users SET {sets} WHERE id=?", (*fields.values(), user["sub"]))
        db.commit()
    u = db.execute("SELECT id,name,email,phone,roll_no,department,avatar_color,role,created_at FROM users WHERE id=?", (user["sub"],)).fetchone()
    db.close()
    return dict(u)

# ─────────────────────────────────────────────────────────────────────────────
# TICKET ROUTES
# ─────────────────────────────────────────────────────────────────────────────
@app.post("/api/tickets")
async def create_ticket(data: TicketModel, bg: BackgroundTasks, user=Depends(require_user)):
    db = get_db()
    u = db.execute("SELECT * FROM users WHERE id=?", (user["sub"],)).fetchone()
    tid = gen_id()
    t_now = now()
    db.execute("""INSERT INTO tickets(id,user_id,name,email,phone,roll_no,dept,category,priority,subject,description,status,anonymous,file_name,deadline,created_at,updated_at)
                  VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
               (tid, user["sub"], u["name"], u["email"], data.phone or u["phone"], u["roll_no"],
                data.dept, data.category, data.priority, data.subject, data.description,
                "Open", int(data.anonymous), data.file_name, data.deadline, t_now, t_now))
    push_notif(db, user["sub"], "Complaint Submitted", f"Ticket {tid} submitted successfully.", "submit")
    db.commit()
    db.close()
    bg.add_task(email_ticket_submitted, u["email"], u["name"], tid, data.subject, data.priority)
    bg.add_task(email_admin_new_ticket, tid, data.subject, data.priority, data.dept, u["name"])
    return {"ticket_id": tid, "message": "Ticket submitted"}

@app.get("/api/tickets")
async def list_tickets(user=Depends(require_user)):
    db = get_db()
    if user.get("role") == "admin":
        rows = db.execute("SELECT * FROM tickets ORDER BY created_at DESC").fetchall()
    else:
        rows = db.execute("SELECT * FROM tickets WHERE user_id=? ORDER BY created_at DESC", (user["sub"],)).fetchall()
    result = []
    for r in rows:
        t = dict(r)
        t["responses"] = [dict(x) for x in db.execute("SELECT * FROM responses WHERE ticket_id=? ORDER BY created_at", (t["id"],)).fetchall()]
        result.append(t)
    db.close()
    return result

@app.get("/api/tickets/{tid}")
async def get_ticket(tid: str, user=Depends(require_user)):
    db = get_db()
    if user.get("role") == "admin":
        t = db.execute("SELECT * FROM tickets WHERE id=?", (tid,)).fetchone()
    else:
        t = db.execute("SELECT * FROM tickets WHERE id=? AND user_id=?", (tid, user["sub"])).fetchone()
    if not t:
        db.close()
        raise HTTPException(404, "Ticket not found")
    result = dict(t)
    result["responses"] = [dict(x) for x in db.execute("SELECT * FROM responses WHERE ticket_id=? ORDER BY created_at", (tid,)).fetchall()]
    result["feedback"] = db.execute("SELECT * FROM feedbacks WHERE ticket_id=?", (tid,)).fetchone()
    if result["feedback"]:
        result["feedback"] = dict(result["feedback"])
    db.close()
    return result

@app.post("/api/tickets/{tid}/respond")
async def add_response(tid: str, data: ResponseModel, bg: BackgroundTasks, user=Depends(require_user)):
    db = get_db()
    t = db.execute("SELECT * FROM tickets WHERE id=?", (tid,)).fetchone()
    if not t:
        db.close()
        raise HTTPException(404, "Ticket not found")
    
    is_admin = user.get("role") == "admin"
    if not is_admin and t["user_id"] != user["sub"]:
        db.close()
        raise HTTPException(403, "Not authorized")
    
    u = db.execute("SELECT name FROM users WHERE id=?", (user["sub"],)).fetchone()
    author_name = u["name"] if u else "Unknown"
    author_type = "admin" if is_admin else "user"
    
    db.execute("INSERT INTO responses(id,ticket_id,author,author_type,message,created_at) VALUES(?,?,?,?,?,?)",
               (gen_id("MSG"), tid, author_name, author_type, data.message, now()))
    db.execute("UPDATE tickets SET updated_at=? WHERE id=?", (now(), tid))
    
    if is_admin:
        push_notif(db, t["user_id"], "Admin Replied", f"Ticket {tid}: {data.message[:60]}...", "reply")
    
    db.commit()
    db.close()
    return {"message": "Response added"}

@app.put("/api/tickets/{tid}/status")
async def update_ticket_status(tid: str, data: StatusModel, bg: BackgroundTasks, admin=Depends(require_admin)):
    db = get_db()
    t = db.execute("SELECT * FROM tickets WHERE id=?", (tid,)).fetchone()
    if not t:
        db.close()
        raise HTTPException(404, "Ticket not found")
    db.execute("UPDATE tickets SET status=?, updated_at=? WHERE id=?", (data.status, now(), tid))
    push_notif(db, t["user_id"], f"Ticket {data.status}", f"Your ticket {tid} is now {data.status}.", "status")
    db.commit()
    db.close()
    if data.status == "Resolved":
        bg.add_task(email_ticket_resolved, t["email"], t["name"], tid, t["subject"], data.message or "")
    return {"message": "Status updated"}

@app.delete("/api/tickets/{tid}")
async def delete_ticket(tid: str, admin=Depends(require_admin)):
    db = get_db()
    db.execute("DELETE FROM tickets WHERE id=?", (tid,))
    db.execute("DELETE FROM responses WHERE ticket_id=?", (tid,))
    db.commit()
    db.close()
    return {"message": "Deleted"}

# ─────────────────────────────────────────────────────────────────────────────
# FEEDBACK
# ─────────────────────────────────────────────────────────────────────────────
@app.post("/api/feedback")
async def submit_feedback(data: FeedbackModel, user=Depends(require_user)):
    db = get_db()
    existing = db.execute("SELECT id FROM feedbacks WHERE ticket_id=? AND user_id=?", (data.ticket_id, user["sub"])).fetchone()
    if existing:
        db.close()
        raise HTTPException(400, "Feedback already submitted")
    t = db.execute("SELECT * FROM tickets WHERE id=? AND user_id=?", (data.ticket_id, user["sub"])).fetchone()
    if not t or t["status"] != "Resolved":
        db.close()
        raise HTTPException(400, "Ticket must be resolved first")
    db.execute("INSERT INTO feedbacks(id,ticket_id,user_id,rating,comment,created_at) VALUES(?,?,?,?,?,?)",
               (gen_id("FB"), data.ticket_id, user["sub"], data.rating, data.comment, now()))
    db.commit()
    db.close()
    return {"message": "Feedback submitted"}

# ─────────────────────────────────────────────────────────────────────────────
# NOTIFICATIONS
# ─────────────────────────────────────────────────────────────────────────────
@app.get("/api/notifications")
async def get_notifications(user=Depends(require_user)):
    db = get_db()
    rows = db.execute("SELECT * FROM notifications WHERE user_id=? ORDER BY created_at DESC LIMIT 50", (user["sub"],)).fetchall()
    db.close()
    return [dict(r) for r in rows]

@app.put("/api/notifications/read-all")
async def read_all_notifications(user=Depends(require_user)):
    db = get_db()
    db.execute("UPDATE notifications SET read=1 WHERE user_id=?", (user["sub"],))
    db.commit()
    db.close()
    return {"message": "All read"}

# ─────────────────────────────────────────────────────────────────────────────
# ANNOUNCEMENTS
# ─────────────────────────────────────────────────────────────────────────────
@app.get("/api/announcements")
async def get_announcements():
    db = get_db()
    rows = db.execute("SELECT * FROM announcements ORDER BY created_at DESC").fetchall()
    db.close()
    return [dict(r) for r in rows]

@app.post("/api/announcements")
async def post_announcement(data: AnnouncementModel, admin=Depends(require_admin)):
    db = get_db()
    a = db.execute("SELECT name FROM users WHERE id=?", (admin["sub"],)).fetchone()
    aid = gen_id("ANN")
    db.execute("INSERT INTO announcements(id,title,body,type,dept,admin_name,created_at) VALUES(?,?,?,?,?,?,?)",
               (aid, data.title, data.body, data.type, data.dept, a["name"] if a else "Admin", now()))
    db.commit()
    db.close()
    return {"id": aid, "message": "Announcement posted"}

@app.delete("/api/announcements/{aid}")
async def delete_announcement(aid: str, admin=Depends(require_admin)):
    db = get_db()
    db.execute("DELETE FROM announcements WHERE id=?", (aid,))
    db.commit()
    db.close()
    return {"message": "Deleted"}

# ─────────────────────────────────────────────────────────────────────────────
# STATS / ANALYTICS
# ─────────────────────────────────────────────────────────────────────────────
@app.get("/api/stats")
async def get_stats(user=Depends(get_current_user)):
    db = get_db()
    total = db.execute("SELECT COUNT(*) as c FROM tickets").fetchone()["c"]
    open_ = db.execute("SELECT COUNT(*) as c FROM tickets WHERE status='Open'").fetchone()["c"]
    prog = db.execute("SELECT COUNT(*) as c FROM tickets WHERE status='In Progress'").fetchone()["c"]
    resolved = db.execute("SELECT COUNT(*) as c FROM tickets WHERE status='Resolved'").fetchone()["c"]
    feedbacks_all = db.execute("SELECT rating FROM feedbacks").fetchall()
    avg_rating = round(sum(f["rating"] for f in feedbacks_all) / len(feedbacks_all), 1) if feedbacks_all else 0
    db.close()
    return {"total": total, "open": open_, "in_progress": prog, "resolved": resolved, "avg_rating": avg_rating}

@app.get("/api/analytics")
async def get_analytics(admin=Depends(require_admin)):
    db = get_db()
    cats = db.execute("SELECT category, COUNT(*) as c FROM tickets GROUP BY category ORDER BY c DESC").fetchall()
    depts = db.execute("SELECT dept, COUNT(*) as c FROM tickets GROUP BY dept ORDER BY c DESC").fetchall()
    priorities = db.execute("SELECT priority, COUNT(*) as c FROM tickets GROUP BY priority").fetchall()
    statuses = db.execute("SELECT status, COUNT(*) as c FROM tickets GROUP BY status").fetchall()
    ratings = db.execute("SELECT rating, COUNT(*) as c FROM feedbacks GROUP BY rating ORDER BY rating").fetchall()
    recent = db.execute("SELECT DATE(created_at) as d, COUNT(*) as c FROM tickets GROUP BY DATE(created_at) ORDER BY d DESC LIMIT 7").fetchall()
    db.close()
    return {
        "by_category": [dict(r) for r in cats],
        "by_dept": [dict(r) for r in depts],
        "by_priority": [dict(r) for r in priorities],
        "by_status": [dict(r) for r in statuses],
        "ratings": [dict(r) for r in ratings],
        "recent_trend": [dict(r) for r in recent],
    }

# ─────────────────────────────────────────────────────────────────────────────
# AI CHATBOT
# ─────────────────────────────────────────────────────────────────────────────
CHATBOT_RESPONSES = {
    "how to submit": "To submit a complaint: Click **Submit** in the navigation → Fill in your department, category, subject, and description → Click Submit. You'll receive a Ticket ID via email. 📝",
    "track": "To track your complaint: Go to **My Tickets** after logging in. You can see real-time status, admin responses, and SLA timeline for each of your tickets. 🔍",
    "sla": "**SLA (Service Level Agreement)** defines resolution timeframes:\n- 🚨 Critical: 4 hours\n- 🔴 High: 24 hours\n- 🟡 Medium: 48 hours\n- 🟢 Low: 120 hours",
    "anonymous": "Yes! You can submit **anonymously** by checking the Anonymous option. Your name is hidden publicly, but admin can still see your details for resolution. 🔒",
    "password": "To reset your password: Click **Forgot Password** on the login page → Enter your email → Get OTP in email → Enter OTP → Set new password. 🔐",
    "feedback": "After your complaint is **Resolved**, you can rate your experience. Go to My Tickets → Click your resolved ticket → Rate with emojis and add a comment. 😊",
    "status": "Ticket statuses:\n- **Open**: Received, not yet reviewed\n- **In Progress**: Being worked on\n- **Resolved**: Issue fixed\nYou'll get email notifications on every update. ✅",
    "login": "Use your registered **email and password** to login. If you don't have an account, register and verify via the OTP sent to your email. 🔑",
    "contact": f"For urgent issues, email us at **{SMTP_EMAIL}** or submit a Critical priority complaint. We aim to respond within 4 hours for critical cases. 📧",
    "hello": "Hello! 👋 I'm **ResolveBot**, your AI assistant for ResolveNow. I can help you with submitting complaints, tracking tickets, account issues, and more. What do you need help with?",
    "hi": "Hi there! 👋 I'm **ResolveBot**. How can I assist you today?",
    "help": "I can help you with:\n- 📝 How to submit a complaint\n- 🔍 Tracking your ticket\n- 🔐 Password reset\n- ⏱️ Understanding SLA\n- 📊 Complaint categories\n- 💬 General questions\n\nJust ask away!",
    "category": "Complaint categories:\n- 🏗️ Infrastructure Issue\n- 🛎️ Service Complaint\n- ⚠️ Misconduct\n- 💰 Financial Dispute\n- 📚 Academic Issue\n- 💻 Technical Problem\n- ⏰ Delay / No Response\n- 💬 General Feedback",
    "otp": "OTPs are sent to your registered email and are **valid for 10 minutes**. Check your spam folder if not received. You can resend from the verification page. 📨",
    "delete": "You cannot delete a submitted complaint. However, if submitted in error, contact the admin or submit a follow-up comment explaining the situation. 🗑️",
    "response time": "Response times by priority:\n- 🚨 Critical: ~4 hours\n- 🔴 High: ~24 hours\n- 🟡 Medium: ~48 hours\n- 🟢 Low: ~5 days",
    "bye": "Goodbye! 👋 Stay assured — ResolveNow is here whenever you need help. Your complaints matter! ✨",
    "thank": "You're welcome! 😊 Happy to help. Don't hesitate to reach out anytime.",
}

@app.post("/api/chat")
async def chat(data: ChatModel, user=Depends(get_current_user)):
    msg = data.message.lower().strip()
    
    # Find best match
    response = None
    for keyword, reply in CHATBOT_RESPONSES.items():
        if keyword in msg:
            response = reply
            break
    
    if not response:
        if any(w in msg for w in ["complaint","issue","problem","grievance"]):
            response = "I understand you have a concern. You can **submit a new complaint** by clicking the Submit tab, or track an existing one in **My Tickets**. For urgent matters, set priority to Critical. 🎯"
        elif any(w in msg for w in ["email","mail","message"]):
            response = f"You can reach our support team at **{SMTP_EMAIL}**. We'll respond within 24 hours. For faster resolution, submit a complaint through the platform. 📧"
        else:
            response = "I'm not sure about that. Here's what I can help with:\n- 📝 Submitting complaints\n- 🔍 Tracking tickets  \n- 🔐 Account & password\n- ⏱️ SLA & response times\n- 📋 Complaint categories\n\nCould you rephrase your question? 🤖"
    
    # Save to session if logged in
    if user and data.session_id:
        db = get_db()
        session = db.execute("SELECT * FROM chat_sessions WHERE id=?", (data.session_id,)).fetchone()
        if session:
            messages = json.loads(session["messages"])
            messages.append({"role": "user", "content": data.message, "time": now_local()})
            messages.append({"role": "bot", "content": response, "time": now_local()})
            db.execute("UPDATE chat_sessions SET messages=? WHERE id=?", (json.dumps(messages), data.session_id))
        else:
            messages = [
                {"role": "user", "content": data.message, "time": now_local()},
                {"role": "bot", "content": response, "time": now_local()}
            ]
            db.execute("INSERT INTO chat_sessions(id,user_id,messages,created_at) VALUES(?,?,?,?)",
                       (data.session_id, user["sub"] if user else "", json.dumps(messages), now()))
        db.commit()
        db.close()
    
    return {"response": response, "session_id": data.session_id or gen_id("CHAT")}

# ─────────────────────────────────────────────────────────────────────────────
@app.get("/")
def root():
    return {"app": "ResolveNow API", "version": "2.0.0", "status": "running"}

@app.get("/health")
def health():
    return {"status": "ok"}

import logging
import os, time, secrets, hashlib, smtplib
from email.message import EmailMessage
import bcrypt, jwt
SECRET = os.getenv("JWT_SECRET", "dev-secret-change-me")
def hash_pw(p): return bcrypt.hashpw(p.encode(), bcrypt.gensalt()).decode()
def check_pw(p, h):
    try: return bcrypt.checkpw(p.encode(), h.encode())
    except Exception: return False
def make_token(uid, role): return jwt.encode({"sub": str(uid), "role": role, "exp": int(time.time()) + 12 * 3600}, SECRET, algorithm="HS256")
def read_token(t): return jwt.decode(t, SECRET, algorithms=["HS256"])
def new_code(): return f"{secrets.randbelow(10**6):06d}"
def code_hash(email, code): return hashlib.sha256(f"{SECRET}|{email}|{code}".encode()).hexdigest()
_hits = {}
def too_many(key, limit, window):   # simple in-memory rate limit: True when more than `limit` calls in `window` seconds
    now = time.time()
    for k in [k for k, (_, exp) in _hits.items() if exp <= now]: del _hits[k]
    q = [t for t in _hits.get(key, ([], 0))[0] if now - t < window]
    if len(q) >= limit: _hits[key] = (q, now + window); return True
    q.append(now); _hits[key] = (q, now + window); return False
def smtp_on(): return bool(os.getenv("SMTP_HOST"))
def send_mail(to, subject, body):   # True = sent, False = SMTP not set (printed to console), None = SMTP failed
    host = os.getenv("SMTP_HOST")
    if not host: print(f"[DEV EMAIL] to={to} subject={subject}\n{body}"); return False
    m = EmailMessage(); m["From"] = os.getenv("SMTP_FROM") or os.getenv("SMTP_USER") or "no-reply@stepfi.example.com"; m["To"] = to; m["Subject"] = subject; m.set_content(body)
    port = int(os.getenv("SMTP_PORT", "587"))
    try:
        with (smtplib.SMTP_SSL(host, port, timeout=20) if port == 465 else smtplib.SMTP(host, port, timeout=20)) as s:
            if port != 465: s.starttls()
            if os.getenv("SMTP_USER"): s.login(os.getenv("SMTP_USER"), os.getenv("SMTP_PASS", ""))
            s.send_message(m)
        return True
    except Exception as e:
        logging.error("SMTP send failed: %s", e); return None

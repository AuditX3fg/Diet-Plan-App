"""Create .env with fresh random secrets. Refuses to replace an existing one."""
import base64, hashlib, hmac, json, os, secrets, sys, time
if os.path.exists(".env"): sys.exit(".env already exists, left unchanged")
b = lambda x: base64.urlsafe_b64encode(x).rstrip(b"=").decode()
secret = secrets.token_hex(32)
def key(role):
    now = int(time.time())
    head = b(json.dumps({"alg": "HS256", "typ": "JWT"}).encode())
    body = b(json.dumps({"role": role, "iss": "supabase", "iat": now, "exp": now + 10 * 365 * 86400}).encode())
    return f"{head}.{body}." + b(hmac.new(secret.encode(), f"{head}.{body}".encode(), hashlib.sha256).digest())
values = {
    "POSTGRES_PASSWORD": secrets.token_hex(24), "JWT_SECRET": secret,
    "ANON_KEY": key("anon"), "SERVICE_ROLE_KEY": key("service_role"),
    "PUBLIC_URL": "https://tawazon.2-24-42-211.sslip.io", "FUNCTION_SUPABASE_URL": "http://gateway:8000",
    "SITE_URL": "https://auditx3fg.github.io/Diet-Plan-App/", "RESEND_API_KEY": "",
}
fd = os.open(".env", os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
with os.fdopen(fd, "w") as f: f.writelines(f"{k}={v}\n" for k, v in values.items())
print(".env created")

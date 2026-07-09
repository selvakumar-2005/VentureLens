import crypto from "crypto";

const tokenSecret = process.env.JWT_SECRET || "venturelens-local-dev-secret";

export function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.pbkdf2Sync(password, salt, 120000, 64, "sha512").toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password, storedHash) {
  const [salt] = String(storedHash || "").split(":");
  if (!salt) return false;
  return hashPassword(password, salt) === storedHash;
}

export function createToken(user) {
  const payload = {
    id: user.id,
    name: user.name,
    email: user.email,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7
  };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = sign(body);
  return `${body}.${signature}`;
}

export function readToken(token) {
  const [body, signature] = String(token || "").split(".");
  if (!body || !signature || sign(body) !== signature) return null;

  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

function sign(value) {
  return crypto.createHmac("sha256", tokenSecret).update(value).digest("base64url");
}

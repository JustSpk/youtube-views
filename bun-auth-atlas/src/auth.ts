// FILE 4: Helpers for passwords and login tokens
import { SignJWT, jwtVerify } from "jose";

// ---------- Passwords ----------
// Bun has password hashing built in (bcrypt / argon2). No extra package needed.

export function hashPassword(password: string): Promise<string> {
  return Bun.password.hash(password); // "abc123" -> "$argon2id$v=19$m=65536..."
}

export function checkPassword(password: string, hash: string): Promise<boolean> {
  return Bun.password.verify(password, hash); // true if they match
}

// ---------- Tokens (JWT) ----------
// After login we give the user a "token": a signed ticket that says who they are.
// The browser sends it back on every request, so the user doesn't log in again.

const secretText = Bun.env.JWT_SECRET;
if (!secretText) {
  console.error("❌ JWT_SECRET is missing. Add it to your .env file.");
  process.exit(1);
}
const secret = new TextEncoder().encode(secretText);

export function createToken(userId: string): Promise<string> {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId) // "sub" = who this token belongs to
    .setIssuedAt()
    .setExpirationTime("1h") // the token stops working after 1 hour
    .sign(secret);
}

// Read the token from the "Authorization: Bearer <token>" header.
// Returns the user id, or null if there is no valid token.
export async function currentUserId(req: Request): Promise<string | null> {
  const header = req.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, secret);
    return payload.sub ?? null;
  } catch {
    return null; // wrong signature, expired, or broken token
  }
}

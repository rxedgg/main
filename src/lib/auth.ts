import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  createAuthSession,
  createAuthUser,
  deleteAuthSessionByTokenHash,
  getAuthUserByEmail,
  getAuthUserBySessionTokenHash
} from "@/lib/storefront-db";

const SESSION_COOKIE_NAME = "synth_era_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30;
const ADMIN_EMAIL = "rxedgg@gmail.com";

export type SessionUser = {
  id: string;
  email: string;
  isAdmin: boolean;
};

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function hashPassword(password: string, salt = randomBytes(16).toString("hex")) {
  const derivedKey = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derivedKey}`;
}

function verifyPassword(password: string, storedHash: string) {
  const [salt, expectedHash] = storedHash.split(":");

  if (!salt || !expectedHash) {
    return false;
  }

  const actualHash = scryptSync(password, salt, 64);
  const expectedBuffer = Buffer.from(expectedHash, "hex");

  if (actualHash.length !== expectedBuffer.length) {
    return false;
  }

  return timingSafeEqual(actualHash, expectedBuffer);
}

function hashSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function isAdminEmail(email: string) {
  return normalizeEmail(email) === ADMIN_EMAIL;
}

function buildLoginRedirect(nextPath: string, error?: string) {
  const params = new URLSearchParams();

  if (nextPath) {
    params.set("next", nextPath);
  }

  if (error) {
    params.set("error", error);
  }

  const query = params.toString();
  return query ? `/login?${query}` : "/login";
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  const user = await getAuthUserBySessionTokenHash(hashSessionToken(token));

  if (!user) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    isAdmin: isAdminEmail(user.email)
  };
}

export async function requireAdminUser(nextPath = "/admin") {
  const user = await getCurrentUser();

  if (!user) {
    redirect(buildLoginRedirect(nextPath, "signin"));
  }

  if (!user.isAdmin) {
    redirect(buildLoginRedirect(nextPath, "admin"));
  }

  return user;
}

export async function signUpWithEmail(email: string, password: string) {
  const normalizedEmail = normalizeEmail(email);

  if (!normalizedEmail || !normalizedEmail.includes("@")) {
    throw new Error("Please enter a valid email address.");
  }

  if (password.trim().length < 8) {
    throw new Error("Password must be at least 8 characters.");
  }

  const existingUser = await getAuthUserByEmail(normalizedEmail);

  if (existingUser) {
    throw new Error("An account with that email already exists.");
  }

  const user = await createAuthUser({
    email: normalizedEmail,
    passwordHash: hashPassword(password)
  });

  return {
    id: user.id,
    email: user.email,
    isAdmin: isAdminEmail(user.email)
  };
}

export async function signInWithEmail(email: string, password: string) {
  const normalizedEmail = normalizeEmail(email);
  const user = await getAuthUserByEmail(normalizedEmail);

  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw new Error("Incorrect email or password.");
  }

  return {
    id: user.id,
    email: user.email,
    isAdmin: isAdminEmail(user.email)
  };
}

export async function startSession(userId: string) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await createAuthSession({
    userId,
    tokenHash: hashSessionToken(token),
    expiresAt: expiresAt.toISOString()
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt
  });
}

export async function clearCurrentSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (token) {
    await deleteAuthSessionByTokenHash(hashSessionToken(token));
  }

  cookieStore.delete(SESSION_COOKIE_NAME);
}

export function getPostAuthRedirectPath(user: SessionUser, nextPath?: string) {
  if (user.isAdmin) {
    return nextPath && nextPath.startsWith("/") ? nextPath : "/admin";
  }

  return "/";
}

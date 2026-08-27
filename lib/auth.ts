import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { db } from "./db";
import { roleHome } from "./labels";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: string;
  siteId: string | null;
  organizationId: string | null;
  personId: string | null;
};

const cookieName = "avlu_session";

function secret() {
  return new TextEncoder().encode(process.env.AUTH_SECRET ?? "avlu-demo-dev-secret-not-for-production");
}

export async function createSession(user: SessionUser) {
  const token = await new SignJWT({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    siteId: user.siteId ?? "",
    organizationId: user.organizationId ?? "",
    personId: user.personId ?? "",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("14d")
    .sign(secret());
  const store = await cookies();
  store.set(cookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearSession() {
  const store = await cookies();
  store.delete(cookieName);
}

export async function getSession(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(cookieName)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return {
      id: payload.id as string,
      email: payload.email as string,
      name: payload.name as string,
      role: payload.role as string,
      siteId: (payload.siteId as string) || null,
      organizationId: (payload.organizationId as string) || null,
      personId: (payload.personId as string) || null,
    };
  } catch {
    return null;
  }
}

export async function requireUser() {
  const session = await getSession();
  if (!session) redirect("/giris");
  return session;
}

export async function requireRole(roles: string[]) {
  const user = await requireUser();
  if (!roles.includes(user.role)) redirect(roleHome[user.role] ?? "/giris");
  return user;
}

export async function loginWithPassword(
  email: string,
  password: string,
): Promise<{ error: string } | { ok: true; role: string }> {
  const user = await db.user.findUnique({ where: { email: email.trim().toLowerCase() } });
  if (!user) return { error: "E-posta veya şifre hatalı." };
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return { error: "E-posta veya şifre hatalı." };
  await createSession({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    siteId: user.siteId,
    organizationId: user.organizationId,
    personId: user.personId,
  });
  return { ok: true as const, role: user.role };
}

export async function currentSiteId(user: SessionUser) {
  if (user.role === "corporate" || !user.siteId) {
    const store = await cookies();
    const pinned = store.get("avlu_site")?.value;
    if (pinned && user.organizationId) {
      const allowed = await db.site.findFirst({
        where: { id: pinned, organizationId: user.organizationId },
      });
      if (allowed) return allowed.id;
    }
  }
  if (user.siteId) return user.siteId;
  const site = await db.site.findFirst({
    where: user.organizationId ? { organizationId: user.organizationId } : undefined,
    orderBy: { name: "asc" },
  });
  return site?.id ?? null;
}

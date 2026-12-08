export const configuredAuthSecret = process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET;

export const authFallbackMaterial = process.env.DATABASE_URL ?? "emam-reza-group-auth";

export async function hashAuthFallback(material = authFallbackMaterial) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(material));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

import { request, setSession, clearSession } from "./api.js";

export async function signIn(username, password) {
  const result = await request("/admin/login", {
    method: "POST",
    auth: false,
    body: { username, password }
  });
  if (!result.session || !result.user || !result.user.role) {
    throw new Error("The service did not return a valid workspace session.");
  }
  setSession(result.session);
  return result.user;
}

export async function getCurrentUser() {
  const result = await request("/admin/me");
  if (!result.user || !result.user.role) throw new Error("The current session is missing its role information.");
  return result.user;
}

export function signOut() { clearSession(); }

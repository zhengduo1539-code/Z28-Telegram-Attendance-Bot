const API_ROOT = "/api/support";
const SESSION_KEY = "cm_mall_support_admin_session";
let sessionToken = readSession();

function readSession() {
  try { return sessionStorage.getItem(SESSION_KEY) || ""; }
  catch { return ""; }
}

export function getSession() { return sessionToken; }

export function setSession(value) {
  sessionToken = typeof value === "string" ? value : "";
  try {
    if (sessionToken) sessionStorage.setItem(SESSION_KEY, sessionToken);
    else sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // The in-memory session remains usable when browser storage is restricted.
  }
}

export function clearSession() { setSession(""); }

export class ApiError extends Error {
  constructor(message, status = 0, payload = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

export async function request(path, options = {}) {
  const method = options.method || "GET";
  const headers = new Headers(options.headers || {});
  headers.set("Accept", "application/json");
  if (options.body !== undefined) headers.set("Content-Type", "application/json");
  if (sessionToken && options.auth !== false) headers.set("x-admin-session", sessionToken);

  const controller = new AbortController();
  const timeoutMs = Number.isFinite(options.timeoutMs) ? options.timeoutMs : 20000;
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);
  const externalSignal = options.signal;
  const relayAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) controller.abort();
    else externalSignal.addEventListener("abort", relayAbort, { once: true });
  }

  try {
    const response = await fetch(API_ROOT + path, {
      method,
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      cache: "no-store",
      credentials: "same-origin",
      redirect: "error",
      signal: controller.signal
    });

    const renewed = response.headers.get("x-admin-session-renewed");
    if (renewed && sessionToken) setSession(renewed);

    const raw = await response.text();
    let payload = {};
    try { payload = raw ? JSON.parse(raw) : {}; }
    catch { payload = { error: "The service returned an unreadable response." }; }

    if (!response.ok) {
      const error = new ApiError(payload.error || "The request could not be completed.", response.status, payload);
      if (response.status === 401 && options.auth !== false) {
        clearSession();
        window.dispatchEvent(new CustomEvent("cm-dashboard:session-expired"));
      }
      throw error;
    }
    return payload;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error?.name === "AbortError") {
      if (externalSignal?.aborted) throw error;
      throw new ApiError("The service did not respond in time. Check the connection and retry.");
    }
    if (error instanceof TypeError) throw new ApiError("The Z28 service could not be reached. Check the connection and retry.");
    throw error;
  } finally {
    window.clearTimeout(timeoutId);
    if (externalSignal) externalSignal.removeEventListener("abort", relayAbort);
  }
}

export function requestId() {
  // The Support API accepts only 32–64 hexadecimal characters for idempotency keys.
  // crypto.randomUUID() includes hyphens, so normalize it to the API's 32-char format.
  if (window.crypto?.randomUUID) return window.crypto.randomUUID().replaceAll("-", "").toLowerCase();
  const bytes = new Uint8Array(16);
  if (window.crypto?.getRandomValues) window.crypto.getRandomValues(bytes);
  else for (let index = 0; index < bytes.length; index += 1) bytes[index] = Math.floor(Math.random() * 256);
  return Array.from(bytes, value => value.toString(16).padStart(2, "0")).join("");
}

export function queryString(values) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined && value !== null && value !== "") query.set(key, String(value));
  }
  const text = query.toString();
  return text ? "?" + text : "";
}

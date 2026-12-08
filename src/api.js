const base = (
  import.meta.env.VITE_API_URL || "https://l3ptara-1.onrender.com"
).replace(/\/$/, "");

async function request(path, body, method = "POST") {
  const token = localStorage.getItem("token");
  const response = await fetch(base + "/api/" + path, {
    headers: {
      "Content-Type": "application/json",
      ...(token &&
        !path.startsWith("auth/") && { Authorization: "Bearer " + token }),
    },
    body: JSON.stringify(body),
    method,
    signal: AbortSignal.timeout(60000),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) {
    const error = new Error(
      result?.message || "Service unavailable. Please try again.",
    );
    error.status = response.status;
    throw error;
  }
  return result;
}

export const registerUser = (username, email, password) =>
  request("auth/register", { username, email, password });
export async function loginUser(email, password) {
  const { token } = await request("auth/login", { email, password });
  localStorage.setItem("token", token);
}
export const getProfile = () => request("user/profile", undefined, "GET");
export const saveProfile = (changes) =>
  request("user/profile", changes, "PATCH");
export const requestSageHint = (realm, problemId, step) =>
  request("sage/hint", { realm, problemId, step });
export const review = (realm, problemId, mode, text) =>
  request("sage/review", { realm, problemId, mode, text });
export const askSage = (body) => request("sage/ask", body);

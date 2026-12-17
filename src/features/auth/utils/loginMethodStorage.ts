export type LoginMethod = "google" | "apple";

const STORAGE_KEY = "belog:login-method";

export function saveLoginMethod(method: LoginMethod) {
  try {
    localStorage.setItem(STORAGE_KEY, method);
  } catch {
    return;
  }
}

export function getLoginMethod(): LoginMethod {
  try {
    return localStorage.getItem(STORAGE_KEY) === "apple" ? "apple" : "google";
  } catch {
    return "google";
  }
}

// Remembers where to send the user after login/sign-up (e.g. "Post a Job" → login → back to hiring).
// Read with getAfterLoginPath() (non-destructive, so several redirects agree);
// the destination page clears it with clearAfterLoginPath().
const KEY = "techpath-after-login";

export const setAfterLoginPath = (path) => {
  try {
    sessionStorage.setItem(KEY, path);
  } catch {
    /* storage unavailable — fall back to default redirect */
  }
};

export const getAfterLoginPath = (fallback = "/") => {
  try {
    const path = sessionStorage.getItem(KEY);
    // Only allow in-app paths
    return path && path.startsWith("/") && !path.startsWith("//") ? path : fallback;
  } catch {
    return fallback;
  }
};

export const clearAfterLoginPath = () => {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
};

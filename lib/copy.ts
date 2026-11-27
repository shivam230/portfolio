import { EMAIL } from "./data";

/** Copy the studio email; fall back to opening the mail app if the clipboard is blocked. */
export async function copyEmail() {
  try {
    await navigator.clipboard.writeText(EMAIL);
    return true;
  } catch {
    window.location.href = `mailto:${EMAIL}`;
    return false;
  }
}

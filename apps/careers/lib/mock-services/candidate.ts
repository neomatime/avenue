/**
 * MOCK. Nothing here leaves the browser: no authentication, email, upload or
 * submission happens. Each function marks a future backend integration point.
 */
const wait = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));

export const demoSignIn = () => wait();
export const demoSendVerification = () => wait(300);
export const demoRequestRecovery = () => wait();
export const demoUpload = () => wait(700);
export const demoSaveProfile = () => wait();

export async function demoVerifyCode(code: string) {
  await wait(300);
  return /^\d{6}$/.test(code);
}

export async function demoSubmitApplication(categorySlug: string, sequence: number) {
  await wait(800);
  return `AV-${categorySlug.slice(0, 3).toUpperCase()}-2026-${String(842 + sequence).padStart(5, "0")}`;
}

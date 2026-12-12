/*
 * A stand-in for signing in. The cookie only remembers that the button was pressed: it holds no
 * credentials and protects nothing. Real access control belongs to the future backend.
 */
export const SESSION = "talent_demo_session";

const write = (value: string, extra: string) => {
  document.cookie = `${SESSION}=${value}; path=/; samesite=lax${extra}`;
};

/** Without `keep`, the cookie ends when the browser closes. */
export const startSession = (keep: boolean) => write("1", keep ? `; max-age=${60 * 60 * 24 * 30}` : "");

export const endSession = () => write("", "; max-age=0");

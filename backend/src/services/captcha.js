/** Captcha check disabled so login, registration, and enquiries are never blocked. */
export async function checkCaptcha() {
  return 'disabled';
}

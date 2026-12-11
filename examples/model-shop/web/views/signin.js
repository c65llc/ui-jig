// auth.sign-in: a passwordless sign-in.
import { withoutOverlay } from "../ui.js";

export function render() {
  return `<h2 class="dialog__title">Welcome back, adventurer</h2>
  <p>We will email you a link. No password to forget.</p>
  <form data-act="signin"><label class="field"><span>Email</span><input name="email" type="email" value="painter@example.com" autocomplete="email"></label>
  <div class="dialog__actions"><a class="button button--quiet" href="${withoutOverlay()}">Not now</a><button class="button button--primary" type="submit">Email me a sign-in link</button></div></form>`;
}

// checkout.pay: pay for the bag; the files are digital, so no shipping.
import { byId, price } from "../data/catalog.js";
import { header, esc } from "../ui.js";
import { totals } from "./bag.js";
import { bundleCost } from "./bundle.js";

export function render({ state }) {
  const { total, saving } = totals(state);
  const lines = state.bag.map((l) => l.bundle ? `<li><span>Warband bundle · ${l.bundle.length} models</span><span>$${bundleCost(l.bundle).cost}</span></li>` : `<li><span>${esc(byId(l.id).name)} · ${l.licence}</span><span>$${price(byId(l.id), l.licence)}</span></li>`).join("");
  return `${header(state)}
<main class="page checkout">
  <form class="checkout__form" data-act="pay" novalidate>
    <h1>Checkout</h1>
    <p class="checkout__note">Digital files: no shipping, no waiting.</p>
    <label class="field"><span>Email for the receipt</span><input name="email" type="email" autocomplete="email" value="${state.signedIn ? "painter@example.com" : ""}" required></label>
    <label class="field"><span>Card number</span><input name="card" inputmode="numeric" autocomplete="cc-number" placeholder="4242 4242 4242 4242" required></label>
    <div class="field-row">
      <label class="field"><span>Expiry</span><input name="exp" placeholder="MM / YY" autocomplete="cc-exp" required></label>
      <label class="field"><span>CVC</span><input name="cvc" inputmode="numeric" autocomplete="cc-csc" placeholder="123" required></label>
    </div>
    <p class="field__error" data-error hidden>Fill in every field to pay. Any made-up card works: this shop is a demo.</p>
    <button class="button button--primary button--block checkout__pay" type="submit"${state.bag.length ? "" : " disabled"}>Pay $${total}</button>
  </form>
  <details class="checkout__summary" open><summary>Order summary · $${total}</summary><ul class="summary-lines">${lines}</ul>${saving ? `<p class="totals__saving">Bundle saving −$${saving}</p>` : ""}</details>
</main>`;
}

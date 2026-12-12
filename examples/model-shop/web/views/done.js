// checkout.done: the order is complete; the files are in the library.
import { header } from "../ui.js";

export function render({ state }) {
  return `${header(state)}
<main class="page done">
  <div class="done__card">
    <div class="done__seal" aria-hidden="true">◆</div>
    <h1>Your models are ready</h1>
    <p>A receipt is on its way. Every file is in your library, to download as often as you like.</p>
    <a class="button button--primary" href="#/library">Go to your library</a>
  </div>
</main>`;
}

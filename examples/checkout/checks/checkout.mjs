import { existsSync, readFileSync } from 'node:fs';

const gate = 'checkout';
const check = 'review-destination';
const cart = 'web/index.html';
const review = 'web/review/index.html';

function destinations(html) {
  // This fixture uses one static anchor with double-quoted attributes.
  const links = html.matchAll(/<a\b(?=[^>]*\bdata-checkout-continue\b)[^>]*>/g);
  return Array.from(links, ([tag]) => tag.match(/\bhref="([^"]*)"/)?.[1]);
}

function findProblems(links, reviewExists) {
  if (links.length !== 1 || links[0] !== './review/' || !reviewExists) {
    return [{
      file: cart,
      rule: check,
      message: 'The cart must have one Continue link pointing to the existing review page.',
    }];
  }
  return [];
}

const links = destinations(readFileSync(cart, 'utf8'));
const reviewExists = existsSync(review);
const flagged = findProblems(destinations('<a data-checkout-continue href="./"></a>'), true).length;
const ignored = findProblems(destinations('<a data-checkout-continue href="./review/"></a>'), true).length;

console.log(JSON.stringify({
  gate,
  checks: [{ id: check, scanned: links.length }],
  selftest: { flagged, ignored, ok: flagged === 1 && ignored === 0 },
  scanned: { files: 1 + Number(reviewExists), items: links.length },
  findings: findProblems(links, reviewExists),
  exemptions: [],
}));

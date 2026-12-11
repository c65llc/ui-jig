import assert from 'node:assert/strict';
import { test } from 'node:test';
import { attachWorkflowMotion } from '../src/scripts/workflow-motion.mjs';

function fixture(isReduced = false) {
  const board = new EventTarget();
  const classes = new Set();
  board.classList = { add: value => classes.add(value), remove: value => classes.delete(value) };
  board.contains = value => value === board;
  const preference = new EventTarget();
  preference.matches = isReduced;
  let pending;
  const clock = { setTimeout(callback, delay) { pending = { callback, delay }; return 1; }, clearTimeout() { pending = undefined; } };
  const event = (name, props = {}) => board.dispatchEvent(Object.assign(new Event(name), props));
  return { board, preference, clock, event, classes, get pending() { return pending; } };
}

test('plays once on attachment, ignores overlapping entries, and replays on mouse entry', () => {
  const f = fixture();
  attachWorkflowMotion(f.board, f.preference, f.clock);
  assert(f.classes.has('is-flowing'));
  assert.equal(f.pending.delay, 5300);
  const first = f.pending;
  f.event('pointerenter', { pointerType: 'mouse' });
  assert.equal(f.pending, first);
  f.pending.callback();
  assert(!f.classes.has('is-flowing'));
  assert.equal(f.pending, undefined);
  f.event('pointerenter', { pointerType: 'mouse' });
  assert(f.classes.has('is-flowing'));
});

test('touch entry does not replay, while keyboard entry does', () => {
  const f = fixture();
  attachWorkflowMotion(f.board, f.preference, f.clock);
  f.pending.callback();
  f.event('pointerenter', { pointerType: 'touch' });
  assert(!f.classes.has('is-flowing'));
  f.event('focusin', { relatedTarget: null });
  assert(f.classes.has('is-flowing'));
  f.pending.callback();
  f.event('focusin', { relatedTarget: f.board });
  assert(!f.classes.has('is-flowing'));
});

test('reduced motion prevents playback and stops an active pass immediately', () => {
  const f = fixture(true);
  attachWorkflowMotion(f.board, f.preference, f.clock);
  assert(!f.classes.has('is-flowing'));
  f.event('pointerenter', { pointerType: 'mouse' });
  assert.equal(f.pending, undefined);
  f.preference.matches = false;
  f.event('pointerenter', { pointerType: 'pen' });
  assert(f.classes.has('is-flowing'));
  f.preference.matches = true;
  f.preference.dispatchEvent(new Event('change'));
  assert(!f.classes.has('is-flowing'));
  assert.equal(f.pending, undefined);
});

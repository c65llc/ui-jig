---
id: saved-toast
noun: Saved toast
status: ruled
owner: system
cells:
  web: After a session, "Saved to history" pops up on toast-in, whose token waits 160 ms before it moves.
assertions:
  - {kind: gate-check, ref: "motion#delay", platform: web}
  - {kind: ui-test, ref: "toast pops after saving", platform: web}
motion: [toast-in]
---

@screen:session.done~saving moves to @screen:session.done~saved by itself
after a moment, or at once on a tap on @screen:session.done#saving, and @screen:session.done#toast pops up
on @token:toast-in. The token's delay is part of the motion, so the gate
holds it too. @screen:session.done#done goes back to @screen:today.home~practised
on a cross-fade.

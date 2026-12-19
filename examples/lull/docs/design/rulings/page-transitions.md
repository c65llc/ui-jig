---
id: page-transitions
noun: Page transitions
status: ruled
owner: system
cells:
  web: A pushed screen slides in a short way on push-in; a root screen, a dialog and a change of state on one screen cross-fade on fade.
assertions:
  - {kind: gate-check, ref: "motion#duration", platform: web}
  - {kind: ui-test, ref: "pages push and fade", platform: web}
motion: [push-in, fade]
---

These are the defaults `starboard.yaml` sets under `design.transitions`:
@screen:history.list and @screen:settings.main arrive on @token:push-in, and
their Back buttons (@screen:history.list#back, @screen:settings.main#back)
return to Today on @token:fade, as
@screen:today.home and @screen:session.menu on @token:fade. A long press on a
card in @screen:today.home#sessions opens @screen:session.menu, as its More
button does; @screen:session.menu#close or Escape closes it.

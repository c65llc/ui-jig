---
id: primary-button
noun: Buttons
status: ruled
owner: os
cells:
  ios: One filled pill per screen in button-bg, at least button-target tall; other actions are quiet, in button-quiet-ink.
  android: One filled pill per screen in button-bg, at least button-target tall; other actions are quiet text buttons in button-quiet-ink.
  web: One filled pill per screen in button-bg, at least button-target tall; other actions are quiet, in button-quiet-ink.
assertions:
  - {kind: gate-check, ref: "ninefold#no-literal-colour", platform: web}
  - {kind: gate-check, ref: "ninefold#no-literal-colour", platform: ios}
  - {kind: gate-check, ref: "ninefold#no-literal-colour", platform: android}
---

@component:button. One filled action per screen says what the screen is for:
Start on @screen:home.start, Resume on @screen:play.pause, Next puzzle on
@screen:play.solved.

---
id: primary-button
noun: Primary button
status: ruled
owner: system
cells:
  web: A filled pill in the accent colour, never smaller than the button target.
assertions:
  - {kind: gate-check, ref: "greenhouse#button-target", platform: web}
---

Each screen has at most one primary action, drawn as @component:button.
Its fill is @token:button-bg, its label @token:button-ink, and its height and
width never drop below @token:button-target, which Airframe keeps at 44px or
more at every density.

On @screen:plants.list the primary action @screen:plants.list#add opens
@screen:plants.add.

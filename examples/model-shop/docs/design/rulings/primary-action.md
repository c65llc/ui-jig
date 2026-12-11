---
id: primary-action
noun: Primary action
status: ruled
owner: system
cells:
  web: One filled button per view in the collection's accent, never smaller than the button target; every other action is outlined or quiet.
assertions:
  - {kind: gate-check, ref: "hoardstone#button-target", platform: web}
---

The primary action is @component:button filled with @token:button-bg, its
label in @token:button-ink. Its height never drops below
@token:button-target, so it stays a comfortable thumb target on a phone.

The accent follows the collection: ember for tabletop models, verdigris for
print gear, so @screen:store.home#hero-shop changes colour when the shopper
switches @screen:store.home#collection.

---
id: model-card
noun: Model card
status: ruled
owner: system
cells:
  web: A raised card with the render on top and the name, sculptor, rating and price below; the name opens the model, the sculptor opens their page.
assertions:
  - {kind: gate-check, ref: "hoardstone#card-opens-model", platform: web}
---

Every grid and shelf of models is made of @component:model-card, the same
card as the Starboard widget @widget:model-card. It sits on
@token:model-card-bg with @token:model-card-radius corners and the name in
@token:model-card-title. A @component:badge marks pre-supported and new
models, and a @component:rating shows the stars.

The name opens @screen:model.detail; nothing else on the card adds to the
bag, so a shopper always sees the model before buying it.

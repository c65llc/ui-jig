---
id: plant-card
noun: Plant card
status: ruled
owner: system
cells:
  web: One raised card per plant, name over species and schedule, the whole card a link to the plant.
assertions:
  - {kind: gate-check, ref: "greenhouse#add-destination", platform: web}
---

The list on @screen:plants.list is a stack of @component:plant-card. A card
sits on @token:plant-card-bg with @token:plant-card-radius corners and
@token:plant-card-pad inside. The whole card opens @screen:plants.detail.

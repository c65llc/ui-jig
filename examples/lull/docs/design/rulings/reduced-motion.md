---
id: reduced-motion
noun: Reduced motion
status: ruled
owner: system
cells:
  web: With reduced motion, from the system or from Settings, nothing travels; every transition plays its motion:reduced value and the orb paces with its glow.
assertions:
  - {kind: gate-check, ref: "lull#travel-scaled", platform: web}
  - {kind: gate-check, ref: "lull#token-named", platform: web}
  - {kind: ui-test, ref: "reduced motion fades", platform: web}
---

@screen:settings.main#reduce-motion turns motion down whatever the system
says; left off, Lull follows the system's setting. Either way the root
element answers to the `motion:reduced` mode of the design system, and every
distance in the CSS is multiplied by `--travel`, which is 0 then.

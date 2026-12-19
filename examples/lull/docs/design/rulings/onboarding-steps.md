---
id: onboarding-steps
noun: Onboarding steps
status: ruled
owner: system
cells:
  web: Welcome cards slide one step on the step token, by a horizontal swipe or by Back and Next.
assertions:
  - {kind: gate-check, ref: "motion#duration", platform: web}
  - {kind: ui-test, ref: "welcome cards step", platform: web}
motion: [step]
---

Swiping @screen:welcome.intro#card-breathe or @screen:welcome.intro#card-focus
left moves to the next card on @token:step, and swiping
@screen:welcome.intro#card-focus or @screen:welcome.intro#card-wind-down
right moves back. @screen:welcome.intro#next-to-focus, @screen:welcome.intro#next-to-wind-down,
@screen:welcome.intro#back-to-breathe and @screen:welcome.intro#back-to-focus
do the same for people who don't swipe.
With reduced motion the cards swap without sliding.

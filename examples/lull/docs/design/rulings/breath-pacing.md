---
id: breath-pacing
noun: Breath pacing
status: ruled
owner: system
cells:
  web: The orb swells for a whole inhale on breath-in and shrinks for a whole exhale on breath-out; the timer waits exactly as long as the motion-duration-breath token.
assertions:
  - {kind: gate-check, ref: "motion#duration", platform: web}
  - {kind: gate-check, ref: "lull#breath-reads-token", platform: web}
  - {kind: gate-check, ref: "lull#reduced-glow", platform: web}
  - {kind: ui-test, ref: "orb paces the breath", platform: web}
motion: [breath-in, breath-out]
---

@screen:session.breathe~inhale swells @screen:session.breathe#orb on
@token:breath-in, @screen:session.breathe~hold keeps it still, and
@screen:session.breathe~exhale shrinks it on @token:breath-out. The
animation is the pacing, so the timer that moves between the states reads
the same duration token rather than a number of its own.

Each cue moves on by itself: @screen:session.breathe#cue-inhale and
@screen:session.breathe#cue-exhale after one breath token,
@screen:session.breathe#cue-hold after the pattern's hold. Tapping a cue or
@screen:session.breathe#orb, or pressing space, pauses the session in
@screen:session.breathe~paused, and @screen:session.breathe#resume starts
again on an inhale. With reduced motion the orb keeps its size
and its glow brightens and dims over the same four seconds.

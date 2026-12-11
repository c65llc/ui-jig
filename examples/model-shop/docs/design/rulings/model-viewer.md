---
id: model-viewer
noun: 3D viewer
status: ruled
owner: system
cells:
  web: A drag-to-turn stage with Painted, Grey and Supports modes, a slice control and a 32 mm reference; a sheet on a phone, a centred panel on a desktop.
assertions:
  - {kind: gate-check, ref: "hoardstone#viewer-modes", platform: web}
---

Buyers of printable models want to know two things a photo does not show:
how big it is and where the supports go. @screen:model.viewer answers both
with @screen:model.viewer#scale-ref and @screen:model.viewer#mode-supports.
The stage is @token:viewer-stage, and every control is at least
@token:viewer-control-target.

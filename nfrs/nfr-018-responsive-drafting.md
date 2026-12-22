---
id: NFR-018
type: nfr
title: Responsive drafting
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-005]
---

# NFR-018 Responsive drafting

**Requirement.** SpecGait adds little delay to the model's own: the draft updates as the reply arrives.

**Measure.** SpecGait's own time per turn, excluding the model, is under 300 milliseconds at the 95th percentile on the reference machine; the first words of a reply appear as soon as the model sends them.

---
id: NFR-014
type: nfr
title: Fast size check
version: 1
status: approved
owner: rajeshjaluka
derives_from: [EP-003]
---

# NFR-014 Fast size check

**Requirement.** The review-size check is quick enough to run on every push.

**Measure.** Under 5 seconds for a pull request of 5,000 changed lines across 500 files, on the CI runner.

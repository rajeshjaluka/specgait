---
id: ST-003-004
type: story
title: Plan a sprint's increments
version: 1
status: approved
owner: rajeshjaluka
derives_from: [EP-003]
governed_by: [FND-002]
---

# ST-003-004 Plan a sprint's increments

As a developer, I want SpecGait to propose the increments for a sprint's scope, in an order that builds, so that every item lands in exactly one pull request and dependent work is merged after what it needs.

**Constraint it targets:** Every item in scope lands in exactly one increment, in a buildable order.

**Graph entities it touches:** Sprint scope, Increment, Build order.

**Why.** In Sprint 001, ST-001-007 had to be built before ST-001-003; the order was worked out by hand.

Assertions are in `assertions/` with IDs starting `BA-003-004-`.

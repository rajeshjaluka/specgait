---
id: OQ-009
type: open-question
title: Sign-in
version: 1
status: approved
owner: rajeshjaluka
derives_from: [EP-002]
affects: [BA-002-008-001, BA-002-008-002]
---

# OQ-009 Sign-in

**Question.** How do people sign in?

**Proposed answer.** With their GitHub account, mapped by username to members in FND-003. Other identity providers come later behind the same adapter.

**Decision.** Sign in should be implemented using lightweight open-source framework like Better-Auth or Auth.js. Use the framework to implement sign in using application's internal database table of users. It should be configurable to use other identity providers later or integrate with an organization's existing single sign on (SSO) mechanism.

**Effect on the spec (added by the Coding Agent).** BA-002-008-001 now uses the application's own user store, and BA-002-008-004 adds external identity providers and SSO. Choosing the library (Better Auth or Auth.js) is a Phase 4 ADR; Auth.js is now maintained by the Better Auth team, so Better Auth is the likely choice. The account store is allowed by NFR-009.

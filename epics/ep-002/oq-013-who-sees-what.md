---
id: OQ-013
type: open-question
title: Who sees what
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-002]
affects: [BA-002-008-002]
---

# OQ-013 Who sees what

**Question.** Can every signed-in user see every artifact?

**Proposed answer.** Yes, within one repository. Finer permissions are out of scope.

**Decision.** A user can only see artifact types that are part of the workflow stage they are responsible for. For example, a business user can only see the business requirements artifacts, and a technical user can only see the technical requirements artifacts. The system should allow administrator to configure which role can create, edit, and see which artifact types. 

**Effect on the spec (added by the Coding Agent).** Added ST-002-009 with BA-002-009-001 to BA-002-009-005. An administrator configures see, create and edit per role and artifact type. How restricted artifacts appear in traces is OQ-015. The out-of-scope line on permissions is removed.

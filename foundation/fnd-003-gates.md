---
id: FND-003
type: foundation
title: Autonomy, approval groups and quorums
version: 1
status: approved
owner: rajeshjaluka
---

# FND-003 Autonomy, approval groups and quorums

This file answers two questions: how much an agent may do in each phase, and who approves each gate.

## People and roles

The build currently has one person, so each role is a group of one with a quorum of one. The structure is ready for more members.

| Person | Roles |
| --- | --- |
| rajeshjaluka | Business User, Product Manager, Developer, Tech Lead, Release Owner |

## Approval groups

```yaml
groups:
  tech-lead:
    members: [rajeshjaluka (tech-lead)]
    quorum: 1
    quorum_scope: overall
  business-user:
    members: [rajeshjaluka (business-user)]
    quorum: 1
    quorum_scope: overall
  developer:
    members: [rajeshjaluka (developer)]
    quorum: 1
    quorum_scope: overall
  business-and-developer:
    members: [rajeshjaluka (business-user), rajeshjaluka (developer)]
    quorum: 1
    quorum_scope: per_role
  release-owner:
    members: [rajeshjaluka (release-owner)]
    quorum: 1
    quorum_scope: overall
```

Rules:

1. A quorum is a number greater than zero, or a percentage from 1 to 100, and cannot exceed the group size.
2. A percentage rounds up to a whole person (proposed default, EP-001 OQ-3).
3. An agent is never a member of a group.
4. An owner's approval counts only when the group has one member (proposed default, EP-001 OQ-4). This applies to every group above while the team is one person.
5. Group size counts distinct people. A person who holds several roles in a per-role group approves once for each role, so while the team is one person, rajeshjaluka approves business-and-developer gates as both roles.

## Gates and autonomy

| Phase | Agent autonomy | Approval group |
| --- | --- | --- |
| 0 Foundations | Draft only | tech-lead |
| 1 Intent and Spec | Draft only | business-user |
| 2 Feasibility and Prioritization | Act with approval (may run spikes) | business-and-developer |
| 3 Experience Design | Act with approval (may generate mockups) | business-and-developer |
| 4 Architecture | Draft only | developer |
| 5 Test and Eval Design | Act with approval | developer |
| 6 Build | Act with approval (works on branches; merges need approval) | developer |
| 7 Verification | Act with approval (runs tests and scans) | business-and-developer |
| 8 Release and Operate | Draft only | release-owner |

Autonomy is set per phase for now. A step inherits its phase's level unless a row is added here for that step. Loosen a level only when retrospective data shows low rework.

## Hard limits

These actions are never autonomous, at any level:

- Approving the agent's own work
- Weakening or removing a test or threshold
- Signing off for production
- Changing security policy (FND-004)

---
id: OQ-030
type: open-question
title: Where the team's model key lives
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-005]
affects: [ST-031, NFR-017]
---

# OQ-030 Where the team's model key lives

**Question.** Where does SpecGait keep a SaaS model's key?

| Option | Pros | Cons |
| --- | --- | --- |
| A. An environment variable on the machine that runs SpecGait | Simplest; nothing to build; works in local and server mode | Every person in local mode needs the key; rotating it means touching each machine |
| B. The operating system's keychain or a secret manager the team already uses | Keys stay encrypted at rest; rotation is central | One adapter per keychain or manager; more setup |
| C. Only on the shared team server, never on laptops | Keys never reach personal machines; one place to rotate | Local mode cannot call a SaaS model without the server |

**Proposed answer.** A for local mode now, C once the team server exists (NFR-012).

**Decision.** A now, shaped as a credential source; vault, cloud identity and gateway sign-in added when a team asks; and C once the team server exists.

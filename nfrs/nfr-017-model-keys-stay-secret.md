---
id: NFR-017
type: nfr
title: Model keys stay secret
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-005]
---

# NFR-017 Model keys stay secret

**Requirement.** A SaaS model's key is held outside the repository and is never written to an artifact, history line, run record, log, prompt or command output.

**Measure.** A test run with a fake key in the configured secret store finds it nowhere on disk or in output (FND-004). This narrows NFR-013, which covers git host credentials, to allow a model key held outside the repository (OQ-030).

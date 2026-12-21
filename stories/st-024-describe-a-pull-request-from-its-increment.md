---
id: ST-024
type: story
title: Describe a pull request from its increment
version: 1
status: approved
owner: rajeshjaluka
former_ids: [ST-003-006]
derives_from: [EP-003]
governed_by: [FND-002]
---

# ST-024 Describe a pull request from its increment

As a reviewer, I want the pull request description generated from the increment, listing what it implements and which tests now pass, so that I can see what I am approving and how it traces back.

**Constraint it targets:** Every pull request traces to what it implements and what it proves.

**Graph entities it touches:** Increment, Pull request, Work item.

Its assertions are BA-116 to BA-118, in `assertions/`.

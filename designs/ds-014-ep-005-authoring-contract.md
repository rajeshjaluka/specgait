---
id: DS-014
type: design
title: EP-005 authoring library contract
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-005, DS-012, DS-013, ADR-009, ADR-010]
governed_by: [FND-001, FND-002, FND-003, FND-004]
---

# DS-014 EP-005 authoring library contract

The library operations EP-005 adds, so its tests can be written before the code (DS-013, option 3 chosen by the owner on Dec 23, 2026). It extends the EP-001 and EP-003 library (`Repo` in `packages/core/src/types.ts`) the same way DS-008 did for EP-003: each operation is declared now and answers `not_implemented` until its story is built. Command-line commands for these operations come with the build. The screen-level parts of ST-033, ST-038 and NFR-019 wait for a UI technology ADR and get named placeholder tests only.

## 1. Team settings (in the workflow definition, WF-001)

```yaml
settings:
  draft_versions: on_save_or_submit      # or every_accepted_turn (OQ-031, BA-174)
  co_editing: one_editor                 # live is refused as "planned" until IDEA-019 (OQ-033)
  models:
    default: local-qwen
    allowed:
      - name: local-qwen
        provider: openai-compatible      # or anthropic (ADR-009)
        base_url: http://localhost:11434/v1
        model: qwen3:8b                  # any chat model pulled into Ollama (ADR-009 v2)
        credential: { source: none }     # or { source: env, name: SPECGAIT_CLAUDE_KEY }
        thinking: off
personas:                                # BA-143: who plays each persona
  scrum-master: [rajeshjaluka]
  business-user: [rajeshjaluka, cy]
```

Workflow steps (BA-141, BA-142) are declared in the phases of the same definition: name, order, personas to invite, artifact types produced.

## 2. The model connector (ADR-009, ADR-010)

```ts
interface ModelConnector {
  /** One turn: streams text, tool calls and token usage. Never sees a stored key; credentials are resolved per call. */
  chat(request: ChatRequest): AsyncIterable<ModelEvent>;
}
type ModelEvent =
  | { kind: "text"; text: string }
  | { kind: "tool_call"; name: "suggest_section_edit"; input: SuggestionInput }
  | { kind: "usage"; inputTokens: number; outputTokens: number }
  | { kind: "error"; code: string; message: string };
```

The library builds the real connectors from the settings. Tests pass a **scripted fake** (`scriptedModel([...turns])`, layer 1 of DS-013) or a **replayed recording** (layer 2).

## 3. Operations

| Operation | What it does | Refusals (error codes) | Assertions |
| --- | --- | --- | --- |
| `saveModel(model, actor)` | Checks then saves a model: one test prompt with a tool (BA-177), localhost-only check for local models (BA-176), credential resolved, never stored | `model_cannot_chat`, `model_exposed`, `credential_missing` | BA-144, BA-145, BA-176 to BA-178 |
| `models()` | Allowed models and the default | | BA-146 |
| `checkInstall(env)` | Hardware and Ollama checks for the installer; warnings with a smaller model suggested | | BA-175, BA-179 |
| `kickOff({ scope, actor })` | Starts a sprint; invites the first step's people; sends everyone in the plan a heads-up | `not_scrum_master` | BA-147, BA-148 |
| `invitations(person)` | A person's invitations and heads-ups | | BA-148, BA-149 |
| `openDraft(id, actor)` | The draft with its template sections, filled count, editor, context and pending suggestions | | BA-153, BA-158 |
| `turn({ draft, message, model?, actor, connector? })` | Runs one AI turn: sends the listed context, records a run, stores valid suggestions beside the draft | `not_allowed_model`, `budget_exceeded` (paused until the owner approves), `awaiting_owner_approval` (Confidential to a SaaS model) | BA-146, BA-154, BA-156, BA-159, BA-160, BA-164 to BA-166 |
| `accept(suggestionId, actor)` / `decline(...)` | Applies or drops one suggestion; both recorded in history | `not_editor` | BA-155, BA-174 |
| `setContext(draft, { add?, remove? }, actor)` | Changes what the next turn reads | `not_readable` | BA-159 |
| `askOptions(draft, question, actor)` / `pickOption(...)` / `keepAsIdeas(...)` | Two to four options with pros and cons; a picked one becomes a suggestion; the rest become draft ideas | | BA-161 to BA-163 |
| `handOver(draft, to, actor)` | Moves editing to another invited person, recorded in history | `not_editor`, `not_invited` | BA-169, BA-170 |
| `authorship(id)` | Per section: who wrote it, and the model for AI-written sections | | BA-167, BA-172, BA-173 |

Submitting a draft uses the existing `submit` with ST-029's choices (BA-157). The AI's tools are limited to reading context and `suggest_section_edit` on the draft it was opened on (BA-156).

## 4. Tests

- **Executable pending tests** (layer 1, a scripted fake model; layer 2, one recorded Ollama conversation): ST-030, ST-031, ST-032, ST-034 to ST-037, ST-039, the library parts of ST-038 (BA-169, BA-170, BA-172, BA-173) and NFR-016 to NFR-018.
- **Named placeholders** (`it.todo`), until a UI technology ADR: BA-150 to BA-152, BA-168, BA-171, NFR-019.
- `pnpm test:pending` allows EP-005 stories to be pending, as it does for EP-003.

## 5. Spec updates made with this contract

The answers to OQ-034 and OQ-033 changed how AI edits are shown, and ADR-009 v2 made cloud tests later work, so four items move to a new version with this design:

- BA-154 v2: the sections the AI wants to change get suggestions, not direct changes.
- BA-155 v2: suggestions are shown with Accept and Decline, replacing Keep and Undo.
- BA-162 v2: a picked option becomes a suggestion with Accept and Decline.
- NFR-016 v2: the same tests pass against the scripted fake model and the local default model; at least one SaaS model is added with IDEA-022.

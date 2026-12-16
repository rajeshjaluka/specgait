// A test written before its code (owner's choice, Dec 16, 2026, DS-010): it stays pending until the build pull
// request for its story turns it on by changing `pending` to `it`. CI lists every pending test by story
// (`pnpm test:pending`), and only EP-003 tests may be pending: a skipped Sprint 001 test fails CI (L-006).
import { it } from "vitest";

export const pending = it.skip;

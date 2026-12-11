import { createHash } from "node:crypto";

/** "sha256:" and the lowercase hex SHA-256 of the UTF-8 text (DS-002 section 1). */
export function sha256(text: string): string {
  return `sha256:${createHash("sha256").update(text, "utf8").digest("hex")}`;
}

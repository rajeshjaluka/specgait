// The issue policy (ADR-007): how a new issue's affects targets become issues. Today one issue per gate group,
// in the order the targets were named, each later issue joined to the first by shares_cause (BA-003-007-001).
// A team setting can replace this policy later without touching new issue or decide (OQ-025 option D).
// "The strictest gate decides" is never offered.

export interface IssueTarget {
  id: string;
  /** The approval group of the target's gate. */
  group: string;
}

/** Groups targets by gate group, keeping the order in which each group first appears. */
export function splitByGate(targets: IssueTarget[]): IssueTarget[][] {
  const groups = new Map<string, IssueTarget[]>();
  for (const target of targets) {
    const list = groups.get(target.group) ?? [];
    if (!list.some((t) => t.id === target.id)) list.push(target);
    groups.set(target.group, list);
  }
  return [...groups.values()];
}

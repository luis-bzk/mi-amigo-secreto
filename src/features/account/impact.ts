// What deleting the account does to my groups (from get_my_groups_impact()).
export type DeletionImpact = {
  /** Groups I organize: they are deleted and their members are told. */
  deleted: string[];
  /** Drawn groups I play in: the draw is undone and the organizer must redraw. */
  drawUndone: string[];
  /** Other groups: I just leave. */
  left: string[];
};

export function summarizeImpact(rows: { group_name: string; impact: string }[]): DeletionImpact {
  const impact: DeletionImpact = { deleted: [], drawUndone: [], left: [] };
  for (const row of rows) {
    if (row.impact === 'deleted') impact.deleted.push(row.group_name);
    else if (row.impact === 'draw_undone') impact.drawUndone.push(row.group_name);
    else impact.left.push(row.group_name);
  }
  return impact;
}

export const isEmptyImpact = (impact: DeletionImpact) =>
  impact.deleted.length + impact.drawUndone.length + impact.left.length === 0;

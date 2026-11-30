/** "1 week", "3 weeks". */
export const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;
/** "7–3", with the ties only when there are any. */
export const winLoss = (wins: number, losses: number, ties: number) => [wins, losses, ...ties ? [ties] : []].join('–');
/** A record's unit beside its figure: "1 defense", "3 defenses". */
export function recordUnit(unit: string, value: number): string { return value === 1 ? unit.replace(/\blosses\b/, 'loss').replace(/\b(points|titles|wins|games|defenses|starts|times|pickups|claims|trades|weeks|places|seasons|trips|finals|managers|reigns)\b/g, word => word.slice(0, -1)) : unit; }

/** When a record happened, worded the way the book words it: "Week 3, 2020", "Weeks 1–12, 2023", or a season's "11–3 in 2024".
 *  A player record's context leads with its manager, who is already named, so that part is left off. A date never breaks across lines. */
export function recordWhen(row: { record?: string; leaderContext?: string; sample?: string | null }, verb?: string): string {
  return row.record ? `${row.record} in ${row.leaderContext!.slice(0, 4)}`
    : (row.leaderContext ?? row.sample ?? '').split(' · ').slice(verb ? 1 : 0).join(', ')
      .replace(/Week (\d+), (\d{4}) – Week (\d+), \2/, 'Weeks $1–$3, $2').replace(/Week (\d+), (\d{4})/g, 'Week $1, $2');
}

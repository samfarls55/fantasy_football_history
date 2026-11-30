/** "1 week", "3 weeks". */
export const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;
/** "7–3", with the ties only when there are any. */
export const winLoss = (wins: number, losses: number, ties: number) => [wins, losses, ...ties ? [ties] : []].join('–');
/** A record's unit beside its figure: "1 defense", "3 defenses". */
export function recordUnit(unit: string, value: number): string { return value === 1 ? unit.replace(/\blosses\b/, 'loss').replace(/\b(points|titles|wins|games|defenses|starts|times|pickups|claims|trades|weeks|places|seasons|trips|finals|managers|reigns)\b/g, word => word.slice(0, -1)) : unit; }

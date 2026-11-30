/** One column of the sortable table. */
export interface StatColumn {
  /** Unique on its page, where it is the column's anchor. */
  key: string;
  label: string;
  /** What the figures count, shown under the label unless the label already says it. */
  unit: string;
  /** One line on how it's counted. */
  rule: string;
  /** Which way is better: the label's first press puts that end on top. */
  better: 'higher' | 'lower';
  /** Leading is bad, as on a shame record: the leader's patch flies the flag. */
  shame?: true;
  /** By manager ID. A manager without a cell shows a dash and sorts last either way. */
  cells: Map<string, StatCell>;
}
export interface StatCell {
  figure: string;
  /** The number the figure sorts by. */
  sort: number;
  /** Several names share the figure: "24 each". */
  each?: boolean;
  /** Whom the figure is about, above it. */
  names?: string[];
  /** The chances behind the figure, below it. */
  sample?: string;
}

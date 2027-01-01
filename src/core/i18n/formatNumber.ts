// One style in every language: weights already use a decimal point, so "1,480" and "72.5" never look alike.
const FORMAT = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })

/** For showing, e.g. "1,480" or "72.5". Not for input values: a comma doesn't parse back. */
export const formatNumber = (n: number): string => FORMAT.format(n)

/** Exhaustiveness check for union switches: adding a member without a case fails to compile. */
export const assertNever = (value: never): never => {
  throw new Error(`Unhandled case: ${String(value)}`)
}

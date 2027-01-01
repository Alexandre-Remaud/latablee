// A page number comes from the address: anything else than a number gives the default
export function toNumber(value: string | undefined, fallback: number): number {
  const number = Number.parseInt(value ?? "", 10)
  return Number.isNaN(number) ? fallback : number
}

export function egp(n: number) {
  return new Intl.NumberFormat("en-EG", { style: "currency", currency: "EGP" }).format(n);
}

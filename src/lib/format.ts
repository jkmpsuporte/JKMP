export const brl = (n: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(n);

export const pct = (a: number, b: number) =>
  b > 0 ? Math.round(((b - a) / b) * 100) : 0;

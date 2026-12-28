export function formatarPreco(valor: number): string {
  return `R$ ${valor.toLocaleString("pt-BR")}`;
}

/** Máscara (48) 90000-0001. Aceita número colado com +55. */
export function mascararTelefone(texto: string): string {
  let d = texto.replace(/\D/g, "");
  if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
  d = d.slice(0, 11);
  if (d.length === 0) return "";
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function celularValido(texto: string): boolean {
  return /^[1-9]{2}9\d{8}$/.test(texto.replace(/\D/g, ""));
}

export function juntar(nomes: string[]): string {
  if (nomes.length < 2) return nomes[0] ?? "";
  return `${nomes.slice(0, -1).join(", ")} e ${nomes[nomes.length - 1]}`;
}

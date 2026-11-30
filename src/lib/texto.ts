// Pequenas ajudas para escrever textos.

/** plural(1, 'vez', 'vezes') -> "1 vez";  plural(3, 'vez', 'vezes') -> "3 vezes" */
export function plural(quantidade: number, singular: string, plural: string): string {
  return `${quantidade} ${quantidade === 1 ? singular : plural}`;
}

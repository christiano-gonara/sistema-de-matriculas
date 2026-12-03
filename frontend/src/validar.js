/** Lê as regras dos próprios campos (required, minLength…) e devolve uma frase por campo com problema. */
export function errosDo(form) {
  const erros = {}
  for (const campo of form.elements) {
    const v = campo.validity
    if (!campo.name || !v || v.valid) continue
    if (v.valueMissing) erros[campo.name] = campo.tagName === 'SELECT' ? 'Escolha uma opção.' : 'Falta preencher aqui.'
    else if (v.tooShort) erros[campo.name] = `Use pelo menos ${campo.minLength} caracteres.`
    else if (v.rangeUnderflow) erros[campo.name] = `Use um número a partir de ${campo.min}.`
    else if (v.patternMismatch) erros[campo.name] = campo.title || 'Confira o formato.'
    else erros[campo.name] = 'Confira este campo.'
  }
  // Leva a pessoa ao primeiro campo que precisa de atenção.
  form.elements[Object.keys(erros)[0]]?.focus()
  return erros
}

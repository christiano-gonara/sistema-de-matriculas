/**
 * Pergunta antes de uma ação sem volta, numa janela do próprio sistema.
 * Usa o <dialog> do navegador: prende o foco e fecha com Esc. Devolve true se a pessoa confirmar.
 */
export function confirmar({ titulo, texto, acao }) {
  const janela = document.createElement('dialog')
  janela.className = 'janela'
  janela.setAttribute('aria-labelledby', 'janela-titulo')
  janela.innerHTML = `
    <form method="dialog">
      <h2 id="janela-titulo"></h2>
      <p></p>
      <div>
        <button class="botao botao-leve" value="" autofocus>Cancelar</button>
        <button class="botao" value="sim"></button>
      </div>
    </form>`
  // textContent: nomes digitados por alguém nunca viram HTML.
  janela.querySelector('h2').textContent = titulo
  janela.querySelector('p').textContent = texto
  janela.querySelector('[value="sim"]').textContent = acao
  document.body.append(janela)
  janela.showModal()

  return new Promise((resolver) => {
    janela.addEventListener('close', () => {
      janela.remove()
      resolver(janela.returnValue === 'sim')
    })
  })
}

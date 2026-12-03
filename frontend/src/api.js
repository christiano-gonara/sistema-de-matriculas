export class ErroDeApi extends Error {
  constructor(status, mensagem) {
    super(mensagem)
    this.status = status
  }
}

function lerCookie(nome) {
  const par = document.cookie.split('; ').find((item) => item.startsWith(`${nome}=`))
  return par ? decodeURIComponent(par.slice(nome.length + 1)) : null
}

export async function api(caminho, { metodo = 'GET', corpo } = {}) {
  const headers = {}
  if (corpo !== undefined) headers['Content-Type'] = 'application/json'
  if (metodo !== 'GET') {
    // O token muda no login e no logout; se não houver cookie, pede um novo.
    if (!lerCookie('XSRF-TOKEN')) await fetch('/api/auth/csrf')
    headers['X-XSRF-TOKEN'] = lerCookie('XSRF-TOKEN')
  }

  let resposta
  try {
    resposta = await fetch(`/api${caminho}`, {
      method: metodo,
      headers,
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
    })
  } catch {
    throw new ErroDeApi(0, 'Não conseguimos falar com o servidor. Confira a conexão.')
  }

  const texto = await resposta.text()
  let dados = null
  try {
    dados = texto ? JSON.parse(texto) : null
  } catch {
    dados = null
  }
  if (!resposta.ok) {
    if (resposta.status === 401 && !caminho.startsWith('/auth/')) {
      window.dispatchEvent(new Event('sessao-expirada'))
    }
    const padrao = resposta.status === 401 ? 'Usuário ou senha não conferem.' : 'Algo deu errado. Tente de novo.'
    throw new ErroDeApi(resposta.status, dados?.detail ?? padrao)
  }
  // Quem mostra um resumo dos dados (os cenários de teste) fica sabendo que algo mudou.
  if (metodo !== 'GET') window.dispatchEvent(new Event('dados-mudaram'))
  return dados
}

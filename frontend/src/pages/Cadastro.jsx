import { PencilSimple, Trash } from '@phosphor-icons/react'
import { useState } from 'react'
import { api } from '../api.js'
import BarraDeLista from '../componentes/BarraDeLista.jsx'
import { Aviso, Cabecalho, EstadoVazio, normalizar, useDados } from '../comum.jsx'

function Campo({ campo, valor, opcoes, editando }) {
  if (campo.tipo === 'varias') {
    return (
      <fieldset>
        <legend>{campo.rotulo}</legend>
        {opcoes.length === 0 && <p className="miudo">Cadastre disciplinas primeiro.</p>}
        {opcoes.map((opcao) => (
          <label key={opcao.id} className="caixa">
            <input type="checkbox" name={campo.nome} value={opcao.id} defaultChecked={valor?.includes(opcao.id)} />
            {opcao.nome}
          </label>
        ))}
      </fieldset>
    )
  }
  if (campo.tipo === 'uma') {
    return (
      <label>
        {campo.rotulo}
        <select name={campo.nome} defaultValue={valor ?? ''} required>
          <option value="" disabled>
            Escolha…
          </option>
          {opcoes.map((opcao) => (
            <option key={opcao.id} value={opcao.id}>
              {opcao.nome}
            </option>
          ))}
        </select>
      </label>
    )
  }
  const senha = campo.tipo === 'password'
  return (
    <label>
      {senha && editando ? 'Nova senha (em branco mantém a atual)' : campo.rotulo}
      <input
        name={campo.nome}
        type={campo.tipo ?? 'text'}
        defaultValue={valor ?? ''}
        required={!(senha && editando)}
        min={campo.tipo === 'number' ? 1 : undefined}
        minLength={senha ? 8 : undefined}
        autoComplete={senha ? 'new-password' : 'off'}
      />
    </label>
  )
}

/** Tela única de cadastro; o que muda entre os quatro está em cadastros.js. */
export default function Cadastro({ config }) {
  const relacionados = config.campos.filter((campo) => campo.opcoes)
  const { dados, erro, recarregar } = useDados(
    `/secretaria/${config.recurso}`,
    ...relacionados.map((campo) => `/secretaria/${campo.opcoes}`),
  )
  const [editando, setEditando] = useState(null)
  const [versao, setVersao] = useState(0)
  const [falha, setFalha] = useState(null)
  const [sucesso, setSucesso] = useState(null)
  const [busca, setBusca] = useState('')

  if (!dados) return erro ? <Aviso>{erro}</Aviso> : <p className="carregando">Carregando…</p>
  const [itens, ...listas] = dados
  const opcoes = Object.fromEntries(relacionados.map((campo, i) => [campo.nome, listas[i]]))

  function limpar() {
    setEditando(null)
    setVersao((v) => v + 1)
  }

  async function executar(acao, mensagem) {
    setFalha(null)
    setSucesso(null)
    try {
      await acao()
      setSucesso(mensagem)
      await recarregar()
      return true
    } catch (e) {
      setFalha(e.message)
      return false
    }
  }

  async function salvar(evento) {
    evento.preventDefault()
    const form = new FormData(evento.currentTarget)
    const corpo = Object.fromEntries(
      config.campos.map((campo) => {
        if (campo.tipo === 'varias') return [campo.nome, form.getAll(campo.nome)]
        const valor = form.get(campo.nome)
        return [campo.nome, campo.tipo === 'number' ? Number(valor) : valor]
      }),
    )
    const base = `/secretaria/${config.recurso}`
    const salvou = await executar(
      () => api(editando ? `${base}/${editando.id}` : base, { metodo: editando ? 'PUT' : 'POST', corpo }),
      'Tudo salvo.',
    )
    if (salvou) limpar()
  }

  async function excluir(item) {
    if (!window.confirm(`Excluir "${item.nome}"?`)) return
    const excluiu = await executar(
      () => api(`/secretaria/${config.recurso}/${item.id}`, { metodo: 'DELETE' }),
      'Cadastro excluído.',
    )
    if (excluiu && editando?.id === item.id) limpar()
  }

  function mostrar(item, coluna) {
    const lista = opcoes[coluna]
    if (!lista) return item[coluna]
    const ids = [item[coluna]].flat()
    return lista
      .filter((opcao) => ids.includes(opcao.id))
      .map((opcao) => opcao.nome)
      .join(', ')
  }

  const rotulo = (coluna) => config.campos.find((campo) => campo.nome === coluna).rotulo
  const termo = normalizar(busca.trim())
  const visiveis = itens.filter(
    (item) => !termo || normalizar(config.colunas.map((coluna) => mostrar(item, coluna)).join(' ')).includes(termo),
  )

  return (
    <>
      <Cabecalho numero={config.numero} secao={config.titulo} titulo={config.frase} />
      <Aviso>{falha}</Aviso>
      <Aviso tipo="sucesso">{sucesso}</Aviso>
      <div className="duas-colunas">
        <section className="secao-lista">
          {itens.length > 0 && (
            <BarraDeLista
              busca={busca}
              aoBuscar={setBusca}
              dica={`Buscar em ${config.titulo.toLowerCase()}`}
              rotuloBusca={`Buscar em ${config.titulo.toLowerCase()}`}
            />
          )}
          <div className="cartao cartao-liso">
          <div className="titulo-lista">
            <h2>{config.titulo}</h2>
            <p>
              {visiveis.length} de {itens.length}
            </p>
          </div>
          {itens.length === 0 ? (
            <EstadoVazio titulo="Nada por aqui ainda">Use o formulário ao lado para cadastrar o primeiro.</EstadoVazio>
          ) : visiveis.length === 0 ? (
            <EstadoVazio titulo="Nada com essa busca">Tente outra palavra.</EstadoVazio>
          ) : (
            <div className="tabela">
            <table>
              <thead>
                <tr>
                  {config.colunas.map((coluna) => (
                    <th key={coluna}>{rotulo(coluna)}</th>
                  ))}
                  <th>
                    <span className="so-leitor">Ações</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visiveis.map((item) => (
                  <tr key={item.id}>
                    {config.colunas.map((coluna) => (
                      <td key={coluna}>{mostrar(item, coluna)}</td>
                    ))}
                    <td className="acoes-tabela">
                      <button
                        className="botao-icone"
                        aria-label={`Editar ${item.nome}`}
                        onClick={() => {
                          setEditando(item)
                          setVersao((v) => v + 1)
                        }}
                      >
                        <PencilSimple size={20} />
                      </button>
                      <button className="botao-icone" aria-label={`Excluir ${item.nome}`} onClick={() => excluir(item)}>
                        <Trash size={20} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          )}
          </div>
        </section>

        <form key={versao} className="cartao formulario" onSubmit={salvar}>
          <h2>{editando ? `Editando ${editando.nome}` : config.novo}</h2>
          {config.campos.map((campo) => (
            <Campo
              key={campo.nome}
              campo={campo}
              valor={editando?.[campo.nome]}
              opcoes={opcoes[campo.nome]}
              editando={Boolean(editando)}
            />
          ))}
          <button className="botao botao-grande">Salvar</button>
          {editando && (
            <button type="button" className="botao botao-leve" onClick={limpar}>
              Desistir da edição
            </button>
          )}
        </form>
      </div>
    </>
  )
}

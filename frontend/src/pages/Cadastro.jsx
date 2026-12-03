import { Check, Eye, EyeSlash, PencilSimple, Plus, Trash, WarningCircle } from '@phosphor-icons/react'
import { Fragment, useState } from 'react'
import { api } from '../api.js'
import { confirmar } from '../confirmar.js'
import { errosDo } from '../validar.js'
import Paginado from '../componentes/Paginado.jsx'
import BarraDeLista from '../componentes/BarraDeLista.jsx'
import { Aviso, Cabecalho, EstadoVazio, iniciais, normalizar, Siglas, useDados } from '../comum.jsx'

function Campo({ campo, valor, opcoes, editando, erro }) {
  const [visivel, setVisivel] = useState(false)
  const { Icone } = campo
  const classe = `campo col-${campo.colunas}`
  const aria = { 'aria-invalid': erro ? true : undefined, 'aria-describedby': erro ? `erro-${campo.nome}` : undefined }
  const mensagem = erro && (
    <small id={`erro-${campo.nome}`} className="erro-campo">
      <WarningCircle size={14} weight="fill" aria-hidden="true" />
      {erro}
    </small>
  )

  if (campo.tipo === 'varias') {
    return (
      <fieldset className={classe}>
        <legend>{campo.rotulo}</legend>
        {opcoes.length === 0 && <p className="miudo">Cadastre disciplinas primeiro.</p>}
        <div className="opcoes">
          {opcoes.map((opcao) => (
            <label key={opcao.id} className="opcao">
              <input type="checkbox" name={campo.nome} value={opcao.id} defaultChecked={valor?.includes(opcao.id)} />
              <b aria-hidden="true">{opcao.codigo}</b>
              <span>{opcao.nome}</span>
              <Check size={16} weight="bold" aria-hidden="true" />
            </label>
          ))}
        </div>
      </fieldset>
    )
  }

  const senha = campo.tipo === 'password'
  return (
    <div className={classe}>
      <label htmlFor={`campo-${campo.nome}`}>{senha && editando ? 'Nova senha (opcional)' : campo.rotulo}</label>
      <span className="campo-icone">
        <Icone size={18} aria-hidden="true" />
        {campo.tipo === 'uma' ? (
          <select id={`campo-${campo.nome}`} name={campo.nome} defaultValue={valor ?? ''} required {...aria}>
            <option value="" disabled>
              Escolha…
            </option>
            {opcoes.map((opcao) => (
              <option key={opcao.id} value={opcao.id}>
                {opcao.nome}
              </option>
            ))}
          </select>
        ) : (
          <input
            id={`campo-${campo.nome}`}
            name={campo.nome}
            type={senha && visivel ? 'text' : (campo.tipo ?? 'text')}
            defaultValue={valor ?? ''}
            placeholder={senha && editando ? 'Em branco mantém a atual' : campo.dica}
            required={!(senha && editando)}
            min={campo.tipo === 'number' ? 1 : undefined}
            minLength={senha ? 8 : undefined}
            autoComplete={senha ? 'new-password' : 'off'}
            {...aria}
          />
        )}
        {senha && (
          <button
            type="button"
            className="botao-icone"
            aria-label={visivel ? 'Esconder senha' : 'Mostrar senha'}
            onClick={() => setVisivel(!visivel)}
          >
            {visivel ? <EyeSlash size={20} /> : <Eye size={20} />}
          </button>
        )}
      </span>
      {mensagem}
    </div>
  )
}

/** Tela única de cadastro; o que muda entre os quatro está em cadastros.js. */
export default function Cadastro({ config }) {
  const { Icone } = config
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
  const [criando, setCriando] = useState(false)
  const [erros, setErros] = useState({})

  if (!dados) return erro ? <Aviso>{erro}</Aviso> : <p className="carregando">Carregando…</p>
  const [itens, ...listas] = dados
  const opcoes = Object.fromEntries(relacionados.map((campo, i) => [campo.nome, listas[i]]))

  function limpar() {
    setErros({})
    setCriando(false)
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
    const problemas = errosDo(evento.currentTarget)
    setErros(problemas)
    if (Object.keys(problemas).length > 0) return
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
    const certeza = await confirmar({
      titulo: `Excluir “${item.nome}”?`,
      texto: 'Essa ação não pode ser desfeita.',
      acao: 'Excluir',
    })
    if (!certeza) return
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

  const termo = normalizar(busca.trim())
  const visiveis = itens.filter(
    (item) => !termo || normalizar(config.colunas.map((coluna) => mostrar(item, coluna)).join(' ')).includes(termo),
  )
  // A primeira coluna junta o nome com um desenho (sigla, ícone ou iniciais); o resto vem ao lado.
  const pessoa = config.colunas.includes('registro')
  const extras = config.colunas.filter((coluna) => !['nome', 'codigo', 'registro'].includes(coluna))
  const rotulo = (coluna) => config.campos.find((campo) => campo.nome === coluna).rotulo
  const formularioAberto = criando || editando !== null || itens.length === 0

  function editar(item) {
    setErros({})
    setEditando(item)
    setVersao((v) => v + 1)
    window.scrollTo({ top: 0 })
  }

  return (
    <>
      <Cabecalho Icone={Icone} secao={config.titulo} titulo={config.frase} />
      <Aviso>{falha}</Aviso>
      <Aviso tipo="sucesso">{sucesso}</Aviso>

      {formularioAberto && (
        <form
          key={versao}
          className="cartao formulario formulario-largo"
          onSubmit={salvar}
          onInput={(e) => erros[e.target.name] && setErros({ ...erros, [e.target.name]: undefined })}
          noValidate
        >
          <div className="formulario-topo">
            <span className="faixa-icone" aria-hidden="true">
              <Icone size={22} weight="bold" />
            </span>
            <h2>{editando ? `Editando ${editando.nome}` : config.novo}</h2>
          </div>
          <div className="campos">
            {config.campos.map((campo) => (
              <Fragment key={campo.nome}>
                {campo.grupo && <h3 className="grupo col-12">{campo.grupo}</h3>}
                <Campo
                  campo={campo}
                  valor={editando?.[campo.nome]}
                  opcoes={opcoes[campo.nome]}
                  editando={Boolean(editando)}
                  erro={erros[campo.nome]}
                />
              </Fragment>
            ))}
          </div>
          <div className="acoes-formulario">
            <button className="botao">Salvar</button>
            {itens.length > 0 && (
              <button type="button" className="botao botao-leve" onClick={limpar}>
                {editando ? 'Desistir da edição' : 'Fechar'}
              </button>
            )}
          </div>
        </form>
      )}

      <section className="secao-lista">
        {itens.length > 0 && (
          <div className="barra">
            <BarraDeLista
              busca={busca}
              aoBuscar={setBusca}
              dica={`Buscar em ${config.titulo.toLowerCase()}`}
              rotuloBusca={`Buscar em ${config.titulo.toLowerCase()}`}
            />
            {!formularioAberto && (
              <button type="button" className="botao botao-grande" onClick={() => setCriando(true)}>
                <Plus size={18} weight="bold" aria-hidden="true" />
                {config.novo}
              </button>
            )}
          </div>
        )}
        <div className="cartao cartao-liso">
          {itens.length === 0 ? (
            <EstadoVazio previa Icone={Icone} titulo="Nada por aqui ainda">
              Use o formulário acima para cadastrar o primeiro.
            </EstadoVazio>
          ) : visiveis.length === 0 ? (
            <EstadoVazio titulo="Nada com essa busca">Tente outra palavra.</EstadoVazio>
          ) : (
            <Paginado key={busca} itens={visiveis} porPagina={10}>
              {(pagina) => (
                <div className="tabela">
                  <table>
                    <thead>
                      <tr>
                        <th>
                          {config.titulo} · {visiveis.length} de {itens.length}
                        </th>
                        {extras.map((coluna) => (
                          <th key={coluna}>{rotulo(coluna)}</th>
                        ))}
                        <th>
                          <span className="so-leitor">Ações</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {pagina.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <div className="celula">
                              <span className={pessoa ? 'avatar' : 'tile'} aria-hidden="true">
                                {pessoa ? iniciais(item.nome) : (item.codigo ?? <Icone size={22} />)}
                              </span>
                              <span>
                                <b>{item.nome}</b>
                                {item.registro && <small>{item.registro}</small>}
                              </span>
                            </div>
                          </td>
                          {extras.map((coluna) => (
                            <td key={coluna}>
                              {coluna === 'disciplinaIds' ? (
                                <Siglas disciplinas={opcoes[coluna].filter((d) => item[coluna].includes(d.id))} />
                              ) : (
                                mostrar(item, coluna)
                              )}
                            </td>
                          ))}
                          <td className="acoes-tabela">
                            <button
                              className="botao-icone"
                              aria-label={`Editar ${item.nome}`}
                              onClick={() => editar(item)}
                            >
                              <PencilSimple size={20} />
                            </button>
                            <button
                              className="botao-icone"
                              aria-label={`Excluir ${item.nome}`}
                              onClick={() => excluir(item)}
                            >
                              <Trash size={20} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Paginado>
          )}
        </div>
      </section>
    </>
  )
}

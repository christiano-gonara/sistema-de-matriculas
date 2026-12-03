import { CheckCircle, MagnifyingGlass, WarningCircle, XCircle } from '@phosphor-icons/react'
import { useCallback, useEffect, useState } from 'react'
import { api } from './api.js'

/** Carrega um ou mais caminhos da API. */
export function useDados(...caminhos) {
  const chave = caminhos.join('|')
  const [estado, setEstado] = useState({ dados: null, erro: null })

  const recarregar = useCallback(async () => {
    try {
      const dados = await Promise.all(chave.split('|').map((caminho) => api(caminho)))
      setEstado({ dados, erro: null })
    } catch (e) {
      setEstado((atual) => ({ ...atual, erro: e.message }))
    }
  }, [chave])

  useEffect(() => {
    recarregar()
  }, [recarregar])

  return { ...estado, recarregar, definir: (dados) => setEstado({ dados, erro: null }) }
}

/** "Helena Prado" -> "HP" */
export const iniciais = (nome = '') =>
  nome
    .split(' ')
    .filter(Boolean)
    .filter((_, i, partes) => i === 0 || i === partes.length - 1)
    .map((parte) => parte[0].toUpperCase())
    .join('')

/** Ignora acentos e maiúsculas na busca. */
export const normalizar = (texto = '') =>
  texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

/** Topo de cada tela: pílula com ícone com a seção, título em forma de frase e apoio. */
export function Cabecalho({ Icone, secao, titulo, lado, children }) {
  return (
    <header className="cabecalho">
      <div className="cabecalho-linha">
        <p className="pilula">
          <b aria-hidden="true">
            <Icone size={17} weight="bold" />
          </b>
          {secao}
        </p>
        {lado}
      </div>
      <h1>{titulo}</h1>
      {children && <p className="apoio">{children}</p>}
    </header>
  )
}

/** Várias disciplinas em poucas letras: uma etiqueta com a sigla de cada. */
export function Siglas({ disciplinas }) {
  if (disciplinas.length === 0) return <span className="miudo">Nenhuma</span>
  return (
    <ul className="siglas">
      {disciplinas.map((d) => (
        <li key={d.id} title={d.nome}>
          <span aria-hidden="true">{d.codigo}</span>
          <span className="so-leitor">{d.nome}</span>
        </li>
      ))}
    </ul>
  )
}

export function Aviso({ tipo = 'erro', children }) {
  if (!children) return null
  const Icone = tipo === 'erro' ? WarningCircle : CheckCircle
  return (
    <p className={`aviso aviso-${tipo}`} role={tipo === 'erro' ? 'alert' : 'status'}>
      <Icone size={20} weight="fill" aria-hidden="true" />
      <span>{children}</span>
    </p>
  )
}

/** Faixa de destaque no topo de uma tela. tom: neutra | boa | escura */
export function Faixa({ Icone, titulo, tom = 'neutra', children }) {
  return (
    <div className={`cartao faixa faixa-${tom}`} role="status">
      <span className="faixa-icone" aria-hidden="true">
        <Icone size={24} weight="bold" />
      </span>
      <div>
        <h2>{titulo}</h2>
        <p>{children}</p>
      </div>
    </div>
  )
}

export function EstadoVazio({ Icone = MagnifyingGlass, titulo, previa, children }) {
  return (
    <div className="estado-vazio">
      <span className="tile" aria-hidden="true">
        <Icone size={28} />
      </span>
      <h3>{titulo}</h3>
      {children && <p>{children}</p>}
      {/* Desenho apagado de como a lista vai ficar quando tiver algo. */}
      {previa && (
        <div className="previa" aria-hidden="true">
          {[0, 1, 2].map((linha) => (
            <div key={linha}>
              <span />
              <span />
              <span />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const lotada = (oferta) => oferta.situacao === 'ABERTA' && oferta.inscritos >= oferta.maximo
const emRisco = (oferta) => oferta.situacao === 'ABERTA' && oferta.inscritos < oferta.minimo

/** Em que pé a turma está, em palavras simples. Serve para filtros e selos. */
export function grupoDaOferta(oferta) {
  if (oferta.situacao === 'ATIVA') return 'confirmada'
  if (oferta.situacao === 'CANCELADA') return 'cancelada'
  if (lotada(oferta)) return 'cheia'
  if (emRisco(oferta)) return 'risco'
  return 'aberta'
}

const SELOS = {
  aberta: ['Já pode acontecer', 'boa', CheckCircle],
  risco: ['Pode ser cancelada', 'alerta', WarningCircle],
  cheia: ['Turma cheia', 'neutra', null],
  confirmada: ['Confirmada', 'boa', CheckCircle],
  cancelada: ['Cancelada', 'ruim', XCircle],
}

export function Situacao({ oferta }) {
  const [texto, tom, Icone] = SELOS[grupoDaOferta(oferta)]
  return (
    <span className={`selo selo-${tom}`}>
      {Icone && <Icone size={15} weight="bold" aria-hidden="true" />}
      {texto}
    </span>
  )
}

/** Vagas em número, com uma linha que diz o que ele significa. */
export function Vagas({ oferta }) {
  const falta = oferta.minimo - oferta.inscritos
  const sobra = oferta.maximo - oferta.inscritos
  let classe = 'vagas'
  let apoio = `Sobram ${sobra}`
  if (oferta.situacao === 'CANCELADA') {
    classe += ' vagas-cheia'
    apoio = 'Cancelada'
  } else if (oferta.situacao === 'ATIVA') {
    apoio = 'Confirmada'
  } else if (falta > 0) {
    classe += ' vagas-alerta'
    apoio = `${falta === 1 ? 'Falta' : 'Faltam'} ${falta} para confirmar`
  } else if (sobra <= 0) {
    classe += ' vagas-cheia'
    apoio = 'Sem vagas'
  }
  return (
    <div className={classe}>
      <b>
        {oferta.inscritos} de {oferta.maximo}
      </b>
      <small>{apoio}</small>
    </div>
  )
}

export const dataHora = (iso) =>
  new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })

export const data = (iso) => new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })

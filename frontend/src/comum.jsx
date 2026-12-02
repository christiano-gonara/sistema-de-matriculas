import { CheckCircle, WarningCircle, XCircle } from '@phosphor-icons/react'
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

/** Topo de cada tela: pílula numerada com a seção e um título em forma de frase. */
export function Cabecalho({ numero, secao, titulo, children }) {
  return (
    <header className="cabecalho">
      <p className="pilula">
        <b aria-hidden="true">{numero}</b>
        {secao}
      </p>
      <h1>{titulo}</h1>
      {children && <p className="apoio">{children}</p>}
    </header>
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

const SITUACOES = {
  ABERTA: ['Aberta', 'neutra'],
  ATIVA: ['Confirmada', 'boa'],
  CANCELADA: ['Cancelada', 'ruim'],
}

export function Situacao({ oferta }) {
  const lotada = oferta.situacao === 'ABERTA' && oferta.inscritos >= oferta.maximo
  const [texto, tom] = lotada ? ['Lotada', 'ruim'] : SITUACOES[oferta.situacao]
  return (
    <span className={`selo selo-${tom}`}>
      {tom === 'ruim' && <XCircle size={16} aria-hidden="true" />}
      {tom === 'boa' && <CheckCircle size={16} aria-hidden="true" />}
      {texto}
    </span>
  )
}

export function Vagas({ oferta }) {
  const falta = oferta.minimo - oferta.inscritos
  return (
    <div className="vagas">
      <meter min="0" max={oferta.maximo} value={oferta.inscritos} aria-label="Vagas ocupadas" />
      <span>
        {oferta.inscritos} de {oferta.maximo} vagas
        {oferta.situacao === 'ABERTA' && falta > 0 && ` · faltam ${falta} para confirmar`}
      </span>
    </div>
  )
}

export const dataHora = (iso) =>
  new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })

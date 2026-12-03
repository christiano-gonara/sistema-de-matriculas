import Rodape from './Rodape.jsx'
import Topo from './Topo.jsx'

/** Topo e rodapé são faixas de ponta a ponta; o conteúdo fica entre as duas, na coluna central. */
export default function Pagina({ variante, sessao, aoSair, children }) {
  return (
    <div className={`pagina pagina-${variante}`}>
      <div className="faixa-topo">
        <Topo variante={variante} sessao={sessao} aoSair={aoSair} />
      </div>
      <div className="miolo conteudo">{children}</div>
      <div className="faixa-rodape">
        <Rodape />
      </div>
    </div>
  )
}

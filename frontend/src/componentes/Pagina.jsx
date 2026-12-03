import Rodape from './Rodape.jsx'
import Topo from './Topo.jsx'

/** A moldura arredondada com o topo e o rodapé em volta do conteúdo. */
export default function Pagina({ variante, sessao, aoSair, children }) {
  return (
    <div className="pagina">
      <div className="moldura">
        <Topo variante={variante} sessao={sessao} aoSair={aoSair} />
        <div className="conteudo">{children}</div>
        <Rodape />
      </div>
    </div>
  )
}

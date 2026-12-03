import { Code } from '@phosphor-icons/react'
import Marca from './Marca.jsx'

const REPOSITORIO = 'https://github.com/christiano-gonara/sistema-de-matriculas'

export default function Rodape() {
  return (
    <footer className="rodape">
      <div className="rodape-linha">
        <div className="rodape-marca">
          <Marca />
          <p>Alunos, professores e secretaria no mesmo lugar, cada um com o seu acesso.</p>
        </div>
        <nav aria-label="Rodapé">
          <div>
            <p className="rotulo">Ajuda</p>
            <span>Esqueceu a senha? Fale com a secretaria.</span>
          </div>
          <div>
            <p className="rotulo">Projeto</p>
            <a href={REPOSITORIO} target="_blank" rel="noreferrer">
              <Code size={16} aria-hidden="true" />
              Código no GitHub
            </a>
            <span>Laboratório 03 · DIAW</span>
          </div>
        </nav>
      </div>
      <p className="rodape-fim">
        <span>Protótipo acadêmico · Engenharia de Software · PUC Minas</span>
        <span>2026</span>
      </p>
    </footer>
  )
}

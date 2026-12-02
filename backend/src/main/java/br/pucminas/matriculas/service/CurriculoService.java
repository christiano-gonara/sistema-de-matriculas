package br.pucminas.matriculas.service;

import br.pucminas.matriculas.exception.NaoEncontradoException;
import br.pucminas.matriculas.exception.RegraDeNegocioException;
import br.pucminas.matriculas.model.Curriculo;
import br.pucminas.matriculas.model.Curso;
import br.pucminas.matriculas.model.Oferta;
import br.pucminas.matriculas.model.PeriodoMatricula;
import br.pucminas.matriculas.model.Professor;
import br.pucminas.matriculas.repository.CurriculoRepository;
import br.pucminas.matriculas.repository.CursoRepository;
import br.pucminas.matriculas.repository.OfertaRepository;
import br.pucminas.matriculas.repository.PeriodoRepository;
import br.pucminas.matriculas.repository.UsuarioRepository;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import org.springframework.stereotype.Service;

@Service
public class CurriculoService {

    private final CurriculoRepository curriculos;
    private final CursoRepository cursos;
    private final OfertaRepository ofertas;
    private final UsuarioRepository usuarios;
    private final PeriodoRepository periodos;

    CurriculoService(CurriculoRepository curriculos, CursoRepository cursos, OfertaRepository ofertas,
            UsuarioRepository usuarios, PeriodoRepository periodos) {
        this.curriculos = curriculos;
        this.cursos = cursos;
        this.ofertas = ofertas;
        this.usuarios = usuarios;
        this.periodos = periodos;
    }

    /**
     * Gera o currículo de um curso no semestre. Um currículo gerado pode receber disciplinas novas;
     * as que já existem permanecem, para não perder matrículas.
     *
     * @param professorPorDisciplina id da disciplina e id de quem vai lecioná-la
     */
    public Curriculo gerar(String semestre, String cursoId, Map<String, String> professorPorDisciplina) {
        if (periodos.findBySemestre(semestre).map(PeriodoMatricula::isEncerrado).orElse(false)) {
            throw new RegraDeNegocioException("As matrículas desse semestre já foram encerradas.");
        }
        Curso curso = cursos.findById(cursoId)
                .orElseThrow(() -> new NaoEncontradoException("Curso não encontrado."));

        // Valida tudo antes de gravar a primeira oferta.
        Map<String, Oferta> planejadas = new LinkedHashMap<>();
        professorPorDisciplina.forEach((disciplinaId, professorId) -> {
            if (!curso.possuiDisciplina(disciplinaId)) {
                throw new RegraDeNegocioException("Só entram no currículo disciplinas do próprio curso.");
            }
            if (usuarios.findById(professorId).filter(Professor.class::isInstance).isEmpty()) {
                throw new NaoEncontradoException("Professor não encontrado.");
            }
            Oferta oferta = ofertas.findBySemestreAndDisciplinaId(semestre, disciplinaId)
                    .orElseGet(() -> new Oferta(semestre, disciplinaId, professorId));
            if (!oferta.getProfessorId().equals(professorId)) {
                throw new RegraDeNegocioException("Uma das disciplinas já é ofertada no semestre com outro professor.");
            }
            planejadas.put(disciplinaId, oferta);
        });

        Curriculo atual = curriculos.findBySemestreAndCursoId(semestre, cursoId).orElse(null);
        Set<String> ofertaIds = new HashSet<>(atual == null ? Set.of() : atual.ofertaIds());
        planejadas.values().forEach(oferta ->
                ofertaIds.add(oferta.getId() != null ? oferta.getId() : ofertas.save(oferta).getId()));
        return curriculos.save(new Curriculo(atual == null ? null : atual.id(), semestre, cursoId, ofertaIds));
    }
}

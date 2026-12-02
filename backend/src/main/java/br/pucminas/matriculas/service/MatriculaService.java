package br.pucminas.matriculas.service;

import br.pucminas.matriculas.exception.NaoEncontradoException;
import br.pucminas.matriculas.exception.RegraDeNegocioException;
import br.pucminas.matriculas.model.Aluno;
import br.pucminas.matriculas.model.Curriculo;
import br.pucminas.matriculas.model.Matricula;
import br.pucminas.matriculas.model.PeriodoMatricula;
import br.pucminas.matriculas.model.TipoEscolha;
import br.pucminas.matriculas.repository.CurriculoRepository;
import br.pucminas.matriculas.repository.MatriculaRepository;
import br.pucminas.matriculas.repository.OfertaRepository;
import br.pucminas.matriculas.repository.PeriodoRepository;
import java.time.Clock;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class MatriculaService {

    private static final Logger log = LoggerFactory.getLogger(MatriculaService.class);

    private final MatriculaRepository matriculas;
    private final OfertaRepository ofertas;
    private final CurriculoRepository curriculos;
    private final PeriodoRepository periodos;
    private final CobrancaService cobranca;
    private final Clock relogio;

    MatriculaService(MatriculaRepository matriculas, OfertaRepository ofertas, CurriculoRepository curriculos,
            PeriodoRepository periodos, CobrancaService cobranca, Clock relogio) {
        this.matriculas = matriculas;
        this.ofertas = ofertas;
        this.curriculos = curriculos;
        this.periodos = periodos;
        this.cobranca = cobranca;
        this.relogio = relogio;
    }

    public Matricula matricular(Aluno aluno, String ofertaId, TipoEscolha tipo) {
        PeriodoMatricula periodo = periodoAberto();
        boolean noCurriculo = curriculos.findBySemestreAndCursoId(periodo.getSemestre(), aluno.getCursoId())
                .map(Curriculo::ofertaIds)
                .filter(ids -> ids.contains(ofertaId))
                .isPresent();
        if (!noCurriculo) {
            throw new NaoEncontradoException("Essa disciplina não está no currículo do seu curso.");
        }
        Matricula matricula = matriculas.findByAlunoIdAndSemestre(aluno.getId(), periodo.getSemestre())
                .orElseGet(() -> new Matricula(aluno.getId(), periodo.getSemestre()));
        matricula.adicionar(ofertaId, tipo);

        if (!ofertas.ocuparVaga(ofertaId, aluno.getId())) {
            throw new RegraDeNegocioException("As matrículas dessa disciplina estão encerradas.");
        }
        Matricula salva;
        try {
            // @Version e o índice único impedem que dois acessos simultâneos furem o limite 4 + 2.
            salva = matriculas.save(matricula);
        } catch (RuntimeException e) {
            ofertas.liberarVaga(ofertaId, aluno.getId());
            throw e;
        }
        notificarSemFalhar(salva);
        return salva;
    }

    public Matricula cancelar(Aluno aluno, String ofertaId) {
        PeriodoMatricula periodo = periodoAberto();
        Matricula matricula = matriculas.findByAlunoIdAndSemestre(aluno.getId(), periodo.getSemestre())
                .orElseThrow(() -> new NaoEncontradoException("Você ainda não tem matrículas neste semestre."));
        matricula.remover(ofertaId);

        if (!ofertas.liberarVaga(ofertaId, aluno.getId())) {
            throw new RegraDeNegocioException("Não dá mais para cancelar essa matrícula.");
        }
        Matricula salva;
        try {
            salva = matriculas.save(matricula);
        } catch (RuntimeException e) {
            ofertas.ocuparVaga(ofertaId, aluno.getId());
            throw e;
        }
        notificarSemFalhar(salva);
        return salva;
    }

    private PeriodoMatricula periodoAberto() {
        return periodos.findByEncerradoFalse()
                .filter(periodo -> periodo.estaAberto(relogio.instant()))
                .orElseThrow(() -> new RegraDeNegocioException("O período de matrículas não está aberto."));
    }

    /** A matrícula já foi salva: uma falha na cobrança não pode desfazê-la. */
    private void notificarSemFalhar(Matricula matricula) {
        try {
            cobranca.notificar(matricula);
        } catch (RuntimeException e) {
            log.error("Falha ao notificar a cobrança da matrícula {}", matricula.getId(), e);
        }
    }
}

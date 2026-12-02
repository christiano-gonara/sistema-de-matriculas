package br.pucminas.matriculas.service;

import br.pucminas.matriculas.exception.NaoEncontradoException;
import br.pucminas.matriculas.exception.RegraDeNegocioException;
import br.pucminas.matriculas.model.PeriodoMatricula;
import br.pucminas.matriculas.repository.MatriculaRepository;
import br.pucminas.matriculas.repository.OfertaRepository;
import br.pucminas.matriculas.repository.PeriodoRepository;
import java.time.Clock;
import java.time.Instant;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

@Service
public class PeriodoService {

    private final PeriodoRepository periodos;
    private final OfertaRepository ofertas;
    private final MatriculaRepository matriculas;
    private final CobrancaService cobranca;
    private final Clock relogio;

    PeriodoService(PeriodoRepository periodos, OfertaRepository ofertas, MatriculaRepository matriculas,
            CobrancaService cobranca, Clock relogio) {
        this.periodos = periodos;
        this.ofertas = ofertas;
        this.matriculas = matriculas;
        this.cobranca = cobranca;
        this.relogio = relogio;
    }

    public PeriodoMatricula abrir(String semestre, Instant inicio, Instant fim) {
        if (!fim.isAfter(inicio) || !fim.isAfter(relogio.instant())) {
            throw new RegraDeNegocioException("O fim precisa ser depois do início e estar no futuro.");
        }
        if (periodos.findByEncerradoFalse().isPresent()) {
            throw new RegraDeNegocioException("Encerre o período em andamento antes de criar outro.");
        }
        if (periodos.findBySemestre(semestre).isPresent()) {
            throw new RegraDeNegocioException("Esse semestre já teve um período de matrículas.");
        }
        return periodos.save(new PeriodoMatricula(semestre, inicio, fim));
    }

    public PeriodoMatricula encerrar(String periodoId) {
        PeriodoMatricula periodo = periodos.findById(periodoId)
                .orElseThrow(() -> new NaoEncontradoException("Período não encontrado."));
        if (periodo.isEncerrado()) {
            throw new RegraDeNegocioException("Esse período já foi encerrado.");
        }
        if (relogio.instant().isBefore(periodo.getInicio())) {
            throw new RegraDeNegocioException("Esse período ainda não começou.");
        }
        // O período só é marcado como encerrado no fim: se algo falhar, dá para repetir.
        ofertas.apurar(periodo.getSemestre());
        matriculas.findBySemestre(periodo.getSemestre()).forEach(cobranca::notificar);
        periodo.encerrar();
        return periodos.save(periodo);
    }

    @Scheduled(fixedDelayString = "${app.verificacao-periodo-ms:60000}")
    public void encerrarVencidos() {
        periodos.findByEncerradoFalse()
                .filter(periodo -> periodo.venceu(relogio.instant()))
                .ifPresent(periodo -> encerrar(periodo.getId()));
    }
}

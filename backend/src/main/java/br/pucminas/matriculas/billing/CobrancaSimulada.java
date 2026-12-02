package br.pucminas.matriculas.billing;

import br.pucminas.matriculas.model.NotificacaoCobranca;
import br.pucminas.matriculas.repository.NotificacaoCobrancaRepository;
import java.time.Clock;
import java.util.List;
import org.springframework.stereotype.Component;

/** Protótipo: em vez de chamar o sistema externo, registra a notificação no banco. */
@Component
class CobrancaSimulada implements SistemaCobranca {

    private final NotificacaoCobrancaRepository notificacoes;
    private final Clock relogio;

    CobrancaSimulada(NotificacaoCobrancaRepository notificacoes, Clock relogio) {
        this.notificacoes = notificacoes;
        this.relogio = relogio;
    }

    @Override
    public void notificar(String alunoId, String semestre, List<String> disciplinaIds) {
        notificacoes.save(new NotificacaoCobranca(null, alunoId, semestre, disciplinaIds, relogio.instant()));
    }
}

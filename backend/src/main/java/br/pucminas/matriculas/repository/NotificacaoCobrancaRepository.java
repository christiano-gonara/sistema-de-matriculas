package br.pucminas.matriculas.repository;

import br.pucminas.matriculas.model.NotificacaoCobranca;
import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface NotificacaoCobrancaRepository extends MongoRepository<NotificacaoCobranca, String> {

    List<NotificacaoCobranca> findTop100ByOrderByEnviadaEmDesc();
}

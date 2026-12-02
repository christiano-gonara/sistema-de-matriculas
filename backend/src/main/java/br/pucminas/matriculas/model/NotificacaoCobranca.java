package br.pucminas.matriculas.model;

import java.time.Instant;
import java.util.List;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("notificacoesCobranca")
public record NotificacaoCobranca(
        @Id String id, String alunoId, String semestre, List<String> disciplinaIds, Instant enviadaEm) {
}

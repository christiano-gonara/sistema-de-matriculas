package br.pucminas.matriculas.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("disciplinas")
public record Disciplina(@Id String id, @Indexed(unique = true) String codigo, String nome, int creditos) {
}

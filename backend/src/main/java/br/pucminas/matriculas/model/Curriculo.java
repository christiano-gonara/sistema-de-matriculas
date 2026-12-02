package br.pucminas.matriculas.model;

import java.util.Set;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("curriculos")
@CompoundIndex(name = "semestre_curso", def = "{'semestre': 1, 'cursoId': 1}", unique = true)
public record Curriculo(@Id String id, String semestre, String cursoId, Set<String> ofertaIds) {
}

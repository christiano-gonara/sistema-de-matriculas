package br.pucminas.matriculas.model;

import java.util.Set;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("cursos")
public record Curso(@Id String id, @Indexed(unique = true) String nome, int creditos, Set<String> disciplinaIds) {

    public boolean possuiDisciplina(String disciplinaId) {
        return disciplinaIds.contains(disciplinaId);
    }
}

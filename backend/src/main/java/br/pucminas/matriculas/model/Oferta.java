package br.pucminas.matriculas.model;

import java.util.HashSet;
import java.util.Set;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

/** Uma disciplina em um semestre. O mínimo e o máximo de alunos valem para ela. */
@Document("ofertas")
@CompoundIndex(name = "semestre_disciplina", def = "{'semestre': 1, 'disciplinaId': 1}", unique = true)
public class Oferta {

    public static final int MINIMO_ALUNOS = 3;
    public static final int MAXIMO_ALUNOS = 60;

    @Id
    private String id;
    private String semestre;
    private String disciplinaId;
    private String professorId;
    private Set<String> alunoIds = new HashSet<>();
    private SituacaoOferta situacao = SituacaoOferta.ABERTA;

    public Oferta() {
    }

    public Oferta(String semestre, String disciplinaId, String professorId) {
        this.semestre = semestre;
        this.disciplinaId = disciplinaId;
        this.professorId = professorId;
    }

    public boolean temVaga() {
        return alunoIds.size() < MAXIMO_ALUNOS;
    }

    public boolean aceitaMatriculas() {
        return situacao == SituacaoOferta.ABERTA && temVaga();
    }

    public boolean atingiuMinimo() {
        return alunoIds.size() >= MINIMO_ALUNOS;
    }

    public String getId() { return id; }
    public String getSemestre() { return semestre; }
    public String getDisciplinaId() { return disciplinaId; }
    public String getProfessorId() { return professorId; }
    public Set<String> getAlunoIds() { return alunoIds; }
    public SituacaoOferta getSituacao() { return situacao; }
}

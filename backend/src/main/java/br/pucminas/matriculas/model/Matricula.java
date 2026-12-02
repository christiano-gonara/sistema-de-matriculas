package br.pucminas.matriculas.model;

import br.pucminas.matriculas.exception.RegraDeNegocioException;
import java.util.ArrayList;
import java.util.List;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Version;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

/** Escolhas de um aluno em um semestre. */
@Document("matriculas")
@CompoundIndex(name = "aluno_semestre", def = "{'alunoId': 1, 'semestre': 1}", unique = true)
public class Matricula {

    public static final int MAXIMO_OBRIGATORIAS = 4;
    public static final int MAXIMO_OPTATIVAS = 2;

    @Id
    private String id;
    private String alunoId;
    private String semestre;
    private List<ItemMatricula> itens = new ArrayList<>();
    @Version
    private Long versao;

    public Matricula() {
    }

    public Matricula(String alunoId, String semestre) {
        this.alunoId = alunoId;
        this.semestre = semestre;
    }

    public void adicionar(String ofertaId, TipoEscolha tipo) {
        if (possui(ofertaId)) {
            throw new RegraDeNegocioException("Você já escolheu essa disciplina.");
        }
        int limite = tipo == TipoEscolha.OBRIGATORIA ? MAXIMO_OBRIGATORIAS : MAXIMO_OPTATIVAS;
        if (itens.stream().filter(item -> item.tipo() == tipo).count() >= limite) {
            throw new RegraDeNegocioException(tipo == TipoEscolha.OBRIGATORIA
                    ? "Você já tem 4 disciplinas de 1ª opção. Cancele uma para trocar."
                    : "Você já tem 2 alternativas. Cancele uma para trocar.");
        }
        itens.add(new ItemMatricula(ofertaId, tipo));
    }

    public void remover(String ofertaId) {
        if (!itens.removeIf(item -> item.ofertaId().equals(ofertaId))) {
            throw new RegraDeNegocioException("Você não está matriculado nessa disciplina.");
        }
    }

    public boolean possui(String ofertaId) {
        return itens.stream().anyMatch(item -> item.ofertaId().equals(ofertaId));
    }

    public String getId() { return id; }
    public String getAlunoId() { return alunoId; }
    public String getSemestre() { return semestre; }
    public List<ItemMatricula> getItens() { return itens; }
    public Long getVersao() { return versao; }
}

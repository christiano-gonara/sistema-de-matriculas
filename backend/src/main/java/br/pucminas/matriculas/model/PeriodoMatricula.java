package br.pucminas.matriculas.model;

import java.time.Instant;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("periodos")
public class PeriodoMatricula {

    @Id
    private String id;
    @Indexed(unique = true)
    private String semestre;
    private Instant inicio;
    private Instant fim;
    /** O índice parcial garante no banco que só existe um período não encerrado. */
    @Indexed(name = "um_periodo_em_andamento", unique = true, partialFilter = "{'encerrado': false}")
    private boolean encerrado;

    public PeriodoMatricula() {
    }

    public PeriodoMatricula(String semestre, Instant inicio, Instant fim) {
        this.semestre = semestre;
        this.inicio = inicio;
        this.fim = fim;
    }

    public boolean estaAberto(Instant agora) {
        return !encerrado && !agora.isBefore(inicio) && agora.isBefore(fim);
    }

    public boolean venceu(Instant agora) {
        return !encerrado && !agora.isBefore(fim);
    }

    public void encerrar() {
        this.encerrado = true;
    }

    public String getId() { return id; }
    public String getSemestre() { return semestre; }
    public Instant getInicio() { return inicio; }
    public Instant getFim() { return fim; }
    public boolean isEncerrado() { return encerrado; }
}

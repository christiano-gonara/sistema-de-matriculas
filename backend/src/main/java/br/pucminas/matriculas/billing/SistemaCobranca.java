package br.pucminas.matriculas.billing;

import java.util.List;

/** Fronteira com o sistema externo de cobranças. */
public interface SistemaCobranca {

    /** A lista é o retrato completo do aluno no semestre e substitui a notificação anterior. */
    void notificar(String alunoId, String semestre, List<String> disciplinaIds);
}

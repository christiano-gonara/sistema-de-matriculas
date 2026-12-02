package br.pucminas.matriculas.repository;

/** Operações que precisam ser atômicas no banco. */
public interface VagaRepository {

    /** Ocupa uma vaga se a oferta estiver aberta e com menos de 60 alunos. */
    boolean ocuparVaga(String ofertaId, String alunoId);

    /** Libera a vaga, somente enquanto a oferta estiver aberta. */
    boolean liberarVaga(String ofertaId, String alunoId);

    /** Define ATIVA ou CANCELADA conforme o número de inscritos no instante da escrita. */
    void apurar(String semestre);
}

package br.pucminas.matriculas.model;

import org.springframework.data.annotation.TypeAlias;

@TypeAlias("aluno")
public class Aluno extends Usuario {

    private String registro;
    private String cursoId;

    public Aluno() {
        super(Perfil.ALUNO);
    }

    public String getRegistro() { return registro; }
    public void setRegistro(String registro) { this.registro = registro; }
    public String getCursoId() { return cursoId; }
    public void setCursoId(String cursoId) { this.cursoId = cursoId; }
}

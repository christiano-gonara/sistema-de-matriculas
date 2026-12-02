package br.pucminas.matriculas.model;

import org.springframework.data.annotation.TypeAlias;

@TypeAlias("professor")
public class Professor extends Usuario {

    private String registro;

    public Professor() {
        super(Perfil.PROFESSOR);
    }

    public String getRegistro() { return registro; }
    public void setRegistro(String registro) { this.registro = registro; }
}

package br.pucminas.matriculas.model;

import org.springframework.data.annotation.TypeAlias;

@TypeAlias("secretaria")
public class Secretaria extends Usuario {

    public Secretaria() {
        super(Perfil.SECRETARIA);
    }
}

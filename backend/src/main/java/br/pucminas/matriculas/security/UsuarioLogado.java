package br.pucminas.matriculas.security;

import br.pucminas.matriculas.exception.NaoEncontradoException;
import br.pucminas.matriculas.model.Usuario;
import br.pucminas.matriculas.repository.UsuarioRepository;
import java.security.Principal;
import org.springframework.stereotype.Component;

/** A identidade vem sempre da sessão, nunca de um id enviado pelo navegador. */
@Component
public class UsuarioLogado {

    private final UsuarioRepository usuarios;

    UsuarioLogado(UsuarioRepository usuarios) {
        this.usuarios = usuarios;
    }

    public <T extends Usuario> T como(Principal principal, Class<T> tipo) {
        return usuarios.findByLogin(principal.getName())
                .filter(tipo::isInstance)
                .map(tipo::cast)
                .orElseThrow(() -> new NaoEncontradoException("Cadastro não encontrado."));
    }
}

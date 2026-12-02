package br.pucminas.matriculas.controller;

import br.pucminas.matriculas.exception.NaoEncontradoException;
import br.pucminas.matriculas.model.Perfil;
import br.pucminas.matriculas.repository.UsuarioRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.net.InetAddress;
import java.net.UnknownHostException;
import java.util.List;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Entra sem senha em contas de teste. Só existe com app.login-rapido=true e só
 * atende pedidos do próprio computador. Nunca ligar em um servidor publicado.
 */
@RestController
@RequestMapping("/api/auth/login-rapido")
@ConditionalOnProperty(name = "app.login-rapido", havingValue = "true")
class LoginRapidoController {

    record Conta(String login, Perfil perfil) {
    }

    private static final List<Conta> CONTAS = List.of(
            new Conta("aluno1", Perfil.ALUNO),
            new Conta("helena", Perfil.PROFESSOR),
            new Conta("secretaria", Perfil.SECRETARIA));

    private final UsuarioRepository usuarios;
    private final UserDetailsService detalhes;
    private final AuthController auth;

    LoginRapidoController(UsuarioRepository usuarios, UserDetailsService detalhes, AuthController auth) {
        this.usuarios = usuarios;
        this.detalhes = detalhes;
        this.auth = auth;
    }

    @GetMapping
    List<Conta> contas(HttpServletRequest request) {
        exigirPedidoLocal(request);
        return CONTAS.stream().filter(this::existe).toList();
    }

    @PostMapping("/{login}")
    AuthController.Sessao entrar(@PathVariable String login, HttpServletRequest request,
            HttpServletResponse response) {
        exigirPedidoLocal(request);
        Conta conta = CONTAS.stream()
                .filter(c -> c.login().equals(login) && existe(c))
                .findFirst()
                .orElseThrow(() -> new NaoEncontradoException("Conta de teste não encontrada."));
        UserDetails usuario = detalhes.loadUserByUsername(conta.login());
        return auth.abrirSessao(
                UsernamePasswordAuthenticationToken.authenticated(usuario.getUsername(), null,
                        usuario.getAuthorities()),
                request, response);
    }

    private boolean existe(Conta conta) {
        return usuarios.findByLogin(conta.login())
                .filter(usuario -> usuario.getPerfil() == conta.perfil())
                .isPresent();
    }

    private void exigirPedidoLocal(HttpServletRequest request) {
        try {
            // getRemoteAddr devolve um IP literal, então não há consulta de DNS.
            if (InetAddress.getByName(request.getRemoteAddr()).isLoopbackAddress()) {
                return;
            }
        } catch (UnknownHostException e) {
            // Endereço inválido é tratado como pedido de fora.
        }
        throw new NaoEncontradoException("Não encontrado.");
    }
}

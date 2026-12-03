package br.pucminas.matriculas.controller;

import br.pucminas.matriculas.model.Perfil;
import br.pucminas.matriculas.model.Usuario;
import br.pucminas.matriculas.security.UsuarioLogado;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import java.security.Principal;
import java.util.Map;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.session.SessionAuthenticationStrategy;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
class AuthController {

    record Credenciais(@NotBlank String login, @NotBlank String senha) {
    }

    record Sessao(String nome, Perfil perfil, String login) {
    }

    private final AuthenticationManager autenticador;
    private final SessionAuthenticationStrategy aoAutenticar;
    private final SecurityContextRepository contextos;
    private final UsuarioLogado usuarioLogado;

    AuthController(AuthenticationManager autenticador, SessionAuthenticationStrategy aoAutenticar,
            SecurityContextRepository contextos, UsuarioLogado usuarioLogado) {
        this.autenticador = autenticador;
        this.aoAutenticar = aoAutenticar;
        this.contextos = contextos;
        this.usuarioLogado = usuarioLogado;
    }

    @GetMapping("/csrf")
    Map<String, String> csrf(CsrfToken token) {
        return Map.of("token", token.getToken());
    }

    @PostMapping("/login")
    Sessao login(@Valid @RequestBody Credenciais credenciais, HttpServletRequest request,
            HttpServletResponse response) {
        Authentication autenticacao = autenticador.authenticate(UsernamePasswordAuthenticationToken
                .unauthenticated(credenciais.login().trim().toLowerCase(), credenciais.senha()));
        return abrirSessao(autenticacao, request, response);
    }

    Sessao abrirSessao(Authentication autenticacao, HttpServletRequest request, HttpServletResponse response) {
        request.getSession();
        aoAutenticar.onAuthentication(autenticacao, request, response);
        SecurityContext contexto = SecurityContextHolder.createEmptyContext();
        contexto.setAuthentication(autenticacao);
        SecurityContextHolder.setContext(contexto);
        contextos.saveContext(contexto, request, response);
        return sessao(autenticacao);
    }

    @GetMapping("/eu")
    Sessao eu(Principal principal) {
        return sessao(principal);
    }

    private Sessao sessao(Principal principal) {
        Usuario usuario = usuarioLogado.como(principal, Usuario.class);
        return new Sessao(usuario.getNome(), usuario.getPerfil(), usuario.getLogin());
    }
}

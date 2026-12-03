package br.pucminas.matriculas.controller;

import br.pucminas.matriculas.config.Cenarios;
import com.mongodb.ConnectionString;
import br.pucminas.matriculas.config.Cenarios.Cenario;
import br.pucminas.matriculas.exception.NaoEncontradoException;
import br.pucminas.matriculas.exception.RegraDeNegocioException;
import br.pucminas.matriculas.repository.UsuarioRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.net.InetAddress;
import java.net.UnknownHostException;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Entra sem senha nas contas dos cenários de teste e restaura os dados de exemplo.
 * Só existe com app.login-rapido=true e só atende pedidos do próprio computador. Nunca ligar em um servidor publicado.
 */
@RestController
@RequestMapping("/api/auth/login-rapido")
@ConditionalOnProperty(name = "app.login-rapido", havingValue = "true")
class LoginRapidoController {

    /** Os cartões da área "Para testar". podeRestaurar só é true quando há senha de demonstração. */
    record Painel(List<Cenario> contas, boolean podeRestaurar, boolean bancoLocal) {
    }

    private final UsuarioRepository usuarios;
    private final UserDetailsService detalhes;
    private final AuthController auth;
    private final Cenarios cenarios;
    private final String senhaDeDemo;
    private final boolean bancoLocal;

    LoginRapidoController(UsuarioRepository usuarios, UserDetailsService detalhes, AuthController auth,
            Cenarios cenarios, @Value("${app.demo-senha:}") String senhaDeDemo,
            @Value("${spring.mongodb.uri}") String banco) {
        this.bancoLocal = new ConnectionString(banco).getHosts().stream()
                .allMatch(host -> host.startsWith("localhost") || host.startsWith("127.0.0.1"));
        this.usuarios = usuarios;
        this.detalhes = detalhes;
        this.auth = auth;
        this.cenarios = cenarios;
        this.senhaDeDemo = senhaDeDemo;
    }

    @GetMapping
    Painel contas(HttpServletRequest request) {
        exigirPedidoLocal(request);
        return new Painel(Cenarios.CATALOGO.stream().filter(this::existe).toList(), !senhaDeDemo.isBlank(), bancoLocal);
    }

    @PostMapping("/{login}")
    AuthController.Sessao entrar(@PathVariable String login, HttpServletRequest request,
            HttpServletResponse response) {
        exigirPedidoLocal(request);
        Cenario conta = Cenarios.CATALOGO.stream()
                .filter(c -> c.login().equals(login) && existe(c))
                .findFirst()
                .orElseThrow(() -> new NaoEncontradoException("Conta de teste não encontrada."));
        UserDetails usuario = detalhes.loadUserByUsername(conta.login());
        return auth.abrirSessao(
                UsernamePasswordAuthenticationToken.authenticated(usuario.getUsername(), null,
                        usuario.getAuthorities()),
                request, response);
    }

    /** Apaga os dados e monta os cenários de novo. Precisa de APP_DEMO_SENHA. */
    @PostMapping("/restaurar")
    void restaurar(@RequestParam(defaultValue = "ABERTAS") Cenarios.Estado estado, HttpServletRequest request) {
        exigirPedidoLocal(request);
        if (senhaDeDemo.isBlank()) {
            throw new RegraDeNegocioException("Defina APP_DEMO_SENHA para restaurar os cenários.");
        }
        cenarios.restaurar(senhaDeDemo, estado);
    }

    private boolean existe(Cenario conta) {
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

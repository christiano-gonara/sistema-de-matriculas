package br.pucminas.matriculas.security;

import br.pucminas.matriculas.model.Perfil;
import br.pucminas.matriculas.repository.UsuarioRepository;
import java.util.List;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.logout.HttpStatusReturningLogoutSuccessHandler;
import org.springframework.security.web.authentication.session.ChangeSessionIdAuthenticationStrategy;
import org.springframework.security.web.authentication.session.CompositeSessionAuthenticationStrategy;
import org.springframework.security.web.authentication.session.SessionAuthenticationStrategy;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfAuthenticationStrategy;
import org.springframework.security.web.csrf.CsrfTokenRepository;

/** Login por sessão: cookie HttpOnly, com proteção CSRF. */
@Configuration
class SegurancaConfig {

    @Bean
    SecurityFilterChain filtros(HttpSecurity http, SecurityContextRepository contextos, CsrfTokenRepository tokens)
            throws Exception {
        return http
                .csrf(csrf -> csrf.spa().csrfTokenRepository(tokens))
                .securityContext(contexto -> contexto.securityContextRepository(contextos))
                .authorizeHttpRequests(regras -> regras
                        .requestMatchers("/api/auth/csrf", "/api/auth/login", "/api/auth/login-rapido/**", "/error").permitAll()
                        .requestMatchers("/api/aluno/**").hasRole(Perfil.ALUNO.name())
                        .requestMatchers("/api/professor/**").hasRole(Perfil.PROFESSOR.name())
                        .requestMatchers("/api/secretaria/**").hasRole(Perfil.SECRETARIA.name())
                        .anyRequest().authenticated())
                .exceptionHandling(erros -> erros
                        .authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
                .logout(logout -> logout
                        .logoutUrl("/api/auth/logout")
                        .logoutSuccessHandler(new HttpStatusReturningLogoutSuccessHandler(HttpStatus.NO_CONTENT)))
                .build();
    }

    @Bean
    SecurityContextRepository contextos() {
        return new HttpSessionSecurityContextRepository();
    }

    @Bean
    CsrfTokenRepository tokensCsrf() {
        return CookieCsrfTokenRepository.withHttpOnlyFalse();
    }

    /** Troca o id da sessão e o token CSRF no momento do login. */
    @Bean
    SessionAuthenticationStrategy aoAutenticar(CsrfTokenRepository tokens) {
        return new CompositeSessionAuthenticationStrategy(
                List.of(new ChangeSessionIdAuthenticationStrategy(), new CsrfAuthenticationStrategy(tokens)));
    }

    @Bean
    PasswordEncoder codificadorDeSenha() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    UserDetailsService detalhesDoUsuario(UsuarioRepository usuarios) {
        return login -> usuarios.findByLogin(login)
                .map(usuario -> User.withUsername(usuario.getLogin())
                        .password(usuario.getSenhaHash())
                        .roles(usuario.getPerfil().name())
                        .build())
                .orElseThrow(() -> new UsernameNotFoundException("Usuário não encontrado"));
    }

    @Bean
    AuthenticationManager gerenciadorDeAutenticacao(AuthenticationConfiguration configuracao) throws Exception {
        return configuracao.getAuthenticationManager();
    }
}

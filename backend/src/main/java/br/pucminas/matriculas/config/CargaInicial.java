package br.pucminas.matriculas.config;

import br.pucminas.matriculas.model.Perfil;
import br.pucminas.matriculas.model.Secretaria;
import br.pucminas.matriculas.repository.CursoRepository;
import br.pucminas.matriculas.repository.UsuarioRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Cria a conta da secretaria no primeiro uso e, se APP_DEMO_SENHA existir em um banco sem cursos,
 * os dados de demonstração. Nenhuma senha fica no código.
 */
@Component
class CargaInicial implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(CargaInicial.class);

    private final UsuarioRepository usuarios;
    private final CursoRepository cursos;
    private final Cenarios cenarios;
    private final PasswordEncoder senhas;
    private final String senhaDaSecretaria;
    private final String senhaDeDemo;

    CargaInicial(UsuarioRepository usuarios, CursoRepository cursos, Cenarios cenarios, PasswordEncoder senhas,
            @Value("${app.secretaria-senha:}") String senhaDaSecretaria,
            @Value("${app.demo-senha:}") String senhaDeDemo) {
        this.usuarios = usuarios;
        this.cursos = cursos;
        this.cenarios = cenarios;
        this.senhas = senhas;
        this.senhaDaSecretaria = senhaDaSecretaria;
        this.senhaDeDemo = senhaDeDemo;
    }

    @Override
    public void run(ApplicationArguments args) {
        criarSecretaria();
        if (!senhaDeDemo.isBlank() && cursos.count() == 0) {
            criarDemonstracao();
        }
    }

    private void criarSecretaria() {
        if (usuarios.existsByPerfil(Perfil.SECRETARIA)) {
            return;
        }
        if (senhaDaSecretaria.length() < 8) {
            log.warn("Nenhuma conta de secretaria. Defina APP_SECRETARIA_SENHA (8 caracteres ou mais).");
            return;
        }
        Secretaria secretaria = new Secretaria();
        secretaria.setNome("Secretaria Acadêmica");
        secretaria.setLogin("secretaria");
        secretaria.setSenhaHash(senhas.encode(senhaDaSecretaria));
        usuarios.save(secretaria);
        log.info("Conta 'secretaria' criada.");
    }

    private void criarDemonstracao() {
        cenarios.montar(senhaDeDemo);
        log.info("Dados de demonstração criados.");
    }
}

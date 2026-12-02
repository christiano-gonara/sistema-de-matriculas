package br.pucminas.matriculas.config;

import br.pucminas.matriculas.model.Curso;
import br.pucminas.matriculas.model.Disciplina;
import br.pucminas.matriculas.model.Perfil;
import br.pucminas.matriculas.model.Secretaria;
import br.pucminas.matriculas.repository.CursoRepository;
import br.pucminas.matriculas.repository.UsuarioRepository;
import br.pucminas.matriculas.service.CadastroService;
import br.pucminas.matriculas.service.CurriculoService;
import br.pucminas.matriculas.service.PeriodoService;
import java.time.Clock;
import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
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
    private final CadastroService cadastros;
    private final CurriculoService curriculos;
    private final PeriodoService periodos;
    private final PasswordEncoder senhas;
    private final Clock relogio;
    private final String senhaDaSecretaria;
    private final String senhaDeDemo;

    CargaInicial(UsuarioRepository usuarios, CursoRepository cursos, CadastroService cadastros,
            CurriculoService curriculos, PeriodoService periodos, PasswordEncoder senhas, Clock relogio,
            @Value("${app.secretaria-senha:}") String senhaDaSecretaria,
            @Value("${app.demo-senha:}") String senhaDeDemo) {
        this.usuarios = usuarios;
        this.cursos = cursos;
        this.cadastros = cadastros;
        this.curriculos = curriculos;
        this.periodos = periodos;
        this.senhas = senhas;
        this.relogio = relogio;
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
        List<Disciplina> disciplinas = new ArrayList<>();
        String[][] dados = {
            {"DIAW", "Desenvolvimento e Integração de Aplicações Web"}, {"AED", "Algoritmos e Estruturas de Dados"},
            {"BD", "Banco de Dados"}, {"ES", "Engenharia de Software"}, {"RED", "Redes de Computadores"},
            {"IHC", "Interação Humano-Computador"}, {"SO", "Sistemas Operacionais"}};
        for (String[] dado : dados) {
            disciplinas.add(cadastros.salvarDisciplina(null, dado[0], dado[1], 4));
        }
        Curso curso = cadastros.salvarCurso(null, "Engenharia de Software", 192,
                disciplinas.stream().map(Disciplina::id).collect(Collectors.toSet()));

        String professorA = cadastros.salvarProfessor(null, "Helena Prado", "helena", senhaDeDemo, "P001").getId();
        String professorB = cadastros.salvarProfessor(null, "Rui Teixeira", "rui", senhaDeDemo, "P002").getId();
        for (int i = 1; i <= 4; i++) {
            cadastros.salvarAluno(null, "Aluno Demonstração " + i, "aluno" + i, senhaDeDemo, "A00" + i, curso.id());
        }

        Map<String, String> grade = new LinkedHashMap<>();
        for (int i = 0; i < disciplinas.size(); i++) {
            grade.put(disciplinas.get(i).id(), i % 2 == 0 ? professorA : professorB);
        }
        curriculos.gerar("2027/1", curso.id(), grade);
        periodos.abrir("2027/1", relogio.instant(), relogio.instant().plus(Duration.ofDays(14)));
        log.info("Dados de demonstração criados.");
    }
}

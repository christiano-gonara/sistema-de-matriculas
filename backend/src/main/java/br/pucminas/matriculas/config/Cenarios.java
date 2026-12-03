package br.pucminas.matriculas.config;

import br.pucminas.matriculas.model.Aluno;
import br.pucminas.matriculas.model.Curso;
import br.pucminas.matriculas.model.Disciplina;
import br.pucminas.matriculas.model.Perfil;
import br.pucminas.matriculas.model.TipoEscolha;
import br.pucminas.matriculas.repository.CurriculoRepository;
import br.pucminas.matriculas.repository.CursoRepository;
import br.pucminas.matriculas.repository.DisciplinaRepository;
import br.pucminas.matriculas.repository.MatriculaRepository;
import br.pucminas.matriculas.repository.NotificacaoCobrancaRepository;
import br.pucminas.matriculas.repository.OfertaRepository;
import br.pucminas.matriculas.repository.PeriodoRepository;
import br.pucminas.matriculas.repository.UsuarioRepository;
import br.pucminas.matriculas.service.CadastroService;
import br.pucminas.matriculas.service.CurriculoService;
import br.pucminas.matriculas.service.MatriculaService;
import br.pucminas.matriculas.service.PeriodoService;
import java.time.Clock;
import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Os dados de demonstração, montados para que cada conta de teste mostre uma situação diferente:
 * grade pela metade, primeiro acesso, grade completa, turma cheia, turma em risco e turma vazia.
 */
@Component
public class Cenarios {

    public static final String SEMESTRE = "2027/1";

    /** Uma conta de teste e o que ela mostra. A ordem aqui é a ordem dos cartões na tela. */
    public record Cenario(String login, Perfil perfil, String nome, String titulo, List<String> detalhes) {
    }

    public static final List<Cenario> CATALOGO = List.of(
            new Cenario("ana", Perfil.ALUNO, "Ana Ribeiro", "Grade pela metade",
                    List.of("3 de 1ª opção", "1 alternativa", "1 turma em risco")),
            new Cenario("bruno", Perfil.ALUNO, "Bruno Lopes", "Primeiro acesso", List.of("nenhuma disciplina ainda")),
            new Cenario("diego", Perfil.ALUNO, "Diego Alves", "Grade completa", List.of("4 de 1ª opção", "2 alternativas")),
            new Cenario("helena", Perfil.PROFESSOR, "Helena Prado", "Turma cheia",
                    List.of("DIAW com 60", "IHC em risco")),
            new Cenario("carla", Perfil.PROFESSOR, "Carla Nogueira", "Turma vazia", List.of("ninguém matriculado")),
            new Cenario("secretaria", Perfil.SECRETARIA, "Secretaria Acadêmica", "Visão geral",
                    List.of("8 disciplinas", "matrículas abertas")),
            // Contas da versão anterior dos dados de exemplo. Só aparecem se ainda existirem no banco.
            new Cenario("aluno1", Perfil.ALUNO, "Aluno Demonstração 1", "Aluno de exemplo", List.of()),
            new Cenario("rui", Perfil.PROFESSOR, "Rui Teixeira", "Turmas comuns", List.of()));

    private static final String[] NOMES = {"Bianca", "Caio", "Daniela", "Eduardo", "Fernanda", "Gabriel", "Heloísa",
        "Igor", "Júlia", "Kevin", "Larissa", "Marcos", "Natália", "Otávio", "Paula", "Rafael", "Sofia", "Tiago",
        "Vitória", "Yuri"};
    private static final String[] SOBRENOMES = {"Andrade", "Barbosa", "Costa"};

    private final CadastroService cadastros;
    private final CurriculoService curriculos;
    private final PeriodoService periodos;
    private final MatriculaService matriculas;
    private final OfertaRepository ofertas;
    private final UsuarioRepository usuarios;
    private final DisciplinaRepository disciplinas;
    private final CursoRepository cursos;
    private final CurriculoRepository curriculoRepositorio;
    private final PeriodoRepository periodoRepositorio;
    private final MatriculaRepository matriculaRepositorio;
    private final NotificacaoCobrancaRepository notificacoes;
    private final PasswordEncoder senhas;
    private final Clock relogio;

    Cenarios(CadastroService cadastros, CurriculoService curriculos, PeriodoService periodos,
            MatriculaService matriculas, OfertaRepository ofertas, UsuarioRepository usuarios,
            DisciplinaRepository disciplinas, CursoRepository cursos, CurriculoRepository curriculoRepositorio,
            PeriodoRepository periodoRepositorio, MatriculaRepository matriculaRepositorio,
            NotificacaoCobrancaRepository notificacoes, PasswordEncoder senhas, Clock relogio) {
        this.cadastros = cadastros;
        this.curriculos = curriculos;
        this.periodos = periodos;
        this.matriculas = matriculas;
        this.ofertas = ofertas;
        this.usuarios = usuarios;
        this.disciplinas = disciplinas;
        this.cursos = cursos;
        this.curriculoRepositorio = curriculoRepositorio;
        this.periodoRepositorio = periodoRepositorio;
        this.matriculaRepositorio = matriculaRepositorio;
        this.notificacoes = notificacoes;
        this.senhas = senhas;
        this.relogio = relogio;
    }

    /** Em que ponto do semestre os dados ficam: são os cenários da secretaria. */
    public enum Estado {
        DO_ZERO, ABERTAS, ENCERRADAS
    }

    /** Apaga tudo menos a conta da secretaria e monta o estado pedido. */
    public void restaurar(String senha, Estado estado) {
        notificacoes.deleteAll();
        matriculaRepositorio.deleteAll();
        periodoRepositorio.deleteAll();
        ofertas.deleteAll();
        curriculoRepositorio.deleteAll();
        cursos.deleteAll();
        disciplinas.deleteAll();
        usuarios.deleteAll(usuarios.findAll().stream().filter(u -> u.getPerfil() != Perfil.SECRETARIA).toList());
        if (estado == Estado.DO_ZERO) {
            return;
        }
        montar(senha);
        if (estado == Estado.ENCERRADAS) {
            periodoRepositorio.findAll().forEach(periodo -> periodos.encerrar(periodo.getId()));
        }
    }

    public void montar(String senha) {
        Map<String, Disciplina> porCodigo = new LinkedHashMap<>();
        String[][] dados = {
            {"DIAW", "Desenvolvimento e Integração de Aplicações Web"}, {"AED", "Algoritmos e Estruturas de Dados"},
            {"BD", "Banco de Dados"}, {"ES", "Engenharia de Software"}, {"RED", "Redes de Computadores"},
            {"IHC", "Interação Humano-Computador"}, {"SO", "Sistemas Operacionais"},
            {"MAT", "Matemática Discreta"}};
        for (String[] dado : dados) {
            porCodigo.put(dado[0], cadastros.salvarDisciplina(null, dado[0], dado[1], 4));
        }
        Curso curso = cadastros.salvarCurso(null, "Engenharia de Software", 192,
                porCodigo.values().stream().map(Disciplina::id).collect(Collectors.toSet()));

        String helena = cadastros.salvarProfessor(null, "Helena Prado", "helena", senha, "P001").getId();
        String rui = cadastros.salvarProfessor(null, "Rui Teixeira", "rui", senha, "P002").getId();
        String carla = cadastros.salvarProfessor(null, "Carla Nogueira", "carla", senha, "P003").getId();
        Map<String, String> professorPorCodigo = Map.of("DIAW", helena, "BD", helena, "IHC", helena,
                "AED", rui, "ES", rui, "RED", rui, "MAT", rui, "SO", carla);
        Map<String, String> grade = new LinkedHashMap<>();
        porCodigo.forEach((codigo, disciplina) -> grade.put(disciplina.id(), professorPorCodigo.get(codigo)));
        curriculos.gerar(SEMESTRE, curso.id(), grade);
        periodos.abrir(SEMESTRE, relogio.instant(), relogio.instant().plus(Duration.ofDays(14)));

        Map<String, String> oferta = new LinkedHashMap<>();
        porCodigo.forEach((codigo, disciplina) -> oferta.put(codigo,
                ofertas.findBySemestreAndDisciplinaId(SEMESTRE, disciplina.id()).orElseThrow().getId()));

        Aluno ana = cadastros.salvarAluno(null, "Ana Ribeiro", "ana", senha, "A001", curso.id());
        cadastros.salvarAluno(null, "Bruno Lopes", "bruno", senha, "A002", curso.id());
        Aluno diego = cadastros.salvarAluno(null, "Diego Alves", "diego", senha, "A003", curso.id());

        // A turma de DIAW enche com 60 colegas. A senha é a mesma para todos, então o hash é feito uma vez só.
        String hash = senhas.encode(senha);
        List<Aluno> colegas = new ArrayList<>();
        for (int i = 0; i < 60; i++) {
            Aluno colega = new Aluno();
            colega.setNome(NOMES[i % NOMES.length] + " " + SOBRENOMES[i / NOMES.length]);
            colega.setLogin("colega" + (i + 1));
            colega.setSenhaHash(hash);
            colega.setRegistro(String.format("A1%02d", i + 1));
            colega.setCursoId(curso.id());
            colegas.add(colega);
        }
        colegas = usuarios.saveAll(colegas);

        // Quantos colegas entram em cada uma, além de DIAW. IHC, SO e as vagas restantes ficam para os cenários.
        Map<String, Integer> metas = new LinkedHashMap<>(Map.of("RED", 54, "AED", 40, "BD", 36, "ES", 25, "MAT", 11));
        for (Aluno colega : colegas) {
            matriculas.matricular(colega, oferta.get("DIAW"), TipoEscolha.OBRIGATORIA);
            // Cada colega entra primeiro nas turmas que ainda precisam de mais gente: 3 de 1ª opção e 2 alternativas.
            List<String> faltando = metas.entrySet().stream()
                    .filter(meta -> meta.getValue() > 0)
                    .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                    .map(Map.Entry::getKey)
                    .limit(5)
                    .toList();
            for (int k = 0; k < faltando.size(); k++) {
                String codigo = faltando.get(k);
                matriculas.matricular(colega, oferta.get(codigo), k < 3 ? TipoEscolha.OBRIGATORIA : TipoEscolha.OPTATIVA);
                metas.merge(codigo, -1, Integer::sum);
            }
        }

        // Ana: grade pela metade, com uma alternativa em turma que pode ser cancelada.
        for (String codigo : List.of("AED", "BD", "ES")) {
            matriculas.matricular(ana, oferta.get(codigo), TipoEscolha.OBRIGATORIA);
        }
        matriculas.matricular(ana, oferta.get("IHC"), TipoEscolha.OPTATIVA);

        // Diego: grade completa, 4 + 2.
        for (String codigo : List.of("AED", "BD", "ES", "RED")) {
            matriculas.matricular(diego, oferta.get(codigo), TipoEscolha.OBRIGATORIA);
        }
        matriculas.matricular(diego, oferta.get("IHC"), TipoEscolha.OPTATIVA);
        matriculas.matricular(diego, oferta.get("MAT"), TipoEscolha.OPTATIVA);
    }
}

package br.pucminas.matriculas.controller;

import br.pucminas.matriculas.model.Aluno;
import br.pucminas.matriculas.model.Curriculo;
import br.pucminas.matriculas.model.Curso;
import br.pucminas.matriculas.model.Disciplina;
import br.pucminas.matriculas.model.NotificacaoCobranca;
import br.pucminas.matriculas.model.Perfil;
import br.pucminas.matriculas.model.PeriodoMatricula;
import br.pucminas.matriculas.model.Professor;
import br.pucminas.matriculas.model.Usuario;
import br.pucminas.matriculas.repository.CurriculoRepository;
import br.pucminas.matriculas.repository.CursoRepository;
import br.pucminas.matriculas.repository.DisciplinaRepository;
import br.pucminas.matriculas.repository.NotificacaoCobrancaRepository;
import br.pucminas.matriculas.repository.OfertaRepository;
import br.pucminas.matriculas.repository.PeriodoRepository;
import br.pucminas.matriculas.repository.UsuarioRepository;
import br.pucminas.matriculas.service.CadastroService;
import br.pucminas.matriculas.service.CurriculoService;
import br.pucminas.matriculas.service.PeriodoService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/secretaria")
class SecretariaController {

    static final String FORMATO_SEMESTRE = "\\d{4}/[12]";

    record DisciplinaForm(@NotBlank String codigo, @NotBlank String nome, @Positive int creditos) {
    }

    record CursoForm(@NotBlank String nome, @Positive int creditos, @NotEmpty Set<String> disciplinaIds) {
    }

    record ProfessorForm(@NotBlank String nome, @NotBlank String login, String senha, @NotBlank String registro) {
    }

    record AlunoForm(@NotBlank String nome, @NotBlank String login, String senha, @NotBlank String registro,
            @NotBlank String cursoId) {
    }

    record CurriculoForm(@Pattern(regexp = FORMATO_SEMESTRE) @NotNull String semestre, @NotBlank String cursoId,
            @NotEmpty Map<String, String> professorPorDisciplina) {
    }

    record PeriodoForm(@Pattern(regexp = FORMATO_SEMESTRE) @NotNull String semestre, @NotNull Instant inicio,
            @NotNull Instant fim) {
    }

    /** Dados de usuário sem o hash da senha. */
    record UsuarioView(String id, String nome, String login, String registro, String cursoId) {

        static UsuarioView de(Usuario usuario) {
            String registro = null;
            String cursoId = null;
            if (usuario instanceof Aluno aluno) {
                registro = aluno.getRegistro();
                cursoId = aluno.getCursoId();
            } else if (usuario instanceof Professor professor) {
                registro = professor.getRegistro();
            }
            return new UsuarioView(usuario.getId(), usuario.getNome(), usuario.getLogin(), registro, cursoId);
        }
    }

    private final CadastroService cadastros;
    private final CurriculoService geradorDeCurriculo;
    private final PeriodoService servicoDePeriodo;
    private final CursoRepository cursos;
    private final DisciplinaRepository disciplinas;
    private final UsuarioRepository usuarios;
    private final CurriculoRepository curriculos;
    private final OfertaRepository ofertas;
    private final PeriodoRepository periodos;
    private final NotificacaoCobrancaRepository notificacoes;
    private final OfertaView.Montador montador;

    SecretariaController(CadastroService cadastros, CurriculoService geradorDeCurriculo,
            PeriodoService servicoDePeriodo, CursoRepository cursos, DisciplinaRepository disciplinas,
            UsuarioRepository usuarios, CurriculoRepository curriculos, OfertaRepository ofertas,
            PeriodoRepository periodos, NotificacaoCobrancaRepository notificacoes, OfertaView.Montador montador) {
        this.cadastros = cadastros;
        this.geradorDeCurriculo = geradorDeCurriculo;
        this.servicoDePeriodo = servicoDePeriodo;
        this.cursos = cursos;
        this.disciplinas = disciplinas;
        this.usuarios = usuarios;
        this.curriculos = curriculos;
        this.ofertas = ofertas;
        this.periodos = periodos;
        this.notificacoes = notificacoes;
        this.montador = montador;
    }

    @GetMapping("/disciplinas")
    List<Disciplina> disciplinas() {
        return disciplinas.findAll(Sort.by("nome"));
    }

    @PostMapping("/disciplinas")
    @ResponseStatus(HttpStatus.CREATED)
    Disciplina criarDisciplina(@Valid @RequestBody DisciplinaForm form) {
        return cadastros.salvarDisciplina(null, form.codigo(), form.nome(), form.creditos());
    }

    @PutMapping("/disciplinas/{id}")
    Disciplina alterarDisciplina(@PathVariable String id, @Valid @RequestBody DisciplinaForm form) {
        return cadastros.salvarDisciplina(id, form.codigo(), form.nome(), form.creditos());
    }

    @DeleteMapping("/disciplinas/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void excluirDisciplina(@PathVariable String id) {
        cadastros.excluirDisciplina(id);
    }

    @GetMapping("/cursos")
    List<Curso> cursos() {
        return cursos.findAll(Sort.by("nome"));
    }

    @PostMapping("/cursos")
    @ResponseStatus(HttpStatus.CREATED)
    Curso criarCurso(@Valid @RequestBody CursoForm form) {
        return cadastros.salvarCurso(null, form.nome(), form.creditos(), form.disciplinaIds());
    }

    @PutMapping("/cursos/{id}")
    Curso alterarCurso(@PathVariable String id, @Valid @RequestBody CursoForm form) {
        return cadastros.salvarCurso(id, form.nome(), form.creditos(), form.disciplinaIds());
    }

    @DeleteMapping("/cursos/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void excluirCurso(@PathVariable String id) {
        cadastros.excluirCurso(id);
    }

    @GetMapping("/professores")
    List<UsuarioView> professores() {
        return usuarios.findByPerfilOrderByNome(Perfil.PROFESSOR).stream().map(UsuarioView::de).toList();
    }

    @PostMapping("/professores")
    @ResponseStatus(HttpStatus.CREATED)
    UsuarioView criarProfessor(@Valid @RequestBody ProfessorForm form) {
        return UsuarioView.de(cadastros.salvarProfessor(
                null, form.nome(), form.login(), form.senha(), form.registro()));
    }

    @PutMapping("/professores/{id}")
    UsuarioView alterarProfessor(@PathVariable String id, @Valid @RequestBody ProfessorForm form) {
        return UsuarioView.de(cadastros.salvarProfessor(
                id, form.nome(), form.login(), form.senha(), form.registro()));
    }

    @DeleteMapping("/professores/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void excluirProfessor(@PathVariable String id) {
        cadastros.excluirUsuario(id, Perfil.PROFESSOR);
    }

    @GetMapping("/alunos")
    List<UsuarioView> alunos() {
        return usuarios.findByPerfilOrderByNome(Perfil.ALUNO).stream().map(UsuarioView::de).toList();
    }

    @PostMapping("/alunos")
    @ResponseStatus(HttpStatus.CREATED)
    UsuarioView criarAluno(@Valid @RequestBody AlunoForm form) {
        return UsuarioView.de(cadastros.salvarAluno(
                null, form.nome(), form.login(), form.senha(), form.registro(), form.cursoId()));
    }

    @PutMapping("/alunos/{id}")
    UsuarioView alterarAluno(@PathVariable String id, @Valid @RequestBody AlunoForm form) {
        return UsuarioView.de(cadastros.salvarAluno(
                id, form.nome(), form.login(), form.senha(), form.registro(), form.cursoId()));
    }

    @DeleteMapping("/alunos/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void excluirAluno(@PathVariable String id) {
        cadastros.excluirUsuario(id, Perfil.ALUNO);
    }

    @GetMapping("/curriculos")
    List<Curriculo> curriculos() {
        return curriculos.findAll(Sort.by(Sort.Direction.DESC, "semestre"));
    }

    @PostMapping("/curriculos")
    Curriculo gerarCurriculo(@Valid @RequestBody CurriculoForm form) {
        return geradorDeCurriculo.gerar(form.semestre(), form.cursoId(), form.professorPorDisciplina());
    }

    @GetMapping("/ofertas")
    List<OfertaView> ofertas(@RequestParam String semestre) {
        return montador.montar(ofertas.findBySemestre(semestre));
    }

    @GetMapping("/periodos")
    List<PeriodoMatricula> periodos() {
        return periodos.findAllByOrderBySemestreDesc();
    }

    @PostMapping("/periodos")
    @ResponseStatus(HttpStatus.CREATED)
    PeriodoMatricula abrirPeriodo(@Valid @RequestBody PeriodoForm form) {
        return servicoDePeriodo.abrir(form.semestre(), form.inicio(), form.fim());
    }

    @PostMapping("/periodos/{id}/encerramento")
    PeriodoMatricula encerrarPeriodo(@PathVariable String id) {
        return servicoDePeriodo.encerrar(id);
    }

    @GetMapping("/cobrancas")
    List<NotificacaoCobranca> cobrancas() {
        return notificacoes.findTop100ByOrderByEnviadaEmDesc();
    }
}

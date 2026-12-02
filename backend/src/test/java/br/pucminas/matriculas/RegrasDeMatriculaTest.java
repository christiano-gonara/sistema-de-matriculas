package br.pucminas.matriculas;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import br.pucminas.matriculas.exception.NaoEncontradoException;
import br.pucminas.matriculas.exception.RegraDeNegocioException;
import br.pucminas.matriculas.model.Aluno;
import br.pucminas.matriculas.model.Curso;
import br.pucminas.matriculas.model.NotificacaoCobranca;
import br.pucminas.matriculas.model.Oferta;
import br.pucminas.matriculas.model.SituacaoOferta;
import br.pucminas.matriculas.model.TipoEscolha;
import br.pucminas.matriculas.repository.NotificacaoCobrancaRepository;
import br.pucminas.matriculas.repository.OfertaRepository;
import br.pucminas.matriculas.service.CadastroService;
import br.pucminas.matriculas.service.CurriculoService;
import br.pucminas.matriculas.service.MatriculaService;
import br.pucminas.matriculas.service.PeriodoService;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Callable;
import java.util.concurrent.Executors;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;

/** Exige um MongoDB local: docker compose up -d */
@SpringBootTest(properties = {
    // Endereço fixo de propósito: os testes apagam os dados e nunca podem apontar para o Atlas.
    "spring.mongodb.uri=mongodb://localhost:27027/matriculas_test",
    "app.secretaria-senha=senha-de-teste",
    "app.demo-senha=",
    "app.login-rapido=false",
    "app.verificacao-periodo-ms=3600000"
})
@AutoConfigureMockMvc
class RegrasDeMatriculaTest {

    private static final String SEMESTRE = "2027/1";
    private static final String SENHA = "senha-de-teste";

    @Autowired MongoTemplate mongo;
    @Autowired CadastroService cadastros;
    @Autowired CurriculoService curriculos;
    @Autowired PeriodoService periodos;
    @Autowired MatriculaService matriculas;
    @Autowired OfertaRepository ofertas;
    @Autowired NotificacaoCobrancaRepository cobrancas;
    @Autowired MockMvc http;

    private final List<String> idsDeOferta = new ArrayList<>();
    private Curso curso;
    private String professorId;
    private String periodoId;

    @BeforeEach
    void preparar() {
        // Apaga os documentos e mantém as coleções, para os índices continuarem valendo.
        mongo.getCollectionNames().forEach(colecao -> mongo.remove(new Query(), colecao));
        idsDeOferta.clear();

        Map<String, String> grade = new LinkedHashMap<>();
        professorId = cadastros.salvarProfessor(null, "Professora", "prof", SENHA, "P1").getId();
        List<String> disciplinas = IntStream.range(0, 7)
                .mapToObj(i -> cadastros.salvarDisciplina(null, "D" + i, "Disciplina " + i, 4).id())
                .toList();
        disciplinas.forEach(id -> grade.put(id, professorId));
        curso = cadastros.salvarCurso(null, "Curso", 200, disciplinas.stream().collect(Collectors.toSet()));
        curriculos.gerar(SEMESTRE, curso.id(), grade);
        disciplinas.forEach(id -> idsDeOferta.add(
                ofertas.findBySemestreAndDisciplinaId(SEMESTRE, id).orElseThrow().getId()));
        periodoId = periodos.abrir(SEMESTRE, Instant.now().minusSeconds(60),
                Instant.now().plus(Duration.ofDays(1))).getId();
    }

    private Aluno novoAluno(int numero) {
        return cadastros.salvarAluno(null, "Aluno " + numero, "aluno" + numero, SENHA, "A" + numero, curso.id());
    }

    private Oferta oferta(int indice) {
        return ofertas.findById(idsDeOferta.get(indice)).orElseThrow();
    }

    private void matricular(Aluno aluno, int indice, TipoEscolha tipo) {
        matriculas.matricular(aluno, idsDeOferta.get(indice), tipo);
    }

    @Test
    void limitaQuatroObrigatoriasEDuasOptativas() {
        Aluno aluno = novoAluno(1);
        for (int i = 0; i < 4; i++) {
            matricular(aluno, i, TipoEscolha.OBRIGATORIA);
        }
        assertThrows(RegraDeNegocioException.class, () -> matricular(aluno, 4, TipoEscolha.OBRIGATORIA));
        matricular(aluno, 4, TipoEscolha.OPTATIVA);
        matricular(aluno, 5, TipoEscolha.OPTATIVA);
        assertThrows(RegraDeNegocioException.class, () -> matricular(aluno, 6, TipoEscolha.OPTATIVA));
        assertEquals(0, oferta(6).getAlunoIds().size());
    }

    @Test
    void naoRepeteDisciplinaECancelamentoLiberaVaga() {
        Aluno aluno = novoAluno(1);
        matricular(aluno, 0, TipoEscolha.OBRIGATORIA);
        assertThrows(RegraDeNegocioException.class, () -> matricular(aluno, 0, TipoEscolha.OPTATIVA));
        matriculas.cancelar(aluno, idsDeOferta.get(0));
        assertEquals(0, oferta(0).getAlunoIds().size());
    }

    @Test
    void recusaOfertaForaDoCurriculo() {
        assertThrows(NaoEncontradoException.class,
                () -> matriculas.matricular(novoAluno(1), "inexistente", TipoEscolha.OBRIGATORIA));
    }

    @Test
    void naoPassaDeSessentaMesmoComDisputaSimultanea() throws Exception {
        List<Callable<Boolean>> disputas = IntStream.range(0, 80)
                .<Callable<Boolean>>mapToObj(i -> () -> ofertas.ocuparVaga(idsDeOferta.get(0), "aluno-" + i))
                .toList();
        long aceitos = 0;
        try (var executor = Executors.newFixedThreadPool(20)) {
            for (var resultado : executor.invokeAll(disputas)) {
                if (resultado.get()) {
                    aceitos++;
                }
            }
        }
        assertEquals(60, aceitos);
        assertEquals(60, oferta(0).getAlunoIds().size());
        assertThrows(RegraDeNegocioException.class, () -> matricular(novoAluno(1), 0, TipoEscolha.OBRIGATORIA));
    }

    @Test
    void encerramentoAtivaComTresECancelaComMenos() {
        List<Aluno> alunos = IntStream.range(1, 4).mapToObj(this::novoAluno).toList();
        alunos.forEach(aluno -> matricular(aluno, 0, TipoEscolha.OBRIGATORIA));
        alunos.subList(0, 2).forEach(aluno -> matricular(aluno, 1, TipoEscolha.OBRIGATORIA));

        periodos.encerrar(periodoId);

        assertEquals(SituacaoOferta.ATIVA, oferta(0).getSituacao());
        assertEquals(SituacaoOferta.CANCELADA, oferta(1).getSituacao());
        assertEquals(SituacaoOferta.CANCELADA, oferta(2).getSituacao());
        NotificacaoCobranca ultima = cobrancas.findTop100ByOrderByEnviadaEmDesc().stream()
                .filter(n -> n.alunoId().equals(alunos.get(0).getId()))
                .findFirst().orElseThrow();
        assertEquals(List.of(oferta(0).getDisciplinaId()), ultima.disciplinaIds());
        assertThrows(RegraDeNegocioException.class, () -> matricular(alunos.get(2), 1, TipoEscolha.OPTATIVA));
        assertThrows(RegraDeNegocioException.class,
                () -> matriculas.cancelar(alunos.get(0), idsDeOferta.get(0)));
    }

    @Test
    void loginRapidoDesligadoNaoAbreSessao() throws Exception {
        novoAluno(1);
        http.perform(post("/api/auth/login-rapido/aluno1").with(csrf())).andExpect(status().isNotFound());
    }

    @Test
    void naoAbreDoisPeriodos() {
        assertThrows(RegraDeNegocioException.class, () -> periodos.abrir(
                "2027/2", Instant.now(), Instant.now().plus(Duration.ofDays(1))));
    }

    @Test
    void loginCriaSessaoEOPerfilLimitaOAcesso() throws Exception {
        novoAluno(1);
        MockHttpSession sessao = (MockHttpSession) http.perform(post("/api/auth/login").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"login\":\"aluno1\",\"senha\":\"" + SENHA + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.perfil").value("ALUNO"))
                .andReturn().getRequest().getSession(false);

        http.perform(get("/api/aluno/painel").session(sessao))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ofertas.length()").value(7))
                .andExpect(jsonPath("$.ofertas[0].alunoIds").doesNotExist());
        http.perform(get("/api/secretaria/alunos").session(sessao)).andExpect(status().isForbidden());
        http.perform(get("/api/professor/ofertas").session(sessao)).andExpect(status().isForbidden());
    }

    @Test
    void recusaSenhaErradaAcessoAnonimoEPostSemCsrf() throws Exception {
        novoAluno(1);
        http.perform(post("/api/auth/login").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"login\":\"aluno1\",\"senha\":\"errada-123\"}"))
                .andExpect(status().isUnauthorized());
        http.perform(get("/api/aluno/painel")).andExpect(status().isUnauthorized());
        http.perform(post("/api/aluno/matriculas").with(user("aluno1").roles("ALUNO"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"ofertaId\":\"x\",\"tipo\":\"OBRIGATORIA\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void listaDeUsuariosNaoExpoeSenhaEProfessorSoVeAsProprias() throws Exception {
        http.perform(get("/api/secretaria/professores").with(user("secretaria").roles("SECRETARIA")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].senhaHash").doesNotExist());

        cadastros.salvarProfessor(null, "Outro", "outro", SENHA, "P2");
        matricular(novoAluno(1), 0, TipoEscolha.OBRIGATORIA);
        String caminho = "/api/professor/ofertas/" + idsDeOferta.get(0) + "/alunos";
        http.perform(get(caminho).with(user("prof").roles("PROFESSOR")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].registro").value("A1"));
        http.perform(get(caminho).with(user("outro").roles("PROFESSOR")))
                .andExpect(status().isNotFound());
    }
}

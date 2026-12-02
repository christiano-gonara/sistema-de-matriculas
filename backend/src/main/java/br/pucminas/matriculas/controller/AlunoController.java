package br.pucminas.matriculas.controller;

import br.pucminas.matriculas.model.Aluno;
import br.pucminas.matriculas.model.Curriculo;
import br.pucminas.matriculas.model.ItemMatricula;
import br.pucminas.matriculas.model.Matricula;
import br.pucminas.matriculas.model.PeriodoMatricula;
import br.pucminas.matriculas.model.TipoEscolha;
import br.pucminas.matriculas.repository.CurriculoRepository;
import br.pucminas.matriculas.repository.MatriculaRepository;
import br.pucminas.matriculas.repository.OfertaRepository;
import br.pucminas.matriculas.repository.PeriodoRepository;
import br.pucminas.matriculas.security.UsuarioLogado;
import br.pucminas.matriculas.service.MatriculaService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.security.Principal;
import java.time.Clock;
import java.util.List;
import java.util.Set;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/aluno")
class AlunoController {

    record NovaMatricula(@NotBlank String ofertaId, @NotNull TipoEscolha tipo) {
    }

    record Painel(PeriodoMatricula periodo, boolean aberto, List<OfertaView> ofertas, List<ItemMatricula> escolhas,
            int maximoObrigatorias, int maximoOptativas) {
    }

    private final UsuarioLogado usuarioLogado;
    private final MatriculaService servico;
    private final PeriodoRepository periodos;
    private final CurriculoRepository curriculos;
    private final OfertaRepository ofertas;
    private final MatriculaRepository matriculas;
    private final OfertaView.Montador montador;
    private final Clock relogio;

    AlunoController(UsuarioLogado usuarioLogado, MatriculaService servico, PeriodoRepository periodos,
            CurriculoRepository curriculos, OfertaRepository ofertas, MatriculaRepository matriculas,
            OfertaView.Montador montador, Clock relogio) {
        this.usuarioLogado = usuarioLogado;
        this.servico = servico;
        this.periodos = periodos;
        this.curriculos = curriculos;
        this.ofertas = ofertas;
        this.matriculas = matriculas;
        this.montador = montador;
        this.relogio = relogio;
    }

    /** Mostra o período em andamento ou, se não houver, o do semestre mais recente. */
    @GetMapping("/painel")
    Painel painel(Principal principal) {
        Aluno aluno = usuarioLogado.como(principal, Aluno.class);
        PeriodoMatricula periodo = periodos.findByEncerradoFalse()
                .or(() -> periodos.findAllByOrderBySemestreDesc().stream().findFirst())
                .orElse(null);
        if (periodo == null) {
            return new Painel(null, false, List.of(), List.of(),
                    Matricula.MAXIMO_OBRIGATORIAS, Matricula.MAXIMO_OPTATIVAS);
        }
        Set<String> ids = curriculos.findBySemestreAndCursoId(periodo.getSemestre(), aluno.getCursoId())
                .map(Curriculo::ofertaIds)
                .orElse(Set.of());
        List<ItemMatricula> escolhas = matriculas.findByAlunoIdAndSemestre(aluno.getId(), periodo.getSemestre())
                .map(Matricula::getItens)
                .orElse(List.of());
        return new Painel(periodo, periodo.estaAberto(relogio.instant()),
                montador.montar(ofertas.findAllById(ids)), escolhas,
                Matricula.MAXIMO_OBRIGATORIAS, Matricula.MAXIMO_OPTATIVAS);
    }

    @PostMapping("/matriculas")
    Painel matricular(Principal principal, @Valid @RequestBody NovaMatricula pedido) {
        servico.matricular(usuarioLogado.como(principal, Aluno.class), pedido.ofertaId(), pedido.tipo());
        return painel(principal);
    }

    @DeleteMapping("/matriculas/{ofertaId}")
    Painel cancelar(Principal principal, @PathVariable String ofertaId) {
        servico.cancelar(usuarioLogado.como(principal, Aluno.class), ofertaId);
        return painel(principal);
    }
}

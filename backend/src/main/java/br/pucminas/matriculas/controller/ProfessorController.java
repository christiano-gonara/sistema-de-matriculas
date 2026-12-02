package br.pucminas.matriculas.controller;

import br.pucminas.matriculas.exception.NaoEncontradoException;
import br.pucminas.matriculas.model.Aluno;
import br.pucminas.matriculas.model.Oferta;
import br.pucminas.matriculas.model.Professor;
import br.pucminas.matriculas.repository.OfertaRepository;
import br.pucminas.matriculas.repository.UsuarioRepository;
import br.pucminas.matriculas.security.UsuarioLogado;
import java.security.Principal;
import java.util.Comparator;
import java.util.List;
import java.util.stream.StreamSupport;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/professor")
class ProfessorController {

    record AlunoMatriculado(String registro, String nome) {
    }

    private final UsuarioLogado usuarioLogado;
    private final OfertaRepository ofertas;
    private final UsuarioRepository usuarios;
    private final OfertaView.Montador montador;

    ProfessorController(UsuarioLogado usuarioLogado, OfertaRepository ofertas, UsuarioRepository usuarios,
            OfertaView.Montador montador) {
        this.usuarioLogado = usuarioLogado;
        this.ofertas = ofertas;
        this.usuarios = usuarios;
        this.montador = montador;
    }

    @GetMapping("/ofertas")
    List<OfertaView> minhasOfertas(Principal principal) {
        return montador.montar(ofertas.findByProfessorId(usuarioLogado.como(principal, Professor.class).getId()));
    }

    @GetMapping("/ofertas/{id}/alunos")
    List<AlunoMatriculado> alunos(Principal principal, @PathVariable String id) {
        Professor professor = usuarioLogado.como(principal, Professor.class);
        // Oferta de outro professor responde como inexistente.
        Oferta oferta = ofertas.findById(id)
                .filter(encontrada -> encontrada.getProfessorId().equals(professor.getId()))
                .orElseThrow(() -> new NaoEncontradoException("Disciplina não encontrada."));
        return StreamSupport.stream(usuarios.findAllById(oferta.getAlunoIds()).spliterator(), false)
                .map(Aluno.class::cast)
                .map(aluno -> new AlunoMatriculado(aluno.getRegistro(), aluno.getNome()))
                .sorted(Comparator.comparing(AlunoMatriculado::nome))
                .toList();
    }
}

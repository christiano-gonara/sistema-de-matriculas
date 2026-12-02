package br.pucminas.matriculas.controller;

import br.pucminas.matriculas.model.Disciplina;
import br.pucminas.matriculas.model.Oferta;
import br.pucminas.matriculas.model.SituacaoOferta;
import br.pucminas.matriculas.model.Usuario;
import br.pucminas.matriculas.repository.DisciplinaRepository;
import br.pucminas.matriculas.repository.UsuarioRepository;
import java.util.Collection;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;

/** Oferta pronta para exibição. Não expõe quem são os inscritos. */
record OfertaView(String id, String semestre, String codigo, String disciplina, int creditos, String professor,
        int inscritos, int minimo, int maximo, SituacaoOferta situacao) {

    @Component
    static class Montador {

        private final DisciplinaRepository disciplinas;
        private final UsuarioRepository usuarios;

        Montador(DisciplinaRepository disciplinas, UsuarioRepository usuarios) {
            this.disciplinas = disciplinas;
            this.usuarios = usuarios;
        }

        List<OfertaView> montar(Collection<Oferta> ofertas) {
            Map<String, Disciplina> porDisciplina = disciplinas
                    .findAllById(ofertas.stream().map(Oferta::getDisciplinaId).toList()).stream()
                    .collect(Collectors.toMap(Disciplina::id, Function.identity()));
            Map<String, String> professores = usuarios
                    .findAllById(ofertas.stream().map(Oferta::getProfessorId).distinct().toList()).stream()
                    .collect(Collectors.toMap(Usuario::getId, Usuario::getNome));
            return ofertas.stream()
                    .map(oferta -> {
                        Disciplina disciplina = porDisciplina.get(oferta.getDisciplinaId());
                        return new OfertaView(oferta.getId(), oferta.getSemestre(), disciplina.codigo(),
                                disciplina.nome(), disciplina.creditos(), professores.get(oferta.getProfessorId()),
                                oferta.getAlunoIds().size(), Oferta.MINIMO_ALUNOS, Oferta.MAXIMO_ALUNOS,
                                oferta.getSituacao());
                    })
                    .sorted(Comparator.comparing(OfertaView::semestre).reversed().thenComparing(OfertaView::disciplina))
                    .toList();
        }
    }
}

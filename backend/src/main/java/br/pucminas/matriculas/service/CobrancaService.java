package br.pucminas.matriculas.service;

import br.pucminas.matriculas.billing.SistemaCobranca;
import br.pucminas.matriculas.model.ItemMatricula;
import br.pucminas.matriculas.model.Matricula;
import br.pucminas.matriculas.model.Oferta;
import br.pucminas.matriculas.model.SituacaoOferta;
import br.pucminas.matriculas.repository.OfertaRepository;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class CobrancaService {

    private final SistemaCobranca sistema;
    private final OfertaRepository ofertas;

    CobrancaService(SistemaCobranca sistema, OfertaRepository ofertas) {
        this.sistema = sistema;
        this.ofertas = ofertas;
    }

    public void notificar(Matricula matricula) {
        List<String> ids = matricula.getItens().stream().map(ItemMatricula::ofertaId).toList();
        List<String> disciplinas = ofertas.findAllById(ids).stream()
                .filter(oferta -> oferta.getSituacao() != SituacaoOferta.CANCELADA)
                .map(Oferta::getDisciplinaId)
                .sorted()
                .toList();
        sistema.notificar(matricula.getAlunoId(), matricula.getSemestre(), disciplinas);
    }
}

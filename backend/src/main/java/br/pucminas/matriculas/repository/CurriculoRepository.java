package br.pucminas.matriculas.repository;

import br.pucminas.matriculas.model.Curriculo;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface CurriculoRepository extends MongoRepository<Curriculo, String> {

    Optional<Curriculo> findBySemestreAndCursoId(String semestre, String cursoId);

    boolean existsByCursoId(String cursoId);

    boolean existsByOfertaIdsContains(String ofertaId);
}

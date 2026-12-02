package br.pucminas.matriculas.repository;

import br.pucminas.matriculas.model.Oferta;
import java.util.List;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface OfertaRepository extends MongoRepository<Oferta, String>, VagaRepository {

    List<Oferta> findBySemestre(String semestre);

    Optional<Oferta> findBySemestreAndDisciplinaId(String semestre, String disciplinaId);

    List<Oferta> findByProfessorId(String professorId);

    boolean existsByProfessorId(String professorId);

    boolean existsByDisciplinaId(String disciplinaId);
}

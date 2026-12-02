package br.pucminas.matriculas.repository;

import br.pucminas.matriculas.model.Matricula;
import java.util.List;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface MatriculaRepository extends MongoRepository<Matricula, String> {

    Optional<Matricula> findByAlunoIdAndSemestre(String alunoId, String semestre);

    List<Matricula> findBySemestre(String semestre);

    boolean existsByAlunoId(String alunoId);
}

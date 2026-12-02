package br.pucminas.matriculas.repository;

import br.pucminas.matriculas.model.PeriodoMatricula;
import java.util.List;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface PeriodoRepository extends MongoRepository<PeriodoMatricula, String> {

    Optional<PeriodoMatricula> findByEncerradoFalse();

    Optional<PeriodoMatricula> findBySemestre(String semestre);

    List<PeriodoMatricula> findAllByOrderBySemestreDesc();
}

package br.pucminas.matriculas.repository;

import br.pucminas.matriculas.model.Perfil;
import br.pucminas.matriculas.model.Usuario;
import java.util.List;
import java.util.Optional;
import org.springframework.data.mongodb.repository.ExistsQuery;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface UsuarioRepository extends MongoRepository<Usuario, String> {

    Optional<Usuario> findByLogin(String login);

    List<Usuario> findByPerfilOrderByNome(Perfil perfil);

    boolean existsByPerfil(Perfil perfil);

    /** Consulta explícita: cursoId existe apenas nos alunos. */
    @ExistsQuery("{ 'cursoId': ?0 }")
    boolean existeAlunoNoCurso(String cursoId);
}

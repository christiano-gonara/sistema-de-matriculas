package br.pucminas.matriculas.service;

import br.pucminas.matriculas.exception.NaoEncontradoException;
import br.pucminas.matriculas.exception.RegraDeNegocioException;
import br.pucminas.matriculas.model.Aluno;
import br.pucminas.matriculas.model.Curso;
import br.pucminas.matriculas.model.Disciplina;
import br.pucminas.matriculas.model.Perfil;
import br.pucminas.matriculas.model.Professor;
import br.pucminas.matriculas.model.Usuario;
import br.pucminas.matriculas.repository.CurriculoRepository;
import br.pucminas.matriculas.repository.CursoRepository;
import br.pucminas.matriculas.repository.DisciplinaRepository;
import br.pucminas.matriculas.repository.MatriculaRepository;
import br.pucminas.matriculas.repository.OfertaRepository;
import br.pucminas.matriculas.repository.UsuarioRepository;
import java.nio.charset.StandardCharsets;
import java.util.Set;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

/** Cadastros mantidos pela secretaria. */
@Service
public class CadastroService {

    private final CursoRepository cursos;
    private final DisciplinaRepository disciplinas;
    private final UsuarioRepository usuarios;
    private final CurriculoRepository curriculos;
    private final OfertaRepository ofertas;
    private final MatriculaRepository matriculas;
    private final PasswordEncoder senhas;

    CadastroService(CursoRepository cursos, DisciplinaRepository disciplinas, UsuarioRepository usuarios,
            CurriculoRepository curriculos, OfertaRepository ofertas, MatriculaRepository matriculas,
            PasswordEncoder senhas) {
        this.cursos = cursos;
        this.disciplinas = disciplinas;
        this.usuarios = usuarios;
        this.curriculos = curriculos;
        this.ofertas = ofertas;
        this.matriculas = matriculas;
        this.senhas = senhas;
    }

    public Disciplina salvarDisciplina(String id, String codigo, String nome, int creditos) {
        if (id != null && !disciplinas.existsById(id)) {
            throw new NaoEncontradoException("Disciplina não encontrada.");
        }
        return disciplinas.save(new Disciplina(id, codigo.trim().toUpperCase(), nome.trim(), creditos));
    }

    public void excluirDisciplina(String id) {
        if (cursos.existsByDisciplinaIdsContains(id) || ofertas.existsByDisciplinaId(id)) {
            throw new RegraDeNegocioException("Essa disciplina está em uso em um curso ou oferta.");
        }
        disciplinas.deleteById(id);
    }

    public Curso salvarCurso(String id, String nome, int creditos, Set<String> disciplinaIds) {
        if (id != null && !cursos.existsById(id)) {
            throw new NaoEncontradoException("Curso não encontrado.");
        }
        if (disciplinas.findAllById(disciplinaIds).size() != disciplinaIds.size()) {
            throw new NaoEncontradoException("Uma das disciplinas não existe.");
        }
        if (id != null) {
            boolean emCurriculo = curriculos.findAll().stream()
                    .filter(curriculo -> curriculo.cursoId().equals(id))
                    .flatMap(curriculo -> ofertas.findAllById(curriculo.ofertaIds()).stream())
                    .anyMatch(oferta -> !disciplinaIds.contains(oferta.getDisciplinaId()));
            if (emCurriculo) {
                throw new RegraDeNegocioException("Não dá para tirar do curso uma disciplina que está em um currículo.");
            }
        }
        return cursos.save(new Curso(id, nome.trim(), creditos, disciplinaIds));
    }

    public void excluirCurso(String id) {
        if (usuarios.existeAlunoNoCurso(id) || curriculos.existsByCursoId(id)) {
            throw new RegraDeNegocioException("Esse curso tem alunos ou currículo e não pode ser excluído.");
        }
        cursos.deleteById(id);
    }

    public Aluno salvarAluno(String id, String nome, String login, String senha, String registro, String cursoId) {
        if (!cursos.existsById(cursoId)) {
            throw new NaoEncontradoException("Curso não encontrado.");
        }
        Aluno aluno = id == null ? new Aluno() : buscar(id, Aluno.class);
        if (id != null && !cursoId.equals(aluno.getCursoId()) && matriculas.existsByAlunoId(id)) {
            throw new RegraDeNegocioException("Um aluno com matrículas não pode trocar de curso.");
        }
        aluno.setRegistro(registro.trim());
        aluno.setCursoId(cursoId);
        return salvarUsuario(aluno, nome, login, senha);
    }

    public Professor salvarProfessor(String id, String nome, String login, String senha, String registro) {
        Professor professor = id == null ? new Professor() : buscar(id, Professor.class);
        professor.setRegistro(registro.trim());
        return salvarUsuario(professor, nome, login, senha);
    }

    public void excluirUsuario(String id, Perfil perfil) {
        Usuario usuario = usuarios.findById(id)
                .filter(encontrado -> encontrado.getPerfil() == perfil)
                .orElseThrow(() -> new NaoEncontradoException("Cadastro não encontrado."));
        if (perfil == Perfil.ALUNO && matriculas.existsByAlunoId(id)) {
            throw new RegraDeNegocioException("Esse aluno tem matrículas e não pode ser excluído.");
        }
        if (perfil == Perfil.PROFESSOR && ofertas.existsByProfessorId(id)) {
            throw new RegraDeNegocioException("Esse professor tem disciplinas ofertadas e não pode ser excluído.");
        }
        usuarios.delete(usuario);
    }

    /** Na alteração, senha em branco mantém a atual. */
    private <T extends Usuario> T salvarUsuario(T usuario, String nome, String login, String senha) {
        usuario.setNome(nome.trim());
        usuario.setLogin(login.trim().toLowerCase());
        if (senha != null && !senha.isBlank()) {
            // O BCrypt considera apenas os primeiros 72 bytes.
            if (senha.length() < 8 || senha.getBytes(StandardCharsets.UTF_8).length > 72) {
                throw new RegraDeNegocioException("A senha precisa ter entre 8 e 72 caracteres.");
            }
            usuario.setSenhaHash(senhas.encode(senha));
        } else if (usuario.getSenhaHash() == null) {
            throw new RegraDeNegocioException("Informe uma senha para o primeiro acesso.");
        }
        return usuarios.save(usuario);
    }

    private <T extends Usuario> T buscar(String id, Class<T> tipo) {
        return usuarios.findById(id)
                .filter(tipo::isInstance)
                .map(tipo::cast)
                .orElseThrow(() -> new NaoEncontradoException("Cadastro não encontrado."));
    }
}

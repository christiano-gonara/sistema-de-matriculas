package br.pucminas.matriculas.repository;

import static org.springframework.data.mongodb.core.query.Criteria.where;

import br.pucminas.matriculas.model.Oferta;
import br.pucminas.matriculas.model.SituacaoOferta;
import java.util.List;
import org.bson.Document;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;

class VagaRepositoryImpl implements VagaRepository {

    private final MongoTemplate mongo;

    VagaRepositoryImpl(MongoTemplate mongo) {
        this.mongo = mongo;
    }

    @Override
    public boolean ocuparVaga(String ofertaId, String alunoId) {
        // "alunoIds.59 não existe" equivale a "há menos de 60 inscritos".
        Query query = Query.query(where("id").is(ofertaId)
                .and("situacao").is(SituacaoOferta.ABERTA)
                .and("alunoIds").ne(alunoId)
                .and("alunoIds." + (Oferta.MAXIMO_ALUNOS - 1)).exists(false));
        Update update = new Update().addToSet("alunoIds", alunoId);
        return mongo.updateFirst(query, update, Oferta.class).getModifiedCount() == 1;
    }

    @Override
    public boolean liberarVaga(String ofertaId, String alunoId) {
        Query query = Query.query(where("id").is(ofertaId)
                .and("situacao").is(SituacaoOferta.ABERTA)
                .and("alunoIds").is(alunoId));
        Update update = new Update().pull("alunoIds", alunoId);
        return mongo.updateFirst(query, update, Oferta.class).getModifiedCount() == 1;
    }

    @Override
    public void apurar(String semestre) {
        Document atingiuMinimo = new Document("$gte", List.of(
                new Document("$size", new Document("$ifNull", List.of("$alunoIds", List.of()))),
                Oferta.MINIMO_ALUNOS));
        Document situacao = new Document("$cond", List.of(
                atingiuMinimo, SituacaoOferta.ATIVA.name(), SituacaoOferta.CANCELADA.name()));
        mongo.getCollection(mongo.getCollectionName(Oferta.class)).updateMany(
                new Document("semestre", semestre).append("situacao", SituacaoOferta.ABERTA.name()),
                List.of(new Document("$set", new Document("situacao", situacao))));
    }
}

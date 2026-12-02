package br.pucminas.matriculas.config;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;

/** Exige um MongoDB local: docker compose up -d */
@SpringBootTest(properties = {
    "spring.mongodb.uri=mongodb://localhost:27027/matriculas_test",
    "app.secretaria-senha=senha-de-teste",
    "app.demo-senha=",
    "app.login-rapido=true",
    "app.verificacao-periodo-ms=3600000"
})
@AutoConfigureMockMvc
class LoginRapidoTest {

    @Autowired MockMvc http;
    @Autowired CargaInicial carga;

    @Test
    void entraSoDoProprioComputadorEEmContaDaLista() throws Exception {
        // Outro teste pode ter apagado o banco: recria a conta da secretaria.
        carga.run(null);

        http.perform(post("/api/auth/login-rapido/secretaria").with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.perfil").value("SECRETARIA"));
        http.perform(post("/api/auth/login-rapido/secretaria").with(csrf()).with(pedido -> {
            pedido.setRemoteAddr("192.168.0.20");
            return pedido;
        })).andExpect(status().isNotFound());
        http.perform(post("/api/auth/login-rapido/outra-conta").with(csrf()))
                .andExpect(status().isNotFound());
    }
}

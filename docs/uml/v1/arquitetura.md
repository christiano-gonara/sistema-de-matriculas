# Componentes (v1)

```mermaid
flowchart LR
  subgraph Navegador
    Web["React + Vite"]
  end
  subgraph API["API Spring Boot"]
    Seg["Segurança<br/>(sessão e CSRF)"]
    Ctl["Controllers"]
    Svc["Services"]
    Rep["Repositories"]
    Porta(("SistemaCobranca"))
    Sim["CobrancaSimulada"]
  end
  Db[("MongoDB Atlas")]

  Web -- "JSON /api" --> Seg
  Seg --> Ctl --> Svc --> Rep --> Db
  Svc --> Porta
  Sim -. implementa .-> Porta
  Sim --> Rep
```

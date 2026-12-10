import "dotenv/config"; //Carrega as variáveis de ambiente do arquivo .env.
import routes from "./routes/index.js"; //Importa as rotas centralizadas da aplicação.
import express from "express"; //Avisamos ao express que ele deve utilizar as rotas que criamos no index.ts.
import { db } from "./database/connection.js"; //Importamos a conexão com o PostgreSQL.
import cors from "cors"; //Importamos o cors para comunicar o front com o back.

const app = express();
const PORT = Number(process.env.PORT) || 4000;
app.use(cors());

app.use(express.json()); //Permite que o Express interprete dados enviados em formato JSON.

app.use("/api", routes); //Registra as rotas da aplicação com o prefixo /api.

app.get("/", (_req, res) => {
  res.send("API do AgendaPro funcionando!");
}); //Permite que o Express interprete dados enviados em formato JSON.

//Rota para consultar o status da API.
app.get("/api/status", (_req, res) => {
  res.json({
    mensagem: "API do AgendaPro funcionando!",
    status: "online"
  });
});

app.get("/api/db-test", async (_req, res) => {
  try {
    await db.raw("SELECT 1");

    res.json({ mensagem: "Conexão com PostgreSQL realizada com sucesso!" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensagem: "Erro ao conectar ao banco de dados." });
  }
}); //Rota para testar a conexão com o banco de dados.

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});




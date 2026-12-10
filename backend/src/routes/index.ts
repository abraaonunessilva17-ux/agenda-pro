import { Router } from "express";
import { listar, listarBarbeiros, salvar, buscarPorId, editarPorId, excluirPorId, criarPorAdmin } from "../controllers/usuarios.js";
import { login } from "../controllers/login.js";
import {
  salvarServices,
  listarServicos,
  buscarServicoPorId,
  atualizarServico,
  desativarServico,
  ativarServico,
} from "../controllers/servicos.js";
import {
  salvarHorario,
  listarHorariosBarbeiro,
  atualizarHorario,
  deletarHorarioExpediente,
} from "../controllers/horasServico.js";
import {
  criarAgendamento,
  listarAgendamentos,
  listarHorariosDisponiveis,
  excluirAgendamento,
  cancelarAgendamento,
} from "../controllers/appointments.js";
import { atualizarStatusAgendamento } from "../controllers/horasServico.js";

import autenticar from "../middlewares/auth.js";
import autorizar from "../middlewares/autorizar.js";

const router = Router();

router.post("/users/register", salvar);
router.post("/users/login", login);
router.get("/users/", autenticar, autorizar("admin"), listar);
router.get("/barbers", autenticar, autorizar("client", "barber", "admin"), listarBarbeiros);
router.get("/users/:id", autenticar, buscarPorId);
router.put("/users/:id", autenticar, editarPorId);
router.delete("/users/:id", autenticar, autorizar("admin"), excluirPorId);
router.post("/users", autenticar, autorizar("admin"), criarPorAdmin);

router.post("/services/", autenticar, autorizar("admin"), salvarServices);
router.get("/services/", autenticar, autorizar("client", "barber", "admin"), listarServicos);
router.get("/services/:id", autenticar, autorizar("admin"), buscarServicoPorId);
router.put("/services/:id", autenticar, autorizar("admin"), atualizarServico);
router.patch("/services/:id/desativar", autenticar, autorizar("admin"), desativarServico);
router.patch("/services/:id/ativar", autenticar, autorizar("admin"), ativarServico);

router.post("/working_hours/:id", autenticar, autorizar("admin"), salvarHorario);
router.get("/working_hours/:id", autenticar, autorizar("admin"), listarHorariosBarbeiro);
router.put("/working_hours/:id", autenticar, autorizar("admin"), atualizarHorario);
router.delete("/working_hours/:id", autenticar, autorizar("admin"), deletarHorarioExpediente);

router.post("/appointments", autenticar, autorizar("client", "admin"), criarAgendamento);
router.get("/appointments", autenticar, autorizar("client", "admin", "barber"), listarAgendamentos);
router.get("/appointments/available-slots", autenticar, autorizar("client", "admin", "barber"), listarHorariosDisponiveis);
router.patch("/appointments/:id", autenticar, atualizarStatusAgendamento);
router.delete("/appointments/:id", autenticar, autorizar("admin"), excluirAgendamento);
router.patch("/appointments/:id/cancel", autenticar, cancelarAgendamento); 

router.get(
  "/teste-admin",
  autenticar,
  autorizar("admin"),
  (req, res) => {
    return res.json({
      mensagem: "Acesso autorizado!",
      usuario: req.usuario,
    });
  }
);

export default router;
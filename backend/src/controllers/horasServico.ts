import { db } from "../database/connection.js"; //Importamos a conexão.
import { Request, Response } from "express"; //Importamos isso para tipar o req e o res com typescript.

export const salvarHorario = async (req: Request, res: Response) => {
    const idBarber = req.params.id; //Pega o id do barbeiro que vem pela requisição.
    const idBarberNumerico = Number(idBarber); //Transforma o idBarber em tipo number.
    const {day_of_week, start_time, end_time} = req.body; //Mapeamos os campos que virão no body 'corpo da requisição'.  
    const diaNumerico = Number(day_of_week); //Passamos o dia da semana para tipo numérico.

    if(!Number.isInteger(idBarberNumerico) || idBarberNumerico <= 0) { //Se o id do barbeiro for um número inteiro, e se for maior que zero.
       return res.status(400).send("ID inválido.");
    }

    if(!Number.isInteger(diaNumerico) || diaNumerico < 0 || diaNumerico > 6) { //Se o dia da semana (em que o barber trabalha) não for tipo number e inteiro, se for menor que zero ou maior que 6.
        return res.status(400).send("Dia inválido.");
    }

    if(!start_time || !end_time) { //Se o start_time e end_time forem vazios ou nulos.
       return res.status(400).send("Hora de início de expediente inválida.")
    }

    if(end_time <= start_time) { //Se o end_time for menor ou igual ao start_time.
       return res.status(400).send("Fim de expediente não pode ser menor que o de início.");
    }

    try {
      const salvarHServico = await db("working_hours").insert({barber_id: idBarberNumerico, day_of_week: diaNumerico, start_time, end_time, }); //Inserimos na tabela os dados 'dia da semana', horário de início e o de fim do expediente.

      return res.status(201).send("Horário de serviço adicionado.");

    } catch(erro) {
       return res.status(500).send("Erro do sistema.");
    }
}


export const listarHorariosBarbeiro = async (req: Request, res: Response) => {
    const idBarber = req.params.id;
    const idBarberNumerico = Number(idBarber);

    if(!Number.isInteger(idBarberNumerico) || idBarberNumerico <= 0) { //Se o id do barbeiro naõ for número inteiro, ou se for menor ou igual a zero.
       return res.status(400).send("ID inválido.");
    }
    try {
      const buscarHorariosBarber = await db("working_hours").select("id", "barber_id", "day_of_week", "start_time", "end_time").where({barber_id: idBarberNumerico});

      return res.status(200).json(buscarHorariosBarber); 
    } catch (erro) {
       return res.status(500).send("Erro do sistema.");
    }
}

export const atualizarHorario = async (req: Request, res: Response) => { //Essa função atualizará um serviço quando um barbeiro decidir trocar os horários de início ou de fim de expediente.
    const idHorarioDeServicoCriado = req.params.id; //Id do horário de serviço que já foi criado.
    const idRecebidoNumerico = Number(idHorarioDeServicoCriado); //Convertemos o id recebido para number.
    const {end_time, start_time} = req.body; //Mapeamos os campos que vem do corpo da requisição.

    if(!Number.isInteger(idRecebidoNumerico) || idRecebidoNumerico <= 0) { //Verifica se o id do serviço é tipo numérico, se é inteiro, e se é maior que zero.
        return res.status(400).send("ID inválido.");
    }

    if(!start_time || !end_time) { //Vericamos se o horário de início e o de fim do expediente vieram na requisição de atualização de horário.
       return res.status(400).send("Campos não preenchidos.");
    }

    if(end_time <= start_time) { //Verifica se o horário de término de expediente é menor que o de início.
        return res.status(400).send("Erro, horário de término não pode ser inferior ao de início");
    }

    try{
       const checarHorario = await db("working_hours").where({id: idRecebidoNumerico}).first(); //Fazemos uma busca no banco para checar se esse horário que desejamos alterar realmente está no banco de dados.

       if(!checarHorario) { //Se o horário não encontrar nada.
       return res.status(404).send("Horário de serviço não encontrado.");
       }  
    
       const alterarHorario = await db("working_hours").where({id: idRecebidoNumerico}).update({start_time, end_time}); //Alteramos os horários.

       return res.status(200).send("Horários atualizados.");

    } catch(erro) {
        return res.status(500).send("Erro do servidor.");
       }  
}
    

export const deletarHorarioExpediente = async (req: Request, res: Response) => {
    const idHorarioServicoCriado = req.params.id; //Id do horário de serviço que já foi criado.
    const idRecebidoNumerico = Number(idHorarioServicoCriado); //Convertemos o id recebido para number.

    if(!Number.isInteger(idRecebidoNumerico) || idRecebidoNumerico <= 0) { //Verifica se p id do horário criado é inteiro e se é maior que zero.
       return res.status(400).send("ID inválido.");
    }

    try {
       const checarHorario = await db("working_hours").where({id: idHorarioServicoCriado}).first(); //Fazemos uma busca no banco para checar se esse horário que desejamos alterar realmente está no banco de dados

       if(!checarHorario) { //Se o horário não encontrar nada.
       return res.status(404).send("Horário de serviço não encontrado.");
       } 

       const deletarExpediente = await db("working_hours").where({id: idRecebidoNumerico}).delete(); //Deletamos o expediente.

       return res.status(200).send("Expediente deletado!");

    } catch(erro) {
       return res.status(500).send("Erro do sistema");
    }
}
    
export const atualizarStatusAgendamento = async (req: Request, res: Response) => {
   const idAgendamento = req.params.id; //Id do agendamento do serviço.
   const idNumerico = Number(idAgendamento); //Convertemos o id para tipo number.
   const {status} = req.body; //Mapeamos o campo status do agendamento.
   const usuarioLogado = req.usuario;

   const statusPermitidos = ["pending", "confirmed", "completed", "canceled"]; //Definimos os status permitidos.
   if(!statusPermitidos.includes(status)) { //Verificamos com includes o valor do 'status' que o formulário da requisição receberá do usuário, se for um valor diferente dos status permitidos terá uma mensagem de erro.
      return res.status(400).send("Status inválido. Use: pending, confirmed, completed ou canceled.");
   };

   if(!Number.isInteger(idNumerico) || idNumerico <= 0) {
      return res.status(400).send("Campo id inválido.");
   };
   if(!status) { //Se o campo status foi preenchido.
      return res.status(400).send("Campo status é obirgatório.");
   }
   if (!usuarioLogado) {
        return res.status(401).send("Não autorizado.");
    }

    try {
       const buscarAgendamento = await db("appointments").where({id: idNumerico}).first();

       if(!buscarAgendamento) { //Se a busca der erro.
          return res.status(404).send("Erro ao buscar agendamento.");
       } 

       if(usuarioLogado.role === "client") { //Se o usuário for client.
        if (buscarAgendamento.client_id !== usuarioLogado.id) { //Se o usuário for dieferente do id do usuário logado.
        return res.status(403).send("Você não tem permissão para alterar este agendamento.");
       }

       if(status !== "canceled") { //Se o status for diferente de cancelado e tentar atualizar o status do agendamento.
        return res.status(403).send("Clientes só podem cancelar agendamentos.");
       }
}
       const atualizarStatusAgendamento = await db("appointments").where({id: idNumerico}).update({status}); //Atualizamos o status do agendamento.
       return res.status(200).send("Agendamento encontrado."); 
    } catch(erro) {
       return res.status(500).send("Erro do sistema.");
    }
}
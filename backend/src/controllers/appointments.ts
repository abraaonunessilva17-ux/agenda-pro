import { db } from "../database/connection.js"; //Importamos a conexão.
import { Request, Response } from "express"; //Importamos isso para tipar o req e o res com typescript.

function horaParaMinutos(horaTexto?: string): number | null {
    if (!horaTexto) return null;
    const partes = horaTexto.trim().slice(0, 5).split(":").map(Number);
    if (partes.length < 2 || Number.isNaN(partes[0]) || Number.isNaN(partes[1])) {
        return null;
    }
    return partes[0] * 60 + partes[1];
}

function obterDiaDaSemana(dataTexto: string): number | null {
    const matchSimples = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(dataTexto).trim());
    if (matchSimples) {
        const [, ano, mes, dia] = matchSimples;
        // Meio-dia local evita deslocamento de dia por fuso horário
        return new Date(Number(ano), Number(mes) - 1, Number(dia), 12, 0, 0).getDay();
    }

    const dataObj = new Date(dataTexto);
    if (Number.isNaN(dataObj.getTime())) return null;
    return dataObj.getDay();
}

function minutosParaHora(minutos: number): string {
    const horas = Math.floor(minutos / 60);
    const mins = minutos % 60;
    return `${String(horas).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}

export const criarAgendamento = async (req: Request, res: Response) => { //Essa função será usada tanto por usuário admin quanto por client.
    const { barber_id, client_id, service_id, appointment_date, start_time } = req.body; //Mapeamos os campos da tabela appointments que usaremos. O end_time não entra aqui, pois será calculado.
    const idUsuarioLogado = req.usuario?.id; //Isso pega o id do usuário logado
    const usuarioRole = req.usuario?.role; //Isso verifica o tipo de usuário, se é admin ou client.

    const barberIdNumber = Number(barber_id); //Isso passa o campo barber_id para tipo number.
    const serviceIdNumber = Number(service_id); //Isso passa o campo service_id para tipo number.

    let idDoClienteFinal: number | null = null; //Variável temporária.

    if (usuarioRole === "client") { //Se o usuário for tipo cliente.
        idDoClienteFinal = idUsuarioLogado ? Number(idUsuarioLogado) : null; //A variável recebe o próprio 'ID' dele.
    }
    else if (usuarioRole === "admin") {
        idDoClienteFinal = client_id !== undefined && client_id !== "" ? Number(client_id) : null; //A variável recebe o 'ID' do cliente que vem no body da requisição.
    }

    //Validações de campo vazio ou indefinido.
    if (!barber_id) { //Se campo barber_id veio vazio.
        return res.status(400).send("O campo barber_id é obrigatório.");
    }
    if (!idDoClienteFinal) { //Se campo idDoClienteFinal veio vazio.
        return res.status(400).send("O cliente é obrigatório.");
    }
    if (!service_id) { //Se campo service_id veio vazio.
        return res.status(400).send("O campo service_id é obrigatório.");
    }
    if (!appointment_date) { //Se campo appointment_date veio vazio.
        return res.status(400).send("O campo appointment_date é obrigatório.");
    }
    if (!start_time) { //Se campo start_time veio vazio.
        return res.status(400).send("O campo start_time é obrigatório.");
    }

    //Validações se campos são inteiros e maiores que zero.
    if (!Number.isInteger(barberIdNumber) || barberIdNumber <= 0) { //Se esse campo é inteiro ou menor que zero.
        return res.status(400).send("barber_id inválido.");
    }
    if (!Number.isInteger(idDoClienteFinal) || idDoClienteFinal <= 0) { //Se esse campo é inteiro ou menor que zero.
        return res.status(400).send("idDoClienteFinal inválido.");
    }
    if (!Number.isInteger(serviceIdNumber) || serviceIdNumber <= 0) { //Se esse campo é inteiro ou menor que zero.
        return res.status(400).send("service_id inválido.");
    }

    const inicioEmMinutos = horaParaMinutos(start_time);
    if (inicioEmMinutos === null) {
        return res.status(400).send("start_time inválido.");
    }

    const diaDaSemana = obterDiaDaSemana(appointment_date);
    if (diaDaSemana === null) {
        return res.status(400).send("appointment_date inválida.");
    }

    try {
        const verificarBarber = await db("users").where({ id: barberIdNumber, role: "barber" }).first(); //Verfica se barbeiro existe e se o tipo é barberiro mesmo.
        if (!verificarBarber) {
            return res.status(404).send("Erro ao buscar barbeiro.");
        }

        const verificarClient = await db("users").where({ id: idDoClienteFinal, role: "client" }).first(); //Verfica se cliente existe e se o tipo é cliente mesmo.
        if (!verificarClient) {
            return res.status(404).send("Erro ao buscar cliente.");
        }

        const verificarService = await db("services").where({ id: serviceIdNumber }).first(); //Verfica se serviço existe e se o mesmo.
        if (!verificarService) {
            return res.status(404).send("Erro ao buscar serviço.");
        }

        // Impede criar agendamento para um serviço desativado.
        if (verificarService.active === false) {
            return res.status(400).send("Não é possível agendar um serviço inativo.");
        }

        //1.Pegamos a duração do serviço (supondo que a coluna no banco se chame 'duration' e seja em minutos).
        const duracaoEmMinutos = Number(verificarService.duration);
        //2. Somamos o horário de início com a duração do serviço
        const terminoEmMinutos = inicioEmMinutos + duracaoEmMinutos;
        //3. Convertemos de volta para o formato de horas e minutos ("HH:MM")
        const horaFim = Math.floor(terminoEmMinutos / 60);
        const minutoFim = terminoEmMinutos % 60;

        const end_time = `${String(horaFim).padStart(2, '0')}:${String(minutoFim).padStart(2, '0')}`;

        // Verificamos se o barbeiro possui expediente cadastrado para o dia da semana escolhido.
        const expediente = await db("working_hours")
            .where({ barber_id: barberIdNumber, day_of_week: diaDaSemana })
            .first();

        if (!expediente) {
            return res.status(400).send("O barbeiro não possui expediente nesse dia.");
        }

        const expedienteInicioMin = horaParaMinutos(expediente.start_time);
        const expedienteFimMin = horaParaMinutos(expediente.end_time);

        if (
            expedienteInicioMin === null ||
            expedienteFimMin === null ||
            inicioEmMinutos < expedienteInicioMin ||
            terminoEmMinutos > expedienteFimMin
        ) {
            return res.status(400).send("Horário fora do expediente do barbeiro.");
        }

        // Verificamos se já existe conflito de horário para este barbeiro na mesma data (ignorando cancelados).
        const conflitoHorario = await db("appointments")
            .where({ barber_id: barberIdNumber, appointment_date: appointment_date })
            .andWhereNot("status", "canceled")
            .andWhere("start_time", "<", end_time)
            .andWhere("end_time", ">", start_time)
            .first();

        if (conflitoHorario) { //Se encontrar um colflito de horários.
            return res.status(400).send("Horário já ocupado com outro agendamento.");
        }

        const agendarHorario = await db("appointments").insert({
            barber_id: barberIdNumber,
            client_id: idDoClienteFinal,
            service_id: serviceIdNumber,
            appointment_date: appointment_date,
            start_time: start_time,
            end_time: end_time,
        }); //Fazemos o agendamento do novo horário no banco.

        if (!agendarHorario) {
            return res.status(404).send("Erro ao agendar horário.");
        }

        return res.status(200).send("Agendamento criado.");

    } catch (erro) {
        return res.status(500).send("Erro do sitema.");
    }
}

export const listarAgendamentos = async (req: Request, res: Response) => { //Essa função será usada tanto por usuário admin. client ou barber.
    const usuarioLogado = req.usuario; //Const que representa o usuário logado, seja ele admin, cliente ou barber.

    if (!usuarioLogado) {
        return res.status(401).send("Não autorizado.");
    }

    try {
        //Iniciamos a query base.
        let query = db("appointments")
            .leftJoin("users as barber", "appointments.barber_id", "barber.id")
            .leftJoin("users as client", "appointments.client_id", "client.id")
            .leftJoin("services", "appointments.service_id", "services.id")
            .select(
                "appointments.*",
                "barber.name as barber_name",
                "client.name as client_name",
                "services.name as service_name",
                "services.description as service_description"
            );
        //Fizemos left joins na query pois queremos que a lista nos mostre o nome do 'barbeiro', o nome do cliente' e o nome do 'serviço'.

        //Se for cliente, filtramos só os dele
        if (usuarioLogado.role === "client") {
            query = query.where("appointments.client_id", usuarioLogado.id);
        } //Se for client só é mostrado os agendamentos do cliente.
        else if (usuarioLogado.role === "barber") {
            query = query.where("appointments.barber_id", usuarioLogado.id);
        } //Se for barber é mostrado os agendamentos da agenda dele.
        //Se não for nenhum dos anteriores é admin, e busca tudo sem filtrar por id.

        // Executamos a query
        const agendamentos = await query;

        return res.status(200).json(agendamentos);

    } catch (erro) {
        return res.status(500).send("Erro do sistema.");
    }
}

export const cancelarAgendamento = async (req: Request, res: Response) => { //Cancela um agendamento atualizando o status para "canceled".
    const usuarioLogado = req.usuario; //Usuário autenticado via JWT.
    const idNumerico = Number(req.params.id); //ID do agendamento na rota.

    if (!usuarioLogado) {
        return res.status(401).send("Não autorizado.");
    }

    if (!Number.isInteger(idNumerico) || idNumerico <= 0) {
        return res.status(400).send("ID inválido.");
    }

    try {
        const agendamento = await db("appointments").where({ id: idNumerico }).first(); //Busca o agendamento alvo.

        if (!agendamento) {
            return res.status(404).send("Agendamento não encontrado.");
        }

        //Se for cliente, só pode cancelar o próprio agendamento.
        if (usuarioLogado.role === "client" && Number(agendamento.client_id) !== Number(usuarioLogado.id)) {
            return res.status(403).send("Você só pode cancelar seus próprios agendamentos.");
        }

        //Impede cancelar agendamentos já concluídos ou já cancelados.
        if (agendamento.status === "completed" || agendamento.status === "canceled") {
            return res.status(400).send("Este agendamento não pode ser cancelado.");
        }

        await db("appointments")
            .where({ id: idNumerico })
            .update({ status: "canceled" }); //Mantém o registro no banco com status "canceled".

        return res.status(200).send("Agendamento cancelado com sucesso.");
    } catch (erro) {
        return res.status(500).send("Erro do sistema.");
    }
};

export const excluirAgendamento = async (req: Request, res: Response) => {
    const idDaRota = req.params.id;
    const idNumerico = Number(idDaRota);

    if (!Number.isInteger(idNumerico) || idNumerico <= 0) {
        return res.status(400).send("ID inválido.");
    }

    try {
        const deletado = await db("appointments")
            .where({ id: idNumerico })
            .del();

        if (deletado === 0) {
            return res.status(404).send("Agendamento não encontrado.");
        }

        return res.status(200).send("Agendamento excluído com sucesso.");
    } catch (erro) {
        return res.status(500).send("Erro do sistema.");
    }
};

export const listarHorariosDisponiveis = async (req: Request, res: Response) => {
    const barberId = Number(req.query.barber_id);
    const serviceId = Number(req.query.service_id);
    const dataConsulta = String(req.query.date || req.query.appointment_date || "").trim();
    const intervaloMinutos = Number(req.query.intervalo) || 30; // Passo de 30 min por padrão

    if (!Number.isInteger(barberId) || barberId <= 0) {
        return res.status(400).send("barber_id inválido.");
    }
    if (!Number.isInteger(serviceId) || serviceId <= 0) {
        return res.status(400).send("service_id inválido.");
    }
    if (!dataConsulta) {
        return res.status(400).send("Data é obrigatória.");
    }

    const diaDaSemana = obterDiaDaSemana(dataConsulta);
    if (diaDaSemana === null) {
        return res.status(400).send("Data inválida.");
    }

    try {
        const servico = await db("services").where({ id: serviceId }).first();
        if (!servico) {
            return res.status(404).send("Serviço não encontrado.");
        }

        // Impede buscar horários disponíveis para um serviço desativado.
        if (servico.active === false) {
            return res.status(400).send("Não é possível consultar horários para um serviço inativo.");
        }

        const duracaoServico = Number(servico.duration);
        if (!Number.isFinite(duracaoServico) || duracaoServico <= 0) {
            return res.status(400).send("Duração do serviço inválida.");
        }

        const expediente = await db("working_hours")
            .where({ barber_id: barberId, day_of_week: diaDaSemana })
            .first();

        if (!expediente) {
            return res.status(200).json({ slots: [], mensagem: "Barbeiro sem expediente nesse dia." });
        }

        const inicioExpediente = horaParaMinutos(expediente.start_time);
        const fimExpediente = horaParaMinutos(expediente.end_time);

        if (inicioExpediente === null || fimExpediente === null || fimExpediente <= inicioExpediente) {
            return res.status(400).send("Configuração de expediente inválida.");
        }

        const agendamentosOcupados = await db("appointments")
            .where({ barber_id: barberId, appointment_date: dataConsulta })
            .andWhereNot("status", "canceled")
            .select("start_time", "end_time");

        const intervalosOcupados = agendamentosOcupados
            .map((ag) => ({
                inicio: horaParaMinutos(ag.start_time),
                fim: horaParaMinutos(ag.end_time),
            }))
            .filter((item): item is { inicio: number; fim: number } => item.inicio !== null && item.fim !== null);

        const slotsDisponiveis: string[] = [];

        for (let inicioSlot = inicioExpediente; inicioSlot + duracaoServico <= fimExpediente; inicioSlot += intervaloMinutos) {
            const fimSlot = inicioSlot + duracaoServico;

            const temConflito = intervalosOcupados.some(
                (ocupado) => inicioSlot < ocupado.fim && fimSlot > ocupado.inicio
            );

            if (!temConflito) {
                slotsDisponiveis.push(minutosParaHora(inicioSlot));
            }
        }

        return res.status(200).json({ slots: slotsDisponiveis });
    } catch (erro) {
        return res.status(500).send("Erro do sistema.");
    }
};
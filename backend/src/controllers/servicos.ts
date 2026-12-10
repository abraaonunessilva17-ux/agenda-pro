import { db } from "../database/connection.js"; //Importamos a conexão.
import { Request, Response } from "express"; //Importamos isso para tipar o req e o res com typescript.


export const salvarServices = async (req: Request, res: Response) => {
     const { name, description, price, duration } = req.body; //Essa const guarda os campos que receberemos

     const precoNumerico = Number(price); //Essa const armazena o price já como tipo numérico.
     const durationNumerico = Number(duration); //Essa const armazena o duration já como tipo numérico.
     
     if(!name || !name.trim() ) { //Se name estiver vazio.
        return res.status(400).send("Campo nome obrigatório.");
     }

     if(!description || !description.trim()) { //Se description estiver vazio.
        return res.status(400).send("Campo description obrigatório.");
     }

     if(!Number.isFinite(precoNumerico) || precoNumerico <= 0) { //Se o preço for menor que zero.
        return res.status(400).send("Preço inválido.");
     }

     if(!Number.isInteger(durationNumerico) || durationNumerico <= 0) { //Se a duração não for um número inteiro maior que zero.
         return res.status(400).send("Duração inválida.");
     }


     try {
        const servicos = await db("services").insert({name, description, price: precoNumerico, duration: durationNumerico});

        return res.status(201).send("Serviço cadastrado com sucesso.");


     } catch(erro) {
        return res.status(500).send("Erro do sistema.");
     }
}


export const listarServicos = async (req: Request, res: Response) => {
   try {
      const statusQuery = String(req.query.status || "").toLowerCase(); //Permite filtrar por status quando enviado na query.
      let query = db("services").select("id", "name", "description", "price", "duration", "active");

      if (statusQuery === "active") {
         query = query.where({ active: true });
      } else if (statusQuery === "inactive") {
         query = query.where({ active: false });
      }

      const servicos = await query;

      return res.status(200).json(servicos);

   } catch(erro) {
      return res.status(500).send("Erro do sistema.");
   }
}


export const buscarServicoPorId = async (req: Request, res: Response) => {
   const idRecebido = req.params.id;
   const idConvertido = Number(idRecebido);

   if(!Number.isInteger(idConvertido) || idConvertido <= 0) { //Se o idConvertido é um número inteiro maior que do que zero..
      return res.status(400).send("Id inválido.");
   }
   
   try {
      const servico = await db("services").select("id", "name", "description", "price", "duration", "active").where({id: idConvertido}).first();

      if(!servico) { //Se não houver um serviço válido.
         return res.status(404).send("O serviço não foi encontrado.")
      }

      return res.status(200).json(servico);
   } catch(erro) {
      return res.status(500).send("Erro no sistema.");
   }
}

export const atualizarServico = async (req: Request, res: Response) => {
   const idNumerico = Number(req.params.id);

   if (!Number.isInteger(idNumerico) || idNumerico <= 0) {
      return res.status(400).send("Id inválido.");
   }

   try {
      const servico = await db("services")
         .select("id", "name", "description", "price", "duration", "active")
         .where({ id: idNumerico })
         .first();

      if (!servico) {
         return res.status(404).send("O serviço não foi encontrado");
      }

      const { name, description, price, duration, active } = req.body;

      const novoNome = name !== undefined ? String(name).trim() : servico.name;
      const novaDescricao =
         description !== undefined ? String(description).trim() : servico.description;

      const precoFonte = price !== undefined ? price : servico.price;
      const precoNumerico = Number(String(precoFonte).replace(",", "."));

      const duracaoFonte = duration !== undefined ? duration : servico.duration;
      const durationNumerico = Number(duracaoFonte);

      const novoActive = active !== undefined ? Boolean(active) : servico.active;

      if (!novoNome) {
         return res.status(400).send("Campo nome obrigatório.");
      }

      if (!novaDescricao) {
         return res.status(400).send("Campo description obrigatório.");
      }

      if (!Number.isFinite(precoNumerico) || precoNumerico <= 0) {
         return res.status(400).send("Preço inválido");
      }

      if (!Number.isInteger(durationNumerico) || durationNumerico <= 0) {
         return res.status(400).send("Duração inválida.");
      }

      const linhasAfetadas = await db("services")
         .where({ id: idNumerico })
         .update({
            name: novoNome,
            description: novaDescricao,
            price: precoNumerico,
            duration: durationNumerico,
            active: novoActive,
         });

      if (!linhasAfetadas) {
         return res.status(404).send("Erro ao editar serviço.");
      }

      const servicoAtualizado = await db("services")
         .select("id", "name", "description", "price", "duration", "active")
         .where({ id: idNumerico })
         .first();

      return res.status(200).json({ servico: servicoAtualizado });
   } catch (erro) {
      return res.status(500).send("Erro do sistema.");
   }
};

export const desativarServico = async (req: Request, res: Response) => {
   const idDaRota = req.params.id; //Para pegar o 'id' da rota.
   const idDaRotaNumerico = Number(idDaRota); //Passamos o id da rota para tipo numérico.

   if(!Number.isInteger(idDaRotaNumerico) || idDaRotaNumerico <= 0) { //Valida se o id da rota é um número inteiro e maior que zero.
      return res.status(400).send("ID inválido.");
   }

   try {
      const desativarService = await db("services").where({id: idDaRotaNumerico}).update({active: false}); //Editamos o serviço para que ele seja desativado, fazemos por meio de trocar o valor do campo 'active' para falso.

      if(desativarService === 0) { //Se der erro na edição do serviço.
         return res.status(404).send("O serviço não foi encontrado.");
      }

      return res.status(200).send("Serviço desativado com sucesso.");
   } catch(erro) {
      return res.status(500).send("Erro do sistema.");
   }
}

export const ativarServico = async (req: Request, res: Response) => { //Essa é para ativar o serviço tempos depois.
   const idDaRota = req.params.id; //Para pegar o 'id' da rota.
   const idDaRotaNumerico = Number(idDaRota); //Passamos o id da rota para tipo numérico.

   if(!Number.isInteger(idDaRotaNumerico) || idDaRotaNumerico <= 0) { //Valida se o id da rota é um número inteiro e maior que zero.
      return res.status(400).send("ID inválido.");
   }

   try {
      const ativarService = await db("services").where({id: idDaRotaNumerico}).update({active: true}); //Editamos o serviço para que ele seja ativado, fazemos por meio de trocar o valor do campo 'active' para true.

      if(ativarService === 0) { //Se der erro na edição do serviço.
         return res.status(404).send("O serviço não foi encontrado.");
      }

      return res.status(200).send("Serviço ativado com sucesso.");
   } catch(erro) {
      return res.status(500).send("Erro do sistema.");
   }
}
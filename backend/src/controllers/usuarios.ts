//OBS: Nunca, jamais, salve a senha em texto puro no banco. Se o banco vazar (ou alguém tiver acesso ao pgAdmin), a senha de todo mundo estará lá, legível. Você deve usar uma biblioteca chamada bycript para gerar um "hash" da senha antes do 'insert'. 

import { db } from "../database/connection.js"; //Importamos a conexão.
import bcrypt from "bcrypt"; //Importamos bcrypt
import { Request, Response } from "express"; //Importamos isso para tipar o req e o res com typescript.

export const salvar = async (req: Request, res: Response) => {
        const user = {
            name: req.body.name,
            email: req.body.email,
            password: req.body.password
        }

        if(!user.name || !user.name.trim()) {
            //Se não tiver o nome.
            return res.status(400).send("Preencha o campo nome.");
        }
        if(!user.email) {
            //Se não tiver o email.
            return res.status(400).send("E-mail obrigatório");
        }
        if(!user.email.includes("@")) {
            //Se o e-mail não tiver @.
            return res.status(400).send("E-mail inválido.")
        }
        if(!user.password) {
            //Se não tiver senha.
            return res.status(400).send("Preencha o campo password.");
        }

        try {
            const salt = bcrypt.genSaltSync(10) //Aqui encriptamos a senha. Isso significa que você consegue transformar "senha123" em "hashxyz", mas não consegue transformar "hashxyz" de volta em "senha123".

            user.password = bcrypt.hashSync(user.password, salt) //Aqui passamos a senha no bycript.

            //Abaixo faremos uma validação para impedir que alguém se cadastre um segunda vez, para impedir dados duplicados. 
            const UsuarioVindoDoBanco = await db("users").where({email: user.email}).first(); //Nessa const dizemos: Que na tabela 'users' buscaremos na coluna 'email' o valor de email digitado pelo usuário que já se cadastrou. E com o first() no fim dizemos: Pegaremos SOMENTE um usuário que o seu e-mail já estava cadastrado. 
            if(UsuarioVindoDoBanco) { //Se UsuarioVindoDoBanco for true, ou seja, se ele já estiver no banco..
               return res.status(400).send("Usuário já cadastrado.")
            } // CORREÇÃO: Passando os campos explicitamente para evitar erro de coluna.OBS: Isso deu um erro gigante na 1° vez, vc precisa passar exatamente quais dados quer salvar.
            await db('users').insert({
                name: user.name,
                email: user.email,
                password: user.password
            });

            res.status(200).send("Cadastrado com sucesso"); //Se o usuário não tiver sido cadastrado ele é inserido no banco.
            
        }
        catch(erro) {
            return res.status(500).send("Erro interno ao cadastrar usuário."); //Se houver algum erro do banco em si duranto o processo. Ex: Queda de internet ou outro.
        }
}


export const listar = async (req: Request, res: Response) => {

    try {
       //Buscamos na tabela users os usuários com os seguintes campos. (Sem o password).
       const usuarios = await db("users").select(
         "id",
         "name",
         "email",
         "role",
         "active",
         "avatar",
         "specialty",
         "bio"
       );

       return res.status(200).json(usuarios);

    } catch(erro) {
       return res.status(500).send("Erro interno ao buscar usuários");
    }
}


export const listarBarbeiros = async (req: Request, res: Response) => {

    try {
       //Buscamos apenas os usuários com perfil de barbeiro e ativos, sem expor dados sensíveis.
       const barbeiros = await db("users")
         .select("id", "name", "role", "active", "avatar", "specialty", "bio")
         .where({ role: "barber", active: true });

       return res.status(200).json(barbeiros);

    } catch(erro) {
       return res.status(500).send("Erro interno ao buscar barbeiros.");
    }
}


export const buscarPorId = async (req: Request, res: Response) => {
     const idRecebido = req.params.id; //Pega o id do usuário.

     const usuarioLogado = req.usuario; //Essa const representa o usuario logado que vem de 'autenticar'.

     const idConvertido = Number(idRecebido); //Convertemos o tipo do id para number.

     try {
        if(!idRecebido || !Number.isInteger(idConvertido) || idConvertido <= 0) { //Se o id recebido não existir ou se for vazio.
        return res.status(400).send("Id Recebido é inválido.");
        }

        if(!usuarioLogado) { //Verificamos se o usuário que vem de 'autenticar' está logado.
         return res.status(401).send("Usuário não autenticado.")
        }

        if(usuarioLogado.role === "admin") { //Se o tipo de usuário atual for admin..
         const usuario = await db("users")
           .select("id", "name", "email", "role", "active", "avatar", "specialty", "bio")
           .where({ id: idConvertido })
           .first(); //Busca o usuário pelo id recebido.

         if(!usuario) { //Se o usuário não for encontrado na busca..
            return res.status(404).send("Usuario não encontrado."); 
         }
         return res.status(200).json(usuario);

        }
        else if(idConvertido === usuarioLogado.id) { //Se não for admin, permite a busca somente se o usuário buscado.id for o mesmo que está buscando.
        const usuario = await db("users")
          .select("id", "name", "email", "role", "active", "avatar", "specialty", "bio")
          .where({ id: idConvertido })
          .first(); //Buscamos o usuário na tabela users, isso na coluna id, se a mesma tiver o mesmo valor que 'idConvertido'.

        if(!usuario) { //Se o usuário não for encontrado na busca.
            return res.status(404).send("Usuario não encontrado.");
        }
        return res.status(200).json(usuario);
        }

        return res.status(403).send("Você não tem permissão para consultar este usuário.");

     } catch(erro) {
        return res.status(500).send("Erro no sitema.");
     }
}


export const editarPorId = async (req: Request, res: Response) => {
    const idRecebido = req.params.id; //Pega o id do usuário.

    const usuarioLogado = req.usuario; //Essa const representa o usuario autenticado que vem de 'autenticar'.

    const idConvertido = Number(idRecebido); //Convertemos o tipo do id para number.

    const { name, email, password, role, active, avatar, specialty, bio } = req.body; //Pegamos os campos que desejamos atualizar.

    try {
        if(!idRecebido || !Number.isInteger(idConvertido) || idConvertido <= 0) { //Se o id recebido não existir ou se for vazio.
            return res.status(400).send("Id Recebido é inválido.");
        }

        if(!usuarioLogado) { //Verificamos se o usuário que vem de 'autenticar' está logado.
            return res.status(401).send("Usuário não autenticado.");
        }

        //Buscamos o usuário que vai ser editado.
        const usuario = await db("users")
            .select("id", "name", "email", "role", "active", "avatar", "specialty", "bio")
            .where({ id: idConvertido })
            .first();

        if(!usuario) {
            return res.status(404).send("Usuário não encontrado.");
        }

        // Se não for admin, só poderá editar o próprio cadastro.
        if(usuarioLogado.role !== "admin" && usuarioLogado.id !== idConvertido) {
            return res.status(403).send("Você não tem permissão para editar este usuário.");
        }

        //Verificamos se pelo menos um campo foi enviado.
        if (
            name === undefined &&
            email === undefined &&
            password === undefined &&
            role === undefined &&
            active === undefined &&
            avatar === undefined &&
            specialty === undefined &&
            bio === undefined
        ) {
            return res.status(400).send("Nenhum campo foi enviado para atualização.");
        }

        //Validamos o nome.
        if(name !== undefined && (typeof name !== "string" || name.trim().length < 3)) {
            return res.status(400).send("Nome inválido.");
        }

        //Validamos o email.
        if(email !== undefined && (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
            return res.status(400).send("Email inválido.");
        }

        //Verificamos se o e-mail já pertence a outro usuário.
        if(email !== undefined) {
            const emailExistente = await db("users")
                .where({ email })
                .whereNot({ id: idConvertido })
                .first();

            if(emailExistente) {
                return res.status(409).send("Este email já está cadastrado.");
            }
        }

        //Validamos a senha.
        if(password !== undefined && (typeof password !== "string" || password.length < 8)) {
            return res.status(400).send("A senha deve ter pelo menos 8 caracteres.");
        }

        //Validamos os campos opcionais do perfil do barbeiro (aceitam string ou null para limpar).
        if(avatar !== undefined && avatar !== null && typeof avatar !== "string") {
            return res.status(400).send("URL do avatar inválida.");
        }

        if(specialty !== undefined && specialty !== null && typeof specialty !== "string") {
            return res.status(400).send("Especialidade inválida.");
        }

        if(bio !== undefined && bio !== null && typeof bio !== "string") {
            return res.status(400).send("Bio inválida.");
        }

        //Criamos o objeto com os campos que serão atualizados.
        const dadosAtualizados: any = {};

        if(name !== undefined) dadosAtualizados.name = name.trim();
        if(email !== undefined) dadosAtualizados.email = email.trim().toLowerCase();

        //Se uma senha foi enviada, geramos um novo hash.
        if(password !== undefined) {
            dadosAtualizados.password = await bcrypt.hash(password, 10);
        }

        //Campos de perfil do barbeiro: string vazia ou só espaços vira null no banco.
        if(avatar !== undefined) {
            dadosAtualizados.avatar = typeof avatar === "string" && avatar.trim() ? avatar.trim() : null;
        }

        if(specialty !== undefined) {
            dadosAtualizados.specialty = typeof specialty === "string" && specialty.trim() ? specialty.trim() : null;
        }

        if(bio !== undefined) {
            dadosAtualizados.bio = typeof bio === "string" && bio.trim() ? bio.trim() : null;
        }

        if(usuarioLogado.role === "admin") { //Se o tipo de usuário atual for admin..

            if(role !== undefined) {
                if(!["admin", "barber", "client"].includes(role)) {
                    return res.status(400).send("Perfil inválido.");
                }

                dadosAtualizados.role = role;
            }

            if(active !== undefined) {
                if(typeof active !== "boolean") {
                    return res.status(400).send("O campo active deve ser booleano.");
                }

                dadosAtualizados.active = active;
            }

        } else {
            // Barber e client não podem alterar role ou active.
            if(role !== undefined || active !== undefined) {
                return res.status(403).send("Você não tem permissão para alterar perfil ou status.");
            }
        }

        console.log("ID:", idConvertido);
        console.log("Dados recebidos:", req.body);
        console.log("Dados para atualização:", dadosAtualizados);

        // Atualizamos os dados no banco.
        await db("users")
            .where({ id: idConvertido })
            .update(dadosAtualizados);

        // Buscamos novamente o usuário atualizado, sem a senha.
        const usuarioAtualizado = await db("users")
            .select("id", "name", "email", "role", "active", "avatar", "specialty", "bio")
            .where({ id: idConvertido })
            .first();

        return res.status(200).json({
            mensagem: "Usuário atualizado com sucesso.",
            usuario: usuarioAtualizado
        });

    } catch(erro) {
        return res.status(500).send("Erro no sistema.");
    }
};


export const excluirPorId = async (req: Request, res: Response) => { //OBS: Essa função não irá excluir o usuário realmente, pois como há várias tabelas que se relacionam com 'users.id', então não será permitido uma exclusão pela permanência dos dados. O que faremos é uma 'desativação' por meio do 'active = false'.
    const idRecebido = req.params.id; //Recebe o id que será apagado/desativado.
    const idConvertido = Number(idRecebido); //Passa ele para o tipo numérico.

    const usuarioLogado = req.usuario; //Essa const representa o usuario logado que vem de 'autenticar'.

    try{
        if(!idRecebido || !Number.isInteger(idConvertido) || idConvertido <= 0) { //Verificamos se idConvertido é um número inteiro.
        return res.status(400).send("ID inválido.")
       }

        if(!usuarioLogado) { //Se não existir um usuário autenticado. OBS: Refere-se ao user que irá 'apagar' outro. Ou seja, um admin.
        return res.status(401).send("Usuário não autenticado.")
        }

        const usuario = await db("users").select("id", "name", "email", "role", "active").where({ id: idConvertido}).first(); //Buscamos o usuário a ser excluído/desativado na tabela users, isso na coluna id, se a mesma tiver o mesmo valor que 'idConvertido'.

        if(!usuario) { //Se não encontrar o usuário a ser excluído/desativado.
        return res.status(404).send("Usuário não encontrado.");
        }

        if(!usuario.active) { //Verifica se o usuário que será desativado já está desativado.
        return res.status(400).send("Este usuário já está desativado.");    
        }

        if(usuario.id === usuarioLogado.id) { //Se o usuário a ser apagado/desativado for o mesmo usuário admin que está apagando.
        return res.status(400).send("Usuário admin não pode se autoremover.");
        }

        await db("users").where({id: idConvertido}).update({ active: false });

        return res.status(200).send("Usuário desativado com sucesso.");

    } catch(erro) {
       return res.status(500).send("Erro no sitema");
    }
}


export const criarPorAdmin = async (req: Request, res: Response) => {
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  const email =
    typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password =
    typeof req.body.password === "string" ? req.body.password : "";
  const role = req.body.role ?? "client";
  const avatar =
    typeof req.body.avatar === "string" && req.body.avatar.trim()
      ? req.body.avatar.trim()
      : null;
  const specialty =
    typeof req.body.specialty === "string" && req.body.specialty.trim()
      ? req.body.specialty.trim()
      : null;
  const bio =
    typeof req.body.bio === "string" && req.body.bio.trim()
      ? req.body.bio.trim()
      : null;

  if (!name) {
    return res.status(400).send("Preencha o campo nome.");
  }
  if (!email) {
    return res.status(400).send("E-mail obrigatório.");
  }
  if (!email.includes("@")) {
    return res.status(400).send("E-mail inválido.");
  }
  if (!password) {
    return res.status(400).send("Preencha o campo password.");
  }
  if (!["client", "barber", "admin"].includes(role)) {
    return res.status(400).send("Perfil inválido.");
  }

  try {
    const usuarioExistente = await db("users").where({ email }).first();
    if (usuarioExistente) {
      return res.status(400).send("Usuário já cadastrado.");
    }

    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);

    const [criado] = await db("users")
      .insert({
        name,
        email,
        password: hashedPassword,
        role,
        active: true,
        avatar,
        specialty,
        bio,
      })
      .returning(["id", "name", "email", "role", "active", "avatar", "specialty", "bio"]);

    return res.status(201).json({
      mensagem: "Usuário cadastrado com sucesso.",
      usuario: criado,
    });
  } catch (erro) {
    return res.status(500).send("Erro interno ao cadastrar usuário.");
  }
};
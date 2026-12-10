import { db } from "../database/connection.js"; //Importamos a conexão.
import { Request, Response } from "express"; //Importamos isso para tipar o req e o res com typescript.
import bcrypt from "bcrypt"; //Importa o bcrypt para a senha.
import jwt from "jsonwebtoken"; //Importa o JWT para gerar o token.

export const login = async (req: Request, res: Response) => {
    const user = {
        email: req.body.email,
        password: req.body.password
    }

    if(!user.email) { //Se não tiver e-mail.
        return res.status(400).send("Campo e-mail obrigatório.");
    }
    if(!user.email.includes("@")) {
        return res.status(400).send("E-mail inválido devido a erro.");
    }
    if(!user.password) { //Se não tiver uma senha. 
        return res.status(400).send("Campo password obrigatório.");
    }
    

    try{
       const verificar = await db("users").where({email: user.email}).first(); //Fazemos uma busca na tabela users para encontrar o usuário atual pelo seu e-mail.

       if(!verificar) { //Se o usuário não estiver no banco.
        return res.status(401).send("E-mail ou senha inválidos.")
       }
       if(!verificar.active) { //Se o usuário não estiver ativo.
          return res.status(403).send("Usuário não está ativo.")
       }

       const senhaValida = await bcrypt.compare(user.password, verificar.password); //Usamos o bcrypt para comparar a senha recebida (user.password) com a que foi registrada no banco. Temos um booleano de resposta (true ou false).

       if(!senhaValida) { //Se houve erro ao validar  a senha..
         return res.status(401).send("E-mail ou senha inválidos.");
       } 

       //Com tudo certo, geramos o token de acesso.
       const token = jwt.sign(
        {
            id: verificar.id,
            role: verificar.role //Os dados que colocamos aqui são os que queremos que tenham no token (id e role - tipo de usuário).
        },
        process.env.JWT_SECRET as string, //SECRET é a chave privada usada para assinar o token, armazenada no .env.
        { expiresIn: "1d" }
       )

       return res.status(200).json({
        mensagem: "Login realizado com sucesso!",
        token,
        user: {
            id: verificar.id,
            name: verificar.name,
            email: verificar.email,
            role: verificar.role
        }
       });

    }
    catch(erro) {
        console.error(erro)
       return res.status(500).send("Erro interno do servidor.");
    }

    
}
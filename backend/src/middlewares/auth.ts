//Middleware responsável por verificar se a requisição foi feita por um usuário autenticado. Ela valida o token enviado pelo cliente e identifica quem é o usuário.

import { Request, Response, NextFunction } from "express"; //Importamos isso para tipar o req e o res com typescript.

import jwt from "jsonwebtoken"; //Importa o JWT para gerar o token.

function autenticar(req: Request, res: Response, next: NextFunction) {
    console.log("AUTH EXECUTOU");

    const authHeader = req.headers.authorization; //Pega o cabeçalho 'Authorization' da requisição.

    console.log("Authorization recebido:", authHeader);

    if(!authHeader) {  //Se não existir token, bloqueia a requisição.
        return res.status(401).json({
            erro: "Token não informado"
        });
    }

    const partes = authHeader.trim().split(/\s+/);

    const tipo = partes[0];
    const token = partes[1];
    
    if(tipo !== "Bearer" || !token) {
        return res.status(401).json({
            erro: "Formato do token inválido"
        })
    }

    /*const token = authHeader.split(" ")[1]; //Extrai apenas o token ("Bearer xxxxxxxxx").*/

    const secret = process.env.JWT_SECRET

    if(!secret) {
        return res.status(500).json({
            erro: "Chave JWT não configurada."
        })
    }

    try {
        //Verifica se o token é válido usando a chave secreta.
        const usuario = jwt.verify(
            token,
            secret
        );
        
        //Verifica se o payload retornado é um objeto.
        if(typeof usuario === "string") {
            return res.status(401).json({
                erro: "Dados do token inválidos."
            })
        }

        //Verifica se o ID e a role possuem os valores esperados.
        if(
            typeof usuario.id !== "number" ||
            !["admin", "barber", "client"].includes(usuario.role as string)
        ) {
            return res.status(401).json({
                erro: "Dados do token inválidos"
            });
        }

        //Salva os dados do usuário na requisição para uso nas próximas etapas.
        req.usuario = {
            id: usuario.id,
            role: usuario.role as "admin" | "barber" | "client"
        };

        next(); //Permite que a requisição continue para a próxima etapa.

    } catch(erro) {
        //Se o token for inválido ou expirado, bloqueia a requisição.
         return res.status(401).json({
            erro: "Token inválido"
        });
    }
}


export default autenticar;
 
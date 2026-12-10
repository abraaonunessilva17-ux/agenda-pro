import { Request, Response, NextFunction } from "express"; //Importamos isso para tipar o req e o res com typescript.

function autorizar(...roles: string[]) {
    console.log("AUTH EXECUTOU");

   return (req: Request, res: Response, next: NextFunction) => {
    //1. Verificar se existe usuário autenticado.
     if(!req.usuario) {
        return res.status(401).send("Usuário não autenticado.");
     }

     //2. Verificar se o cargo do usuário está permitido.
     if(!roles.includes(req.usuario.role)) {
        return res.status(403).send("Você não tem permissão para usar esse recurso.");
     }

     //3. Permitir que a requisição continue.
     next();
   }
}

export default autorizar;
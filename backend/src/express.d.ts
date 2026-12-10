//Isso declara exatamente os dois dados que colocamos no JWT: id e role.

declare global {
    namespace Express {
        interface Request {
            usuario?: {
                id: number;
                role: "admin" | "barber" | "client";
            };
        }
    }
}

export {};
# 💈 Agenda-PRO

Sistema full-stack de agendamento e gestão para barbearias, desenvolvido com foco em experiência do usuário, controle de acesso por perfil e arquitetura modular. A aplicação conecta clientes, barbeiros e administradores em uma plataforma única — permitindo desde a reserva rápida de horários até o gerenciamento completo de serviços, turnos de atendimento e usuários.

---

## ✨ Funcionalidades

### 👤 Cliente (`client`)
* Cadastro e autenticação segura com JWT.
* Visualização do catálogo de serviços, preços e duração.
* Agendamento de horários disponíveis por barbeiro, data e serviço.
* Acompanhamento e cancelamento dos próprios agendamentos.

### ✂️ Barbeiro (`barber`)
* Visualização da agenda diária e histórico de atendimentos.
* Gestão de status dos agendamentos atribuídos.

### 🛠️ Administrador (`admin`)
* **Gestão de Serviços:** criação, edição, ativação/desativação e controle de valores.
* **Gestão de Horários:** configuração de turnos, intervalos e disponibilidade da barbearia.
* **Gestão de Usuários:** listagem, paginação, busca e alteração de perfis de acesso (`admin`, `barber`, `client`).
* **Controle Geral de Agendamentos:** visão completa das reservas do estabelecimento.

---

## 🚀 Tecnologias Utilizadas

### Frontend
* **Next.js** (App Router) & **React**
* **TypeScript**
* **Tailwind CSS** (Design system próprio com paleta escura, tipografia *Cinzel* e *Oswald* e componentes reutilizáveis)
* **Axios** (Integração com API REST e interceptors de autenticação)

### Backend
* **Node.js** & **Express**
* **TypeScript**
* **PostgreSQL** & **Knex.js** (Migrations, seeds e query builder)
* **JWT (JSON Web Token)** & **bcrypt** (Autenticação e controle de permissões por role)

---

## 📁 Estrutura do Projeto

```bash
agendapro/
├── backend/          # API REST, regras de negócio, migrations e conexão com banco
│   ├── src/
│   ├── knexfile.js
│   └── .env.example
└── frontend/         # Aplicação web Next.js, páginas, contextos e componentes UI
    └── src/
```

---

## ⚙️ Como Rodar Localmente

### Pré-requisitos
* **Node.js** (v18 ou superior)
* **PostgreSQL** rodando localmente ou em nuvem

### 1. Clonar o repositório
```bash
git clone [https://github.com/abraaonunessilva17-ux/agenda-pro.git](https://github.com/abraaonunessilva17-ux/agenda-pro.git)
cd agenda-pro
```

### 2. Configurar e iniciar o Backend
```bash
cd backend
npm install
```

Crie o arquivo `.env` a partir do exemplo e preencha com as suas credenciais:
```bash
cp .env.example .env
```

Exemplo de variáveis no `backend/.env`:
```env
PORT=4000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=sua_senha_aqui
DB_NAME=agendapro
JWT_SECRET=sua_chave_secreta_aqui
```

Execute as migrations do banco de dados e inicie o servidor:
```bash
npx knex migrate:latest
npm run dev
```

### 3. Configurar e iniciar o Frontend
Em outro terminal, a partir da raiz do projeto:
```bash
cd frontend
npm install
npm run dev
```

Acesse a aplicação em **`http://localhost:3000`**.

---

## 👨‍💻 Autor

Desenvolvido por **Abraão Nunes**  
[GitHub](https://github.com/abraaonunessilva17-ux)
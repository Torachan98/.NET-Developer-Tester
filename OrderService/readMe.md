# Project Name

For demo purpose about Create an order and Handling orders, with permissions

## 🚀 Features
- Sign up
- Sign in
- Input OTP
- Create Order
- Update Order

## 🛠 Tech Stack
- **Frontend:** React (TypeScript)
- **Backend:** .NET 8.0
- **Database:** SQL Server
- **Other:** Redis, RabbitMQ, gRPC, Ocelot
- **Architecture:** CQRS, Inbox + Outbox Pattern, Clean Architecture, MediatR, Event Driven Architecture

## 📦 Installation

- **Startup for frontend:**
```bash
git clone https://github.com/your-username/your-repo.git
cd your-repo
npm install
npm run dev
```

- **Startup for backend:**
 ```bash
- Excute file Init_DB in SQL Server
- Run OrderService
- Run ApiGetway
- Must have IdentityCore for authorizing permissions
```
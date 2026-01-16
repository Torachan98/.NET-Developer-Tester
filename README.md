# .NET-Developer-Tester

This project was implemented as a demo because I had already built the Identity Service before. I also refactored some existing issues. Additionally, it consists of **2 services**:
- **IdentityService**: managing permission, roles and services.
- **OrderService**: allowing people can order.

## 🚀 Features
- Sign up
- Sign in
- Active OTP
- Order food
- Tracking transaction
- Upload image/file on GG Drive by using GCloud (api v3)
- Sent email
- ....

## 🛠 Tech Stack
- C# (.NET 8.0)
- Reactjs (TypeScript)
- Database: SQL Server
- Thirdparty: Redis, RabbitMQ, MediatR, gRPC, Ocelot
- Structure: 
    + IdentityService: 3 Tier Layer (Service, Business, Repo)
    + OrderService: Event Driven Architecture, CQRS, Inbox + Outbox Pattern
- Libraries: Redux Toolkit, Axios, [Tailwind](https://tailwindcss.com/docs/), [Vitejs](https://vite.dev/), [FontAwesome](https://fontawesome.com/search?ic=free-collection), [API TypeScript Codegen](https://www.npmjs.com/package/openapi-typescript-codegen)
## 📦 Installation

```bash
# With IdentityService Api
 - Run 2 commands:
   + gcloud auth application-default login --scopes=https://www.googleapis.com/auth/cloud-platform, https://www.googleapis.com/auth/drive
   + gcloud auth application-default set-quota-project [PROJECT_ID]
 - Update ConnectString for database
 - Select project IdentityCore.EFs
 - Type: Update-database
 - Build Project
 - Run project

# With OrderService Api
 - Run ApiGetway Project
 - Must run project after IdentityService


 # With Front-end
 npm install
 npm run dev #For more commands please have a look in package.json
 ```
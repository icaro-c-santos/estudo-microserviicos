# Estudo de Microserviços com NestJS

Este projeto demonstra uma arquitetura de microserviços simples usando NestJS, onde um **API Gateway** recebe requisições HTTP e se comunica com um **microserviço** via TCP.

## 📋 Atividade Proposta

### Objetivo

Demonstrar dois aplicativos NestJS:

1. **Uma API Gateway (NestJS HTTP)** - Recebe requisições HTTP e atua como ponto de entrada
2. **Um Microserviço (NestJS com Transport.TCP)** - Processa requisições via comunicação TCP

### Funcionalidade Esperada

Mostrar a API Gateway recebendo um request HTTP e usando o `ClientProxy` para enviar uma mensagem TCP ao microserviço e retornar a resposta.

---

## ✅ Como o Código Está Alinhado com a Atividade

### 1. API Gateway (HTTP)

**Localização:** `gateway/`

O gateway é uma aplicação NestJS que:

- ✅ Expõe uma API HTTP REST na porta `3000`
- ✅ Possui um endpoint `GET /users/:id` que recebe requisições HTTP
- ✅ Utiliza `ClientProxy` do `@nestjs/microservices` para comunicação TCP
- ✅ Injeta o cliente TCP através do `@Inject('USERS_SERVICE')`

**Código relevante:**

```typescript
// gateway/src/app.controller.ts
@Get('users/:id')
async getUser(@Param('id') id: string) {
  const result: TUser = await firstValueFrom(
    this.usersServiceClient.send('get_user', { id }),
  );
  return result;
}
```

**Configuração do cliente TCP:**

```typescript
// gateway/src/services/services.module.ts
ClientsModule.register([
  {
    name: "USERS_SERVICE",
    transport: Transport.TCP,
    options: {
      host: process.env.USERS_SERVICE_HOST || "127.0.0.1",
      port: parseInt(process.env.USERS_SERVICE_PORT || "3005", 10),
    },
  },
]);
```

### 2. Microserviço (TCP)

**Localização:** `users-service/`

O microserviço é uma aplicação NestJS que:

- ✅ É configurado como microserviço usando `Transport.TCP` na porta `3005`
- ✅ Escuta mensagens TCP usando `@MessagePattern('get_user')`
- ✅ Processa a requisição e retorna os dados do usuário

**Código relevante:**

```typescript
// users-service/src/app.controller.ts
@MessagePattern('get_user')
async handleGetUser(@Payload() data: { id: string }): Promise<any> {
  return this.appService.getUser(data.id);
}
```

**Configuração do servidor TCP:**

```typescript
// users-service/src/main.ts
const app = await NestFactory.createMicroservice<MicroserviceOptions>(
  AppModule,
  {
    transport: Transport.TCP,
    options: {
      host: "0.0.0.0",
      port: 3005,
    },
  }
);
```

### 3. Fluxo de Comunicação

```
Cliente HTTP
    ↓
    GET /users/123
    ↓
API Gateway (porta 3000)
    ↓
ClientProxy.send('get_user', { id: '123' })
    ↓
TCP Connection (porta 3005)
    ↓
Users Service
    ↓
@MessagePattern('get_user')
    ↓
AppService.getUser('123')
    ↓
Retorna { id, name, email }
    ↓
Gateway retorna resposta HTTP
    ↓
Cliente recebe JSON
```

### 4. Checklist de Requisitos

- ✅ API Gateway implementado com NestJS HTTP
- ✅ Microserviço implementado com NestJS TCP
- ✅ Gateway recebe requisições HTTP
- ✅ Gateway usa `ClientProxy` para comunicação TCP
- ✅ Microserviço processa mensagens via `@MessagePattern`
- ✅ Resposta é retornada ao cliente HTTP

---

## 🐳 Utilizando Docker e Comunicando com os Serviços

### Pré-requisitos

- Docker instalado
- Docker Compose instalado

### Passo 1: Construir e Subir os Serviços

No diretório raiz do projeto, execute:

```bash
# Construir as imagens e subir os containers
docker-compose up --build
```

Ou para executar em background:

```bash
docker-compose up -d --build
```

### Passo 2: Verificar se os Serviços Estão Rodando

```bash
# Ver o status dos containers
docker-compose ps

# Ver os logs em tempo real
docker-compose logs -f

# Ver logs de um serviço específico
docker-compose logs -f gateway
docker-compose logs -f users-service
```

### Passo 3: Testar a Comunicação

#### Teste 1: Requisição HTTP ao Gateway

```bash
# Usando curl
curl http://localhost:3000/users/123

# Resposta esperada:
# {
#   "id": "123",
#   "name": "Icaro Santos",
#   "email": "user_email@test.com"
# }
```

#### Teste 2: Usando Postman ou Insomnia

1. Método: `GET`
2. URL: `http://localhost:3000/users/123`
3. Headers: Não são necessários
4. Body: Não é necessário

#### Teste 3: Usando navegador

Abra no navegador:

```
http://localhost:3000/users/123
```

### Passo 4: Monitorar a Comunicação

Os logs mostrarão o fluxo completo:

**Gateway:**

```
Request recebida pelo gateway - 2024-01-01T12:00:00.000Z
Request retornada pelo gateway - 2024-01-01T12:00:01.000Z
```

**Users Service:**

```
Request recebida pelo userService - 2024-01-01T12:00:00.500Z
Request retornada pelo userService - 2024-01-01T12:00:01.000Z
```

### Passo 5: Executar Localmente (sem Docker)

Se preferir executar sem Docker:

**Terminal 1 - Users Service:**

```bash
cd users-service
npm install
npm run start:dev
```

**Terminal 2 - Gateway:**

```bash
cd gateway
npm install
npm run start:dev
```

**Teste:**

```bash
curl http://localhost:3000/users/123
```

### Variáveis de Ambiente

O Docker Compose configura automaticamente:

- **Gateway:**

  - `PORT=3000` - Porta HTTP do gateway
  - `USERS_SERVICE_HOST=users-service` - Nome do serviço no Docker
  - `USERS_SERVICE_PORT=3005` - Porta TCP do users-service

- **Users Service:**
  - `NODE_ENV=production`

### Troubleshooting

**Problema:** Gateway não consegue conectar ao users-service

**Solução:**

```bash
# Verificar se ambos os containers estão na mesma rede
docker network inspect estudo-microserviicos_microservices-network

# Verificar logs de erro
docker-compose logs gateway | grep -i error
docker-compose logs users-service | grep -i error
```

**Problema:** Porta já está em uso

**Solução:**

```bash
# Verificar o que está usando a porta
netstat -ano | findstr :3000  # Windows
lsof -i :3000                 # Linux/Mac

# Ou alterar as portas no docker-compose.yml
```

**Problema:** Containers não iniciam

**Solução:**

```bash
# Reconstruir do zero
docker-compose down -v
docker-compose build --no-cache
docker-compose up
```

---

## 📁 Estrutura do Projeto

```
estudo-microserviicos/
├── gateway/                 # API Gateway (HTTP)
│   ├── src/
│   │   ├── app.controller.ts
│   │   ├── app.module.ts
│   │   ├── main.ts
│   │   └── services/
│   │       └── services.module.ts
│   ├── Dockerfile
│   └── package.json
├── users-service/           # Microserviço (TCP)
│   ├── src/
│   │   ├── app.controller.ts
│   │   ├── app.service.ts
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml       # Orquestração dos serviços
└── README.md
```

---

## 🚀 Tecnologias Utilizadas

- **NestJS** - Framework Node.js
- **@nestjs/microservices** - Comunicação entre microserviços
- **Docker** - Containerização
- **Docker Compose** - Orquestração de containers
- **TypeScript** - Linguagem de programação
- **TCP** - Protocolo de transporte para comunicação entre serviços

---

## 📝 Notas Adicionais

- O gateway e o users-service se comunicam via TCP na mesma rede Docker
- O gateway expõe a porta 3000 para requisições HTTP externas
- O users-service escuta na porta 3005 via TCP.
- A comunicação é síncrona usando `firstValueFrom` do RxJS

---

## 📚 Referências

- [NestJS Microservices](https://docs.nestjs.com/microservices/basics)
- [NestJS Client Proxy](https://docs.nestjs.com/microservices/clients)
- [Docker Compose Documentation](https://docs.docker.com/compose/)

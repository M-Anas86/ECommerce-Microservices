# E-Commerce Microservices — Local Development

This package is prepared for **local development only**. Cloud deployment configuration has intentionally been left out for now.

## Architecture

React/Vite frontend → Spring Cloud API Gateway → Users, Product, Cart and Order services → TiDB Cloud.

| Component | Port |
|---|---:|
| Frontend (Vite) | 5173 |
| API Gateway | 8000 |
| Users service | 8090 |
| Product service | 8099 |
| Cart service | 8083 |
| Order service | 8091 |

## Prerequisites

Install:
- JDK 21
- Node.js 20 or later
- Maven 3.9+ (needed for the Gateway, which does not currently include Maven Wrapper)

Verify in Command Prompt:
```bat
java -version
node -v
npm -v
mvn -v
```

## 1. TiDB Cloud databases

All four backend services connect to **TiDB Cloud** over TLS (`sslMode=VERIFY_IDENTITY`).

The four schemas on TiDB Cloud are:
- `user_db`
- `product_db`
- `cart_db` (verify exact name in TiDB Cloud Console)
- `order_db`

Each service reads `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` from environment variables (`Users` also requires `JWT_SECRET`). See [.env.example](.env.example) for dummy examples, or create a gitignored `application-local.properties` per service for local overrides. Hibernate is configured with `ddl-auto=update` and creates/updates tables automatically.

## 2. Start the backend

From the project root, double-click:
```text
start-backend-local.bat
```

It opens separate terminal windows for the four services and the API Gateway. The Gateway uses Maven installed on your computer.

Wait for each terminal to show that Spring Boot has started. On the first run, Maven may take time to download dependencies.

If you prefer to start a service manually:
```bat
cd Backend\Users
mvnw.cmd spring-boot:run
```
Repeat in `Product`, `Cart`, and `Order`. Start Gateway separately:
```bat
cd Backend\Gateway
mvn spring-boot:run
```

## 3. Start the frontend

Open a new terminal:
```bat
cd Frontend
copy .env.local.example .env.local
npm install
npm run dev
```

Open the Vite URL printed in the terminal, normally:
`http://localhost:5173`

The frontend calls the Gateway at `http://localhost:8000`. It should not call the four microservices directly.

## 4. Check the Gateway

Open:
`http://localhost:8000/actuator/health`

Expected response includes:
```json
{"status":"UP"}
```

This checks the Gateway process only. Also verify the service terminals have started and test the application workflows in the browser.

## 5. Common local issues

### TiDB Cloud connection error / Communications link failure
- Confirm the TiDB Cloud cluster is Active and your IP is allowed in the IP Access List.
- Confirm outbound traffic on port `4000` (TLS) is not blocked by your network/firewall/antivirus.
- Check the username/password and schema name in each service's `application.properties`.

### Address already in use
Another process is using one of the service ports. Stop that process or change the service port and update the Gateway route.

### Frontend cannot reach backend
- Confirm the Gateway is running on port 8000.
- Confirm the frontend `.env.local` contains `VITE_API_BASE_URL=http://localhost:8000`.
- Restart Vite after changing `.env.local`.

### Feign connection errors
Cart and Order call other services directly. Start Users and Product before Cart and Order; keep all services running.

### First startup is slow
Maven downloads dependencies on the first run. Allow it to finish; check the terminal for the actual compilation or startup error if it fails.

## Notes

- This local package does not configure Render, Vercel, Aiven, Docker or cloud secrets. Those can be added when you are ready to deploy.
- No real payment provider is configured. Do not treat a simulated payment UI as a completed payment.
- Do not commit `.env.local` or real database credentials.

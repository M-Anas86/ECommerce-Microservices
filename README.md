# E-Commerce Microservices — Local Development

This package is prepared for **local development only**. Cloud deployment configuration has intentionally been left out for now.

## Architecture

React/Vite frontend → Spring Cloud API Gateway → Users, Product, Cart and Order services → local MySQL.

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
- MySQL Server 8.x (or compatible MySQL)
- Node.js 20 or later
- Maven 3.9+ (needed for the Gateway, which does not currently include Maven Wrapper)

Verify in Command Prompt:
```bat
java -version
mysql --version
node -v
npm -v
mvn -v
```

## 1. Create local databases

Start the MySQL service. Open MySQL Workbench or the MySQL command line and execute `local-databases.sql`.

The four schemas are:
- `users_db`
- `product_db`
- `cart_db`
- `order_db`

The services use local defaults:
- host: `localhost`
- port: `3306`
- username: `root`
- password: empty

If your local MySQL username/password differs, set environment variables before starting each service:
```bat
set DB_USERNAME=root
set DB_PASSWORD=your_mysql_password
```
You can also edit the `spring.datasource.username` and `spring.datasource.password` values in each service's `application.properties`.

Hibernate is configured with `ddl-auto=update` for this development setup. It creates/updates tables automatically; the SQL script only creates the databases.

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

### MySQL connection refused
- Confirm MySQL Server is running.
- Confirm port 3306 is available.
- Check the username/password in each service's `application.properties`.
- Confirm the four databases exist.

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

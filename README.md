# DecodeLabs — Project 2: Backend API Development

A RESTful backend API built with **Node.js**, **Express**, and **PostgreSQL**.

## Requirements
- Node.js v18+
- PostgreSQL installed and running

## Setup Instructions

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd backend
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment
```bash
cp .env.example .env
```
Open `.env` and fill in your PostgreSQL password and other values.

### 4. Create the database and tables
```bash
node src/config/createDb.js
```
This creates the `apitask` database and all required tables automatically.

### 5. (Optional) Add sample data
```bash
node src/config/seed.js
```

### 6. Start the server
```bash
npm start
```
Server runs at `http://localhost:3000`

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Server health check |
| GET | `/users` | Get all users |
| GET | `/users/:id` | Get user by ID |
| POST | `/users` | Create a new user |
| GET | `/items` | Get all items |
| GET | `/items/:id` | Get item by ID |
| POST | `/items` | Create a new item |
| GET | `/sales` | Get all sales |
| POST | `/sales` | Record a new sale |
| POST | `/auth/register` | Register a new account |
| POST | `/auth/login` | Login and get JWT token |

## Example Requests

### Create a user
```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Sara Khan", "email": "sara@example.com"}'
```

### Get all items
```bash
curl http://localhost:3000/items
```

### Create an item
```bash
curl -X POST http://localhost:3000/items \
  -H "Content-Type: application/json" \
  -d '{"name": "Product Name", "price": 29.99}'
```

## Tech Stack
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** PostgreSQL
- **Auth:** JWT + bcrypt
- **Validation:** Custom middleware

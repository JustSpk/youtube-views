# Login and Sign Up with Bun + MongoDB Atlas

A small example project for students: sign up, log in, and see a protected profile page. User accounts are saved in MongoDB Atlas, with passwords stored only as hashes.

👉 **Students: follow [GUIDE.md](GUIDE.md) step by step.**

## Quick start (if you already have Atlas set up)

```bash
bun install
cp .env.example .env   # then paste your Atlas link and a JWT secret
bun run dev
```

Open http://localhost:3000.

## API

| Method | URL | Body / Header | Answer |
|---|---|---|---|
| `POST` | `/api/signup` | `{ name, email, password }` | `201` + token |
| `POST` | `/api/login` | `{ email, password }` | `200` + token |
| `GET` | `/api/me` | `Authorization: Bearer <token>` | `200` + profile |

## Tech

Bun (`Bun.serve`, `Bun.password`), TypeScript, Mongoose, Zod, jose (JWT).

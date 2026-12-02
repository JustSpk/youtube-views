# Student API: Bun + MongoDB

A small REST API that saves students in MongoDB. It shows the four basic operations, **CRUD**: Create, Read, Update and Delete.

> **New here?** Follow [SETUP.md](SETUP.md). It builds this project from an empty folder, step by step.

## How it works

```
 Postman / curl / browser
          │  HTTP request (GET, POST, PUT, DELETE)
          ▼
   src/server.ts   ← Bun.serve: matches the URL to a route
          │  calls the model
          ▼
   src/models/student.ts   ← Mongoose model: rules for a student
          │  query
          ▼
   MongoDB  (database "college", collection "students")
```

| File | What it does |
|---|---|
| `src/db.ts` | **Step 1:** connects to MongoDB |
| `src/models/student.ts` | **Step 2:** the shape of a student (name, email, branch, year) |
| `src/server.ts` | **Step 3:** the API routes |
| `.env` | settings: port and database link |

## What you need

- **Bun**: install it from [bun.sh](https://bun.sh), then check with `bun --version`
- **MongoDB**, one of these:
  - **Atlas** (free cloud database, nothing to install): create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas) and copy its connection link
  - **Local install**: [MongoDB Community Server](https://www.mongodb.com/try/download/community)
  - **Docker**: `docker run -d --name mongo -p 27017:27017 mongo:8`

## Run it

```bash
bun install
```

```bash
cp .env.example .env
```

If you use Atlas, open `.env` and paste your Atlas link into `MONGODB_URI`.

```bash
bun run dev
```

You should see:

```
✅ Connected to MongoDB
🚀 Server running at http://localhost:3000/
```

`bun run dev` restarts the server whenever you save a file.

## The API

| Method | URL | What it does | Success code |
|---|---|---|---|
| GET | `/api/students` | list all students | 200 |
| GET | `/api/students/:id` | get one student | 200 |
| POST | `/api/students` | add a student | 201 |
| PUT | `/api/students/:id` | change a student | 200 |
| DELETE | `/api/students/:id` | remove a student | 200 |

### Try it with curl (or the same requests in Postman)

Add a student:

```bash
curl -X POST http://localhost:3000/api/students -H "Content-Type: application/json" -d '{"name":"Asha","email":"asha@vviet.ac.in","branch":"CSE","year":3}'
```

The reply has an `_id` field, such as `"_id": "674d9f1c2a..."`. MongoDB made it. Copy it for the next requests.

List all students:

```bash
curl http://localhost:3000/api/students
```

Get one student (replace `<id>`):

```bash
curl http://localhost:3000/api/students/<id>
```

Change the year:

```bash
curl -X PUT http://localhost:3000/api/students/<id> -H "Content-Type: application/json" -d '{"year":4}'
```

Delete the student:

```bash
curl -X DELETE http://localhost:3000/api/students/<id>
```

### When something is wrong

| You send | You get |
|---|---|
| a student without `name` | `400` "name is required" |
| `year: 7` or `branch: "XYZ"` | `400` with the reason |
| an email that is already saved | `409` "Email already exists" |
| an `_id` that doesn't exist | `404` "Student not found" |
| an `_id` in the wrong format, such as `abc` | `400` "Invalid id" |
| a URL with no route | `404` "Route not found" |

## Key ideas

- **API**: a set of URLs that other programs call to get or change data.
- **HTTP methods**: GET reads, POST creates, PUT updates, DELETE removes.
- **Status codes**: `2xx` it worked, `4xx` the client made a mistake, `5xx` the server failed.
- **JSON**: the text format the client and server use to send data.
- **MongoDB** saves *documents* (JSON-like objects) in *collections*. A collection is like a table, and a document is like a row.
- **Mongoose** checks each document against the schema rules before it saves it.
- **`async` / `await`**: database calls take time, so we wait for the result without freezing the server.

## Practice tasks

1. Add a `phone` field to the schema and save a student with it.
2. Add a route `GET /api/students/branch/:branch` that returns students of one branch. Hint: `Student.find({ branch: req.params.branch })`.
3. Make `GET /api/students` return only 3rd-year students when the URL is `/api/students?year=3`. Hint: `new URL(req.url).searchParams.get("year")`.
4. Open MongoDB Compass (or Atlas → Browse Collections) and find the students you added.

## Check the types

```bash
bun run typecheck
```

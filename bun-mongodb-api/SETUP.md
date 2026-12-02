# Setup Guide: Build a Student API with Bun and MongoDB

Follow these steps in order. When you finish, you'll have a working API that saves students in a MongoDB database. It takes about 30 to 45 minutes.

You will:

1. Install the tools
2. Start MongoDB
3. Create the Bun project
4. Write the code (3 files)
5. Run the API
6. Test the API
7. See the data inside MongoDB

> **How to read this guide:** grey boxes are commands to type in the terminal or code to put in a file. Type each command, press **Enter**, and wait for it to finish before you type the next one.

---

## Step 1: Install the tools

You need four things.

| Tool | Why you need it | Where to get it |
|---|---|---|
| **VS Code** | to write code | [code.visualstudio.com](https://code.visualstudio.com) |
| **Bun** | runs our TypeScript code and installs packages | [bun.sh](https://bun.sh) |
| **Docker Desktop** | runs MongoDB without installing it | [docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop) |
| **Postman** | sends requests to our API (optional, but easier than curl) | [postman.com/downloads](https://www.postman.com/downloads) |

### 1.1 Install Bun

**macOS or Linux** (in Terminal):

```bash
curl -fsSL https://bun.sh/install | bash
```

**Windows** (in PowerShell):

```powershell
powershell -c "irm bun.sh/install.ps1 | iex"
```

Close the terminal, open a new one, and check:

```bash
bun --version
```

✅ You should see a version number, such as `1.4.5`.

### 1.2 Install Docker Desktop

Download it, install it, and **open it**. Wait until it says **Engine running**. On Windows, accept the request to install WSL if Docker asks for it.

Check in a terminal:

```bash
docker --version
```

✅ You should see something like `Docker version 29.x`.

> **No Docker?** Skip to [Option B: MongoDB Atlas](#option-b-mongodb-atlas-cloud) in Step 2.

---

## Step 2: Start MongoDB

MongoDB is our database. Pick **one** option.

### Option A: MongoDB in Docker (recommended)

```bash
docker run -d --name mongo -p 27017:27017 mongo:8
```

What this means:

| Part | Meaning |
|---|---|
| `docker run` | start a new container |
| `-d` | run it in the background |
| `--name mongo` | call the container `mongo` |
| `-p 27017:27017` | open port 27017 (MongoDB's port) on your laptop |
| `mongo:8` | use the official MongoDB version 8 image |

The first time, Docker downloads the image. This can take a minute or two. Check that it is running:

```bash
docker ps
```

✅ You should see a row with `mongo:8` and `Up`.

Your database link is:

```
mongodb://127.0.0.1:27017/college
```

`college` is the database name. MongoDB creates it when we save the first student.

> **Next day?** The container stops when you shut down your laptop. Open Docker Desktop and run `docker start mongo`. Your data is still there.

### Option B: MongoDB Atlas (cloud)

Use this if Docker doesn't work on your laptop.

1. Sign up at [mongodb.com/atlas](https://www.mongodb.com/atlas) and create a **free (M0)** cluster.
2. **Database Access:** add a database user with a username and password. Don't use your real email password.
3. **Network Access:** add your IP address, or `0.0.0.0/0` for class.
4. Click **Connect → Drivers** and copy the link. It looks like this:
   ```
   mongodb+srv://<user>:<password>@cluster0.abcde.mongodb.net/
   ```
5. Put your username and password in it, and add `college` at the end:
   ```
   mongodb+srv://student1:mypass123@cluster0.abcde.mongodb.net/college
   ```

Keep this link for Step 3.5.

---

## Step 3: Create the Bun project

### 3.1 Make a folder and open it

```bash
mkdir bun-mongodb-api
```

```bash
cd bun-mongodb-api
```

### 3.2 Start a Bun project

```bash
bun init -y
```

This creates `package.json`, `tsconfig.json`, `.gitignore` and a sample `index.ts`. We don't need `index.ts`, so delete it.

### 3.3 Install Mongoose

Mongoose is the library we use to talk to MongoDB.

```bash
bun add mongoose
```

### 3.4 Add the run scripts

Open the folder in VS Code:

```bash
code .
```

Open `package.json` and change the `"scripts"` part to this:

```json
"scripts": {
  "dev": "bun --watch src/server.ts",
  "start": "bun src/server.ts",
  "typecheck": "bun check"
},
```

| Script | What it does |
|---|---|
| `bun run dev` | runs the server and restarts it every time you save a file |
| `bun run start` | runs the server once |
| `bun run typecheck` | checks the TypeScript code for type mistakes |

> ⚠️ **Don't run `bun run dev` yet.** `src/server.ts` doesn't exist until Step 4, so you would get `Module not found "src/server.ts"`.

### 3.5 Create the `.env` file

Create a file named `.env` in the project folder (not inside `src`):

```
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/college
```

If you use **Atlas**, put your Atlas link from Step 2 after `MONGODB_URI=` instead.

> Bun reads `.env` by itself. You don't need the `dotenv` package.
>
> `.env` can hold passwords, so never push it to GitHub. `bun init` already added it to `.gitignore`.

### 3.6 Create the folders

Create a folder `src`, and inside it a folder `models`. You can do both with one command:

```bash
mkdir -p src/models
```

When you finish Step 4, your project will look like this:

```
bun-mongodb-api/
├── .env
├── package.json
├── tsconfig.json
└── src/
    ├── db.ts
    ├── server.ts
    └── models/
        └── student.ts
```

---

## Step 4: Write the code

### 4.1 `src/db.ts`: connect to MongoDB

```ts
// STEP 1: Connect to MongoDB
// Mongoose is a library that makes talking to MongoDB easier.
import mongoose from "mongoose";

export async function connectDB(): Promise<void> {
  // Bun loads .env for us, so the value is already in Bun.env
  const uri = Bun.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/college";

  try {
    await mongoose.connect(uri);
    console.log("✅ Connected to MongoDB");
  } catch (error) {
    console.error("❌ Could not connect to MongoDB. Is it running?");
    console.error(error);
    process.exit(1); // stop the app: an API without a database is useless
  }
}
```

**What's happening:**

- `mongoose.connect(uri)` opens a connection to the database.
- `await` waits until it is connected, because connecting takes time.
- If it fails, we print a clear message and stop the app with `process.exit(1)`.

### 4.2 `src/models/student.ts`: what a student looks like

```ts
// STEP 2: Describe what a "Student" looks like (a Model)
// A schema is a set of rules for each document in the collection.
import { Schema, model, type InferSchemaType } from "mongoose";

const studentSchema = new Schema(
  {
    name: { type: String, required: [true, "name is required"], trim: true },
    email: { type: String, required: [true, "email is required"], unique: true, lowercase: true },
    branch: { type: String, enum: ["CSE", "ISE", "ECE", "MECH", "CIVIL"], default: "CSE" },
    year: { type: Number, min: 1, max: 4, default: 1 },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

// TypeScript type created from the schema, so we never write the fields twice
export type StudentType = InferSchemaType<typeof studentSchema>;

// "Student" model -> MongoDB collection named "students"
export const Student = model("Student", studentSchema);
```

**What's happening:**

- A **schema** is the set of rules for a student:

  | Field | Rule |
  |---|---|
  | `name` | must be there; spaces at the start and end are removed |
  | `email` | must be there, must be unique, saved in lowercase |
  | `branch` | only CSE, ISE, ECE, MECH or CIVIL; CSE if you don't send it |
  | `year` | a number from 1 to 4; 1 if you don't send it |

- `timestamps: true` adds `createdAt` and `updatedAt` to every student.
- `model("Student", ...)` makes a **model**. We use it to find, add, change and delete students. MongoDB saves them in a collection called `students`.
- `StudentType` is a TypeScript type made from the schema, so we don't write the fields twice.

### 4.3 `src/server.ts`: the API

```ts
// STEP 3: The API (routes)
// Bun.serve is Bun's built-in web server. No Express needed!
import mongoose from "mongoose";
import { connectDB } from "./db.ts";
import { Student, type StudentType } from "./models/student.ts";

await connectDB();

// Turn database errors into simple messages for the client
function handleError(error: unknown): Response {
  if (error instanceof SyntaxError) {
    return Response.json({ error: "Body must be valid JSON" }, { status: 400 }); // broken JSON
  }
  if (error instanceof mongoose.Error.ValidationError) {
    return Response.json({ error: error.message }, { status: 400 }); // bad input
  }
  if (error instanceof mongoose.Error.CastError) {
    return Response.json({ error: "Invalid id" }, { status: 400 }); // id is not a valid ObjectId
  }
  if (error instanceof Error && "code" in error && error.code === 11000) {
    return Response.json({ error: "Email already exists" }, { status: 409 }); // unique rule broken
  }
  console.error(error);
  return Response.json({ error: "Something went wrong" }, { status: 500 });
}

const server = Bun.serve({
  port: Number(Bun.env.PORT ?? 3000),

  routes: {
    // Home page: check that the server is alive
    "/": () => Response.json({ message: "Welcome to the Student API 🎓" }),

    "/api/students": {
      // READ all  ->  GET /api/students
      GET: async () => {
        const students = await Student.find().sort({ createdAt: -1 });
        return Response.json(students);
      },

      // CREATE    ->  POST /api/students   (send JSON in the body)
      POST: async (req) => {
        try {
          const body = (await req.json()) as Partial<StudentType>;
          const student = await Student.create(body);
          return Response.json(student, { status: 201 }); // 201 = Created
        } catch (error) {
          return handleError(error);
        }
      },
    },

    "/api/students/:id": {
      // READ one  ->  GET /api/students/<id>
      GET: async (req) => {
        try {
          const student = await Student.findById(req.params.id);
          if (!student) return Response.json({ error: "Student not found" }, { status: 404 });
          return Response.json(student);
        } catch (error) {
          return handleError(error);
        }
      },

      // UPDATE    ->  PUT /api/students/<id>   (send only the fields to change)
      PUT: async (req) => {
        try {
          const body = (await req.json()) as Partial<StudentType>;
          const student = await Student.findByIdAndUpdate(req.params.id, body, {
            returnDocument: "after", // return the updated document, not the old one
            runValidators: true, // apply the schema rules on update too
          });
          if (!student) return Response.json({ error: "Student not found" }, { status: 404 });
          return Response.json(student);
        } catch (error) {
          return handleError(error);
        }
      },

      // DELETE    ->  DELETE /api/students/<id>
      DELETE: async (req) => {
        try {
          const student = await Student.findByIdAndDelete(req.params.id);
          if (!student) return Response.json({ error: "Student not found" }, { status: 404 });
          return Response.json({ message: "Student deleted" });
        } catch (error) {
          return handleError(error);
        }
      },
    },
  },

  // Any other URL
  fetch: () => Response.json({ error: "Route not found" }, { status: 404 }),
});

console.log(`🚀 Server running at ${server.url}`);
```

**What's happening:**

- `Bun.serve` starts a web server. It is built into Bun.
- `routes` maps each URL and HTTP method to a function:

  | Method + URL | Mongoose call | Meaning |
  |---|---|---|
  | `GET /api/students` | `Student.find()` | get all students |
  | `POST /api/students` | `Student.create(body)` | add a student |
  | `GET /api/students/:id` | `Student.findById(id)` | get one student |
  | `PUT /api/students/:id` | `Student.findByIdAndUpdate(id, body)` | change a student |
  | `DELETE /api/students/:id` | `Student.findByIdAndDelete(id)` | delete a student |

- `:id` is a **URL parameter**. In `/api/students/abc123`, `req.params.id` is `"abc123"`.
- `req.json()` reads the JSON the client sent.
- `Response.json(data, { status })` sends JSON back with a status code.
- `try / catch` catches errors, and `handleError` turns them into simple messages.
- `fetch` at the bottom runs for any URL that doesn't match a route.

### 4.4 Check for mistakes

```bash
bun run typecheck
```

✅ You should see `No type errors`. If you see errors, compare your code with the code above, line by line.

---

## Step 5: Run the API

Make sure MongoDB is running (Step 2), then:

```bash
bun run dev
```

✅ You should see:

```
✅ Connected to MongoDB
🚀 Server running at http://localhost:3000/
```

Open [http://localhost:3000](http://localhost:3000) in your browser. You should see:

```json
{ "message": "Welcome to the Student API 🎓" }
```

Keep this terminal open: the server runs here. Open a **second terminal** for the next step. To stop the server, press **Ctrl + C**.

---

## Step 6: Test the API

Use **Postman** (easier, and the best choice on Windows) or **curl**.

### Using Postman

For each request, choose the method, type the URL, and click **Send**. For POST and PUT, open **Body → raw → JSON** and paste the JSON.

| # | Method | URL | Body | Expected status |
|---|---|---|---|---|
| 1 | POST | `http://localhost:3000/api/students` | `{ "name": "Asha", "email": "asha@vviet.ac.in", "branch": "CSE", "year": 3 }` | 201 Created |
| 2 | GET | `http://localhost:3000/api/students` | | 200 OK |
| 3 | GET | `http://localhost:3000/api/students/<id>` | | 200 OK |
| 4 | PUT | `http://localhost:3000/api/students/<id>` | `{ "year": 4 }` | 200 OK |
| 5 | DELETE | `http://localhost:3000/api/students/<id>` | | 200 OK |

After request 1, copy the `_id` from the reply (such as `6b0f84db4fa693af1150269b`) and use it in place of `<id>`. MongoDB makes this id for every document.

### Using curl (macOS, Linux or Git Bash)

Add a student:

```bash
curl -X POST http://localhost:3000/api/students -H "Content-Type: application/json" -d '{"name":"Asha","email":"asha@vviet.ac.in","branch":"CSE","year":3}'
```

List all students:

```bash
curl http://localhost:3000/api/students
```

Get one student (put your id in place of `<id>`):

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

> **Windows PowerShell:** `curl` there is a different command and the quotes break. Use Postman, or use Git Bash.

### Try breaking it

A good API gives clear errors. Try these and check the reply:

| Try this | Expected reply |
|---|---|
| POST without `name` | `400` "name is required" |
| POST with `"year": 7` | `400` "more than maximum allowed value (4)" |
| POST with `"branch": "XYZ"` | `400` "not a valid enum value" |
| POST the same email twice | `409` "Email already exists" |
| GET `/api/students/abc` | `400` "Invalid id" |
| GET with a correct id after you delete it | `404` "Student not found" |
| GET `/hello` | `404` "Route not found" |

---

## Step 7: See the data inside MongoDB

Your API saved real data. Let's look at it.

### With Docker (mongosh)

Open the MongoDB shell inside the container:

```bash
docker exec -it mongo mongosh college
```

Then type these one at a time:

```js
show collections
```

```js
db.students.find()
```

```js
db.students.countDocuments()
```

Type `exit` to leave.

### With MongoDB Compass (a visual tool)

1. Download it from [mongodb.com/products/compass](https://www.mongodb.com/products/compass).
2. Connect with `mongodb://127.0.0.1:27017` (or your Atlas link).
3. Open **college → students**.

### With Atlas

Open your cluster and click **Browse Collections → college → students**.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `bun: command not found` | Close the terminal and open a new one. If it still fails, install Bun again. |
| `docker: command not found` or `Cannot connect to the Docker daemon` | Open Docker Desktop and wait for **Engine running**. |
| `❌ Could not connect to MongoDB` | Run `docker ps` and check that `mongo` is `Up`. If not, run `docker start mongo`. With Atlas, check the password and Network Access. |
| `Conflict. The container name "/mongo" is already in use` | The container already exists. Run `docker start mongo` instead of `docker run`. |
| `port 27017 is already allocated` | Another MongoDB is running. Stop it, or use it instead. |
| `EADDRINUSE` or port 3000 in use | Another server is running. Press Ctrl + C in its terminal, or set `PORT=3001` in `.env`. |
| `Module not found "src/server.ts"` | The file isn't there yet, or it has a different name or place. Finish Step 4, and check that it is `src/server.ts` (not `server.ts` in the main folder, or `src/Server.ts`). Run the command from the project folder. |
| `Cannot find module 'mongoose'` | Run `bun add mongoose` inside the project folder. |
| `Body must be valid JSON` | Check the JSON: every key needs double quotes, and there's no comma after the last field. In Postman, choose **raw → JSON**. |
| Changes to `.env` don't work | Stop the server with Ctrl + C and start it again. |

---

## Useful commands

| Command | What it does |
|---|---|
| `bun run dev` | start the API (restarts when you save) |
| `bun run typecheck` | check the code for type mistakes |
| `docker start mongo` | start MongoDB again (e.g. the next day) |
| `docker stop mongo` | stop MongoDB (your data stays) |
| `docker ps` | list running containers |
| `docker exec -it mongo mongosh college` | open the MongoDB shell |
| `docker rm -f mongo` | ⚠️ delete the container **and all its data** |

---

## Practice tasks

1. Add a `phone` field to the schema and save a student with it.
2. Add a route `GET /api/students/branch/:branch` that returns the students of one branch.
   Hint: `Student.find({ branch: req.params.branch })`
3. Make `GET /api/students?year=3` return only 3rd-year students.
   Hint: `new URL(req.url).searchParams.get("year")`
4. Add a second model, `Course`, with `title` and `credits`, and CRUD routes for it.

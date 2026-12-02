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

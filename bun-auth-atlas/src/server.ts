// FILE 5: The server and its routes
// Bun.serve is Bun's built-in web server. No Express needed!
import { z } from "zod";
import { connectDB } from "./db.ts";
import { User } from "./models/user.ts";
import { signupSchema, loginSchema } from "./validation.ts";
import { hashPassword, checkPassword, createToken, currentUserId } from "./auth.ts";
import homePage from "../public/index.html"; // Bun serves this page for us

await connectDB();

// Send a JSON error with a status code
function fail(message: string, status: number): Response {
  return Response.json({ error: message }, { status });
}

// Turn any error into a simple message for the client
function handleError(error: unknown): Response {
  if (error instanceof SyntaxError) return fail("Body must be valid JSON", 400);
  if (error instanceof z.ZodError) return fail(error.issues[0]?.message ?? "Invalid data", 400);
  console.error(error);
  return fail("Something went wrong", 500);
}

const server = Bun.serve({
  port: Number(Bun.env.PORT ?? 3000),

  routes: {
    // The web page with the Sign up and Log in forms
    "/": homePage,

    // SIGN UP  ->  POST /api/signup   body: { name, email, password }
    "/api/signup": {
      POST: async (req) => {
        try {
          const data = signupSchema.parse(await req.json()); // 1. check the data

          const exists = await User.exists({ email: data.email }); // 2. email already used?
          if (exists) return fail("This email is already registered", 409);

          const user = await User.create({
            name: data.name,
            email: data.email,
            passwordHash: await hashPassword(data.password), // 3. save the HASH, not the password
          });

          const token = await createToken(user.id); // 4. log them in straight away
          return Response.json(
            { message: "Account created", token, user: { id: user.id, name: user.name, email: user.email } },
            { status: 201 } // 201 = Created
          );
        } catch (error) {
          return handleError(error);
        }
      },
    },

    // LOG IN  ->  POST /api/login   body: { email, password }
    "/api/login": {
      POST: async (req) => {
        try {
          const data = loginSchema.parse(await req.json()); // 1. check the data

          // 2. find the user. "+passwordHash" asks for the hidden field.
          const user = await User.findOne({ email: data.email }).select("+passwordHash");

          // 3. compare the password with the saved hash
          const ok = user ? await checkPassword(data.password, user.passwordHash) : false;

          // Same message for "no such email" and "wrong password",
          // so attackers can't find out which emails are registered.
          if (!user || !ok) return fail("Wrong email or password", 401);

          const token = await createToken(user.id); // 4. give them a token
          return Response.json({
            message: "Logged in",
            token,
            user: { id: user.id, name: user.name, email: user.email },
          });
        } catch (error) {
          return handleError(error);
        }
      },
    },

    // MY PROFILE  ->  GET /api/me   header: Authorization: Bearer <token>
    // A "protected" route: it only works when you send a valid token.
    "/api/me": {
      GET: async (req) => {
        try {
          const userId = await currentUserId(req);
          if (!userId) return fail("Please log in first", 401);

          const user = await User.findById(userId); // passwordHash is hidden by select: false
          if (!user) return fail("User not found", 404);

          return Response.json({ id: user.id, name: user.name, email: user.email, joined: user.createdAt });
        } catch (error) {
          return handleError(error);
        }
      },
    },
  },

  // Any other URL
  fetch: () => fail("Route not found", 404),
});

console.log(`🚀 Server running at ${server.url}`);

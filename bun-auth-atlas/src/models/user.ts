// FILE 2: Describe what a "User" looks like (a Model)
// A schema is a set of rules for each document in the "users" collection.
import { Schema, model, type InferSchemaType } from "mongoose";

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },

    // We NEVER store the real password, only a scrambled "hash" of it.
    // select: false = don't return this field unless we ask for it.
    passwordHash: { type: String, required: true, select: false },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

// TypeScript type created from the schema, so we never write the fields twice
export type UserType = InferSchemaType<typeof userSchema>;

// "User" model -> MongoDB collection named "users"
export const User = model("User", userSchema);

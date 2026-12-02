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

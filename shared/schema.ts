import { sql } from "drizzle-orm";
import {
  pgTable,
  text,
  varchar,
  integer,
  jsonb,
  boolean,
  real,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Core tables for the grade calculator

export const courses = pgTable("courses", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  gradeScale: jsonb("grade_scale")
    .notNull()
    .$type<Array<{ grade: string; min: number }>>(),
  allowLetterGrades: boolean("allow_letter_grades").default(true),
});

export const categories = pgTable("categories", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  courseId: varchar("course_id")
    .notNull()
    .references(() => courses.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  weight: integer("weight").notNull(),
  dropCount: integer("drop_count").default(0),
  useManualExclusion: boolean("use_manual_exclusion").default(false),
  orderIndex: integer("order_index").notNull(), // For maintaining category order
});

export const grades = pgTable("grades", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  categoryId: varchar("category_id")
    .notNull()
    .references(() => categories.id, { onDelete: "cascade" }),
  value: real("value"), // Nullable to support empty grades, real for decimals
  max: real("max").notNull(),
  displayValue: text("display_value"), // Store original input (e.g., "A", "9.5")
  excluded: boolean("excluded").default(false),
  orderIndex: integer("order_index").notNull(), // For maintaining grade order
});

// Insert schemas (for validation)
// drizzle-zod types a jsonb column as unknown, so the grade scale shape is spelled out here.
export const gradeScaleSchema = z.array(
  z.object({ grade: z.string(), min: z.number() }),
);
export const insertCourseSchema = createInsertSchema(courses, {
  gradeScale: gradeScaleSchema,
}).omit({ id: true });
export const insertCategorySchema = createInsertSchema(categories).omit({
  id: true,
});
export const insertGradeSchema = createInsertSchema(grades).omit({ id: true });

// Types
export type Course = typeof courses.$inferSelect;
export type InsertCourse = z.infer<typeof insertCourseSchema>;

export type Category = typeof categories.$inferSelect;
export type InsertCategory = z.infer<typeof insertCategorySchema>;

export type Grade = typeof grades.$inferSelect;
export type InsertGrade = z.infer<typeof insertGradeSchema>;

// Full course data type (with nested categories and grades)
export type FullCourseData = Course & {
  categories: Array<
    Category & {
      grades: Grade[];
    }
  >;
};

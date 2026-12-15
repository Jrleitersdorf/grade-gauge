import { db } from "./db";
import { eq, asc } from "drizzle-orm";
import {
  courses,
  categories,
  grades,
  type Course,
  type Category,
  type Grade,
  type InsertCourse,
  type InsertCategory,
  type InsertGrade,
  type FullCourseData,
} from "@shared/schema";

export interface IStorage {
  // Course operations
  getAllCourses(): Promise<Course[]>;
  getCourse(id: string): Promise<Course | undefined>;
  getFullCourse(id: string): Promise<FullCourseData | undefined>;
  createCourse(course: InsertCourse): Promise<Course>;
  updateCourse(
    id: string,
    course: Partial<InsertCourse>,
  ): Promise<Course | undefined>;
  deleteCourse(id: string): Promise<boolean>;

  // Category operations
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(
    id: string,
    category: Partial<InsertCategory>,
  ): Promise<Category | undefined>;
  deleteCategory(id: string): Promise<boolean>;

  // Grade operations
  createGrade(grade: InsertGrade): Promise<Grade>;
  updateGrade(
    id: string,
    grade: Partial<InsertGrade>,
  ): Promise<Grade | undefined>;
  deleteGrade(id: string): Promise<boolean>;
}

export class PostgresStorage implements IStorage {
  // Course operations
  async getAllCourses(): Promise<Course[]> {
    return await db.select().from(courses);
  }

  async getCourse(id: string): Promise<Course | undefined> {
    const result = await db.select().from(courses).where(eq(courses.id, id));
    return result[0];
  }

  async getFullCourse(id: string): Promise<FullCourseData | undefined> {
    const course = await this.getCourse(id);
    if (!course) return undefined;

    const courseCategories = await db
      .select()
      .from(categories)
      .where(eq(categories.courseId, id))
      .orderBy(asc(categories.orderIndex));

    const categoriesWithGrades = await Promise.all(
      courseCategories.map(async (category: Category) => {
        const categoryGrades = await db
          .select()
          .from(grades)
          .where(eq(grades.categoryId, category.id))
          .orderBy(asc(grades.orderIndex));

        return {
          ...category,
          grades: categoryGrades,
        };
      }),
    );

    return {
      ...course,
      categories: categoriesWithGrades,
    };
  }

  async createCourse(courseData: InsertCourse): Promise<Course> {
    const result = await db.insert(courses).values(courseData).returning();
    return result[0];
  }

  async updateCourse(
    id: string,
    courseData: Partial<InsertCourse>,
  ): Promise<Course | undefined> {
    const result = await db
      .update(courses)
      .set(courseData)
      .where(eq(courses.id, id))
      .returning();
    return result[0];
  }

  async deleteCourse(id: string): Promise<boolean> {
    const result = await db
      .delete(courses)
      .where(eq(courses.id, id))
      .returning();
    return result.length > 0;
  }

  // Category operations
  async createCategory(categoryData: InsertCategory): Promise<Category> {
    const result = await db.insert(categories).values(categoryData).returning();
    return result[0];
  }

  async updateCategory(
    id: string,
    categoryData: Partial<InsertCategory>,
  ): Promise<Category | undefined> {
    const result = await db
      .update(categories)
      .set(categoryData)
      .where(eq(categories.id, id))
      .returning();
    return result[0];
  }

  async deleteCategory(id: string): Promise<boolean> {
    const result = await db
      .delete(categories)
      .where(eq(categories.id, id))
      .returning();
    return result.length > 0;
  }

  // Grade operations
  async createGrade(gradeData: InsertGrade): Promise<Grade> {
    const result = await db.insert(grades).values(gradeData).returning();
    return result[0];
  }

  async updateGrade(
    id: string,
    gradeData: Partial<InsertGrade>,
  ): Promise<Grade | undefined> {
    const result = await db
      .update(grades)
      .set(gradeData)
      .where(eq(grades.id, id))
      .returning();
    return result[0];
  }

  async deleteGrade(id: string): Promise<boolean> {
    const result = await db.delete(grades).where(eq(grades.id, id)).returning();
    return result.length > 0;
  }
}

export const storage = new PostgresStorage();

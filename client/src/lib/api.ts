import type { Course, InsertCourse, Category, InsertCategory, Grade, InsertGrade, FullCourseData } from "@shared/schema";

const API_BASE = "/api";

// Course API
export async function getAllCourses(): Promise<Course[]> {
  const response = await fetch(`${API_BASE}/courses`);
  if (!response.ok) throw new Error("Failed to fetch courses");
  return response.json();
}

export async function getCourse(id: string): Promise<FullCourseData> {
  const response = await fetch(`${API_BASE}/courses/${id}`);
  if (!response.ok) throw new Error("Failed to fetch course");
  return response.json();
}

export async function createCourse(data: InsertCourse): Promise<Course> {
  const response = await fetch(`${API_BASE}/courses`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error("Failed to create course");
  return response.json();
}

export async function updateCourse(id: string, data: Partial<InsertCourse>): Promise<Course> {
  const response = await fetch(`${API_BASE}/courses/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error("Failed to update course");
  return response.json();
}

export async function deleteCourse(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/courses/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error("Failed to delete course");
}

// Category API
export async function createCategory(data: InsertCategory): Promise<Category> {
  const response = await fetch(`${API_BASE}/categories`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error("Failed to create category");
  return response.json();
}

export async function updateCategory(id: string, data: Partial<InsertCategory>): Promise<Category> {
  const response = await fetch(`${API_BASE}/categories/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error("Failed to update category");
  return response.json();
}

export async function deleteCategory(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/categories/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error("Failed to delete category");
}

// Grade API
export async function createGrade(data: InsertGrade): Promise<Grade> {
  const response = await fetch(`${API_BASE}/grades`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error("Failed to create grade");
  return response.json();
}

export async function updateGrade(id: string, data: Partial<InsertGrade>): Promise<Grade> {
  const response = await fetch(`${API_BASE}/grades/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error("Failed to update grade");
  return response.json();
}

export async function deleteGrade(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/grades/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error("Failed to delete grade");
}

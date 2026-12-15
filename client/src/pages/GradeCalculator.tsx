import React, { useState, useEffect, useRef, useCallback } from "react";
import { Plus, Loader2 } from "lucide-react";
import { CourseCard } from "@/components/calculator/CourseCard";
import {
  CourseData,
  GradeCategoryData,
  GradeItem,
  DEFAULT_GRADE_SCALE,
} from "@/components/calculator/types";
import { calculateNormalizedGrade } from "@/lib/grade-math";
import type { Course, FullCourseData } from "@shared/schema";

const API_BASE = "/api";

export default function GradeCalculator() {
  const [courses, setCourses] = useState<CourseData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pendingSaveRef = useRef<Map<string, CourseData>>(new Map());

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`${API_BASE}/courses`);
      if (!res.ok) throw new Error("Failed to load courses");
      const courseList: Course[] = await res.json();

      const fullCourses = await Promise.all(
        courseList.map(async (c: Course) => {
          const detailRes = await fetch(`${API_BASE}/courses/${c.id}`);
          if (!detailRes.ok) return null;
          const detail: FullCourseData = await detailRes.json();
          return transformCourseData(detail);
        }),
      );

      setCourses(fullCourses.filter((c): c is CourseData => c !== null));
      setError(null);
    } catch (err) {
      console.error("Load error:", err);
      setError("Failed to load courses");
    } finally {
      setIsLoading(false);
    }
  };

  const transformCourseData = (detail: FullCourseData): CourseData => ({
    id: detail.id,
    name: detail.name,
    gradeScale: detail.gradeScale || DEFAULT_GRADE_SCALE,
    allowLetterGrades: detail.allowLetterGrades !== false,
    categories: (detail.categories || [])
      .sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0))
      .map((cat) => ({
        id: cat.id,
        name: cat.name,
        weight: cat.weight,
        dropCount: cat.dropCount || 0,
        useManualExclusion: cat.useManualExclusion || false,
        grades: (cat.grades || [])
          .sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0))
          .map((g) => ({
            id: g.id,
            value: g.value,
            max: g.max,
            displayValue: g.displayValue || undefined,
            excluded: g.excluded || false,
          })),
      })),
  });

  // Debounced save for value changes only
  const debouncedSave = useCallback((courseId: string, course: CourseData) => {
    pendingSaveRef.current.set(courseId, course);

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(async () => {
      const toSave = new Map(pendingSaveRef.current);
      pendingSaveRef.current.clear();

      if (toSave.size === 0) return;

      setIsSaving(true);
      try {
        for (const courseData of Array.from(toSave.values())) {
          await saveExistingCourseValues(courseData);
        }
        setError(null);
      } catch (err) {
        console.error("Save error:", err);
        setError("Failed to save - your changes may not be saved");
      } finally {
        setIsSaving(false);
      }
    }, 600);
  }, []);

  // Save only values of existing items (no creates)
  const saveExistingCourseValues = async (course: CourseData) => {
    await fetch(`${API_BASE}/courses/${course.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: course.name,
        gradeScale: course.gradeScale,
        allowLetterGrades: course.allowLetterGrades !== false,
      }),
    });

    for (let i = 0; i < course.categories.length; i++) {
      const cat = course.categories[i];
      await fetch(`${API_BASE}/categories/${cat.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cat.name,
          weight: cat.weight,
          dropCount: cat.dropCount || 0,
          useManualExclusion: cat.useManualExclusion || false,
          orderIndex: i,
        }),
      });

      for (let j = 0; j < cat.grades.length; j++) {
        const grade = cat.grades[j];
        await fetch(`${API_BASE}/grades/${grade.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            value: grade.value, // Keep null as null for empty grades
            max: grade.max,
            displayValue: grade.displayValue || null,
            excluded: grade.excluded || false,
            orderIndex: j,
          }),
        });
      }
    }
  };

  // Immediate add course
  const addCourse = async () => {
    try {
      const res = await fetch(`${API_BASE}/courses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "New Course",
          gradeScale: DEFAULT_GRADE_SCALE,
        }),
      });

      if (!res.ok) throw new Error("Failed to create course");
      const newCourse = await res.json();

      const catRes = await fetch(`${API_BASE}/categories`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: newCourse.id,
          name: "Assignments",
          weight: 100,
          dropCount: 0,
          orderIndex: 0,
        }),
      });

      if (!catRes.ok) throw new Error("Failed to create category");
      const newCategory = await catRes.json();

      const courseData: CourseData = {
        id: newCourse.id,
        name: newCourse.name,
        gradeScale: newCourse.gradeScale || DEFAULT_GRADE_SCALE,
        categories: [
          {
            id: newCategory.id,
            name: newCategory.name,
            weight: newCategory.weight,
            dropCount: 0,
            useManualExclusion: false,
            grades: [],
          },
        ],
      };

      setCourses((prev) => [...prev, courseData]);
    } catch (err) {
      console.error("Add course error:", err);
      setError("Failed to create course");
    }
  };

  // Immediate add category
  const addCategory = async (
    courseId: string,
  ): Promise<GradeCategoryData | null> => {
    try {
      const course = courses.find((c) => c.id === courseId);
      const orderIndex = course ? course.categories.length : 0;

      const res = await fetch(`${API_BASE}/categories`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          name: "New Category",
          weight: 0,
          dropCount: 0,
          orderIndex,
        }),
      });

      if (!res.ok) throw new Error("Failed to create category");
      const newCat = await res.json();

      const newCategory: GradeCategoryData = {
        id: newCat.id,
        name: newCat.name,
        weight: newCat.weight,
        dropCount: 0,
        useManualExclusion: false,
        grades: [],
      };

      setCourses((prev) =>
        prev.map((c) =>
          c.id === courseId
            ? { ...c, categories: [...c.categories, newCategory] }
            : c,
        ),
      );

      return newCategory;
    } catch (err) {
      console.error("Add category error:", err);
      setError("Failed to create category");
      return null;
    }
  };

  // Immediate add grade
  const addGrade = async (categoryId: string): Promise<GradeItem | null> => {
    try {
      let orderIndex = 0;
      for (const course of courses) {
        const cat = course.categories.find((c) => c.id === categoryId);
        if (cat) {
          orderIndex = cat.grades.length;
          break;
        }
      }

      const res = await fetch(`${API_BASE}/grades`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          categoryId,
          value: null, // Start with null for empty input
          max: 100,
          displayValue: null,
          excluded: false,
          orderIndex,
        }),
      });

      if (!res.ok) throw new Error("Failed to create grade");
      const newGradeData = await res.json();

      const newGrade: GradeItem = {
        id: newGradeData.id,
        value: null, // Start empty so user can enter value
        max: newGradeData.max,
        displayValue: undefined,
        excluded: false,
      };

      setCourses((prev) =>
        prev.map((course) => ({
          ...course,
          categories: course.categories.map((cat) =>
            cat.id === categoryId
              ? { ...cat, grades: [...cat.grades, newGrade] }
              : cat,
          ),
        })),
      );

      return newGrade;
    } catch (err) {
      console.error("Add grade error:", err);
      setError("Failed to create grade");
      return null;
    }
  };

  // Immediate delete category
  const deleteCategory = async (categoryId: string) => {
    try {
      await fetch(`${API_BASE}/categories/${categoryId}`, { method: "DELETE" });
      setCourses((prev) =>
        prev.map((course) => ({
          ...course,
          categories: course.categories.filter((cat) => cat.id !== categoryId),
        })),
      );
    } catch (err) {
      console.error("Delete category error:", err);
      setError("Failed to delete category");
    }
  };

  // Immediate delete grade
  const deleteGrade = async (gradeId: string) => {
    try {
      await fetch(`${API_BASE}/grades/${gradeId}`, { method: "DELETE" });
      setCourses((prev) =>
        prev.map((course) => ({
          ...course,
          categories: course.categories.map((cat) => ({
            ...cat,
            grades: cat.grades.filter((g) => g.id !== gradeId),
          })),
        })),
      );
    } catch (err) {
      console.error("Delete grade error:", err);
      setError("Failed to delete grade");
    }
  };

  // Update course values (debounced)
  const updateCourse = (index: number, updated: CourseData) => {
    setCourses((prev) => {
      const newCourses = [...prev];
      newCourses[index] = updated;
      return newCourses;
    });
    debouncedSave(updated.id, updated);
  };

  // Delete course (immediate)
  const deleteCourse = async (index: number) => {
    const courseId = courses[index].id;
    try {
      await fetch(`${API_BASE}/courses/${courseId}`, { method: "DELETE" });
      setCourses((prev) => prev.filter((_, i) => i !== index));
    } catch (err) {
      console.error("Delete error:", err);
      setError("Failed to delete course");
    }
  };

  const overallAverage =
    courses.length > 0
      ? courses.reduce((acc, course) => {
          return acc + calculateNormalizedGrade(course.categories);
        }, 0) / courses.length
      : 0;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading your courses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-border">
          <div>
            <div className="text-sm font-bold tracking-widest text-primary uppercase mb-1 flex items-center gap-2">
              Academic Tools
              {isSaving && (
                <span className="text-xs font-normal text-muted-foreground flex items-center gap-1">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Saving...
                </span>
              )}
            </div>
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground">
              Grade Calculator
            </h1>
            <p className="text-muted-foreground mt-2 max-w-lg">
              Track your performance, calculate weighted averages, and forecast
              your final grades with precision.
            </p>
            {error && <p className="text-destructive text-sm mt-2">{error}</p>}
          </div>

          {courses.length > 0 && (
            <div className="bg-card px-6 py-4 rounded-xl border border-border shadow-sm flex flex-col items-end">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                Term Average
              </div>
              <div
                className="text-3xl font-mono font-bold text-primary"
                data-testid="text-term-average"
              >
                {overallAverage.toFixed(2)}%
              </div>
            </div>
          )}
        </div>

        {/* Courses List */}
        <div className="space-y-6">
          {courses.map((course, index) => (
            <CourseCard
              key={course.id}
              course={course}
              onUpdate={(updated) => updateCourse(index, updated)}
              onDelete={() => deleteCourse(index)}
              onAddCategory={() => addCategory(course.id)}
              onDeleteCategory={deleteCategory}
              onAddGrade={addGrade}
              onDeleteGrade={deleteGrade}
            />
          ))}
        </div>

        {/* Add Course Button */}
        <button
          onClick={addCourse}
          data-testid="button-add-course"
          className="w-full py-8 border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/50 hover:bg-primary/5 transition-all group hover:scale-[1.01] active:scale-[0.99]"
        >
          <div className="h-12 w-12 rounded-full bg-muted group-hover:bg-primary/10 flex items-center justify-center mb-3 transition-colors">
            <Plus className="h-6 w-6" />
          </div>
          <span className="text-sm font-medium">Add New Course</span>
        </button>
      </div>
    </div>
  );
}

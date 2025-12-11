import React, { useState, useEffect, useRef, useCallback } from "react";
import { Plus, Loader2 } from "lucide-react";
import { CourseCard } from "@/components/calculator/CourseCard";
import { CourseData, DEFAULT_GRADE_SCALE } from "@/components/calculator/types";
import { calculateNormalizedGrade } from "@/lib/grade-math";
import { motion, AnimatePresence } from "framer-motion";

const API_BASE = "/api";

export default function GradeCalculator() {
  const [courses, setCourses] = useState<CourseData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pendingSaveRef = useRef<CourseData[] | null>(null);

  // Load courses on mount
  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`${API_BASE}/courses`);
      if (!res.ok) throw new Error("Failed to load courses");
      const courseList = await res.json();
      
      // Load full details for each course
      const fullCourses = await Promise.all(
        courseList.map(async (c: any) => {
          const detailRes = await fetch(`${API_BASE}/courses/${c.id}`);
          if (!detailRes.ok) return null;
          const detail = await detailRes.json();
          return {
            id: detail.id,
            name: detail.name,
            gradeScale: detail.gradeScale || DEFAULT_GRADE_SCALE,
            categories: (detail.categories || []).map((cat: any) => ({
              id: cat.id,
              name: cat.name,
              weight: cat.weight,
              dropCount: cat.dropCount || 0,
              useManualExclusion: cat.useManualExclusion || false,
              grades: (cat.grades || []).map((g: any) => ({
                id: g.id,
                value: g.value,
                max: g.max,
                excluded: g.excluded || false,
              })),
            })),
          };
        })
      );
      
      setCourses(fullCourses.filter(Boolean));
      setError(null);
    } catch (err) {
      console.error("Load error:", err);
      setError("Failed to load courses");
    } finally {
      setIsLoading(false);
    }
  };

  // Helper to load a single course with full details
  const loadCourseDetails = async (courseId: string): Promise<CourseData | null> => {
    try {
      const res = await fetch(`${API_BASE}/courses/${courseId}`);
      if (!res.ok) return null;
      const detail = await res.json();
      return {
        id: detail.id,
        name: detail.name,
        gradeScale: detail.gradeScale || DEFAULT_GRADE_SCALE,
        categories: (detail.categories || []).map((cat: any) => ({
          id: cat.id,
          name: cat.name,
          weight: cat.weight,
          dropCount: cat.dropCount || 0,
          useManualExclusion: cat.useManualExclusion || false,
          grades: (cat.grades || []).map((g: any) => ({
            id: g.id,
            value: g.value,
            max: g.max,
            excluded: g.excluded || false,
          })),
        })),
      };
    } catch {
      return null;
    }
  };

  // Debounced save function
  const debouncedSave = useCallback((coursesToSave: CourseData[]) => {
    pendingSaveRef.current = coursesToSave;
    
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    
    saveTimeoutRef.current = setTimeout(async () => {
      const toSave = pendingSaveRef.current;
      if (!toSave) return;
      
      setIsSaving(true);
      try {
        // Save all courses and refresh to get server IDs
        const refreshedCourses: CourseData[] = [];
        for (const course of toSave) {
          await saveCourse(course);
          // Reload the course to get server-assigned IDs for new items
          const refreshed = await loadCourseDetails(course.id);
          if (refreshed) {
            refreshedCourses.push(refreshed);
          } else {
            refreshedCourses.push(course);
          }
        }
        // Update state with server IDs
        setCourses(refreshedCourses);
        setError(null);
      } catch (err) {
        console.error("Save error:", err);
        setError("Failed to save - your changes may not be saved");
      } finally {
        setIsSaving(false);
        pendingSaveRef.current = null;
      }
    }, 800); // 800ms debounce
  }, []);

  const saveCourse = async (course: CourseData) => {
    // Update course name and grade scale
    await fetch(`${API_BASE}/courses/${course.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: course.name,
        gradeScale: course.gradeScale,
      }),
    });

    // Get existing categories for this course
    const existingRes = await fetch(`${API_BASE}/courses/${course.id}`);
    const existing = await existingRes.json();
    const existingCatIds = new Set<string>((existing.categories || []).map((c: any) => c.id));
    const newCatIds = new Set<string>(course.categories.map((c) => c.id));

    // Delete removed categories
    const existingCatArray = Array.from(existingCatIds);
    for (const catId of existingCatArray) {
      if (!newCatIds.has(catId)) {
        await fetch(`${API_BASE}/categories/${catId}`, { method: "DELETE" });
      }
    }

    // Update or create categories
    for (let i = 0; i < course.categories.length; i++) {
      const cat = course.categories[i];
      
      if (existingCatIds.has(cat.id)) {
        // Update existing category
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
      } else {
        // Create new category
        await fetch(`${API_BASE}/categories`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            courseId: course.id,
            name: cat.name,
            weight: cat.weight,
            dropCount: cat.dropCount || 0,
            useManualExclusion: cat.useManualExclusion || false,
            orderIndex: i,
          }),
        });
      }

      // Handle grades for this category
      const existingCat = (existing.categories || []).find((c: any) => c.id === cat.id);
      const existingGradeIds = new Set<string>((existingCat?.grades || []).map((g: any) => g.id));
      const newGradeIds = new Set<string>(cat.grades.map((g) => g.id));

      // Delete removed grades
      const existingGradeArray = Array.from(existingGradeIds);
      for (const gradeId of existingGradeArray) {
        if (!newGradeIds.has(gradeId)) {
          await fetch(`${API_BASE}/grades/${gradeId}`, { method: "DELETE" });
        }
      }

      // Update or create grades
      for (let j = 0; j < cat.grades.length; j++) {
        const grade = cat.grades[j];
        if (existingGradeIds.has(grade.id)) {
          await fetch(`${API_BASE}/grades/${grade.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              value: grade.value,
              max: grade.max,
              excluded: grade.excluded || false,
              orderIndex: j,
            }),
          });
        } else {
          await fetch(`${API_BASE}/grades`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              categoryId: cat.id,
              value: grade.value,
              max: grade.max,
              excluded: grade.excluded || false,
              orderIndex: j,
            }),
          });
        }
      }
    }
  };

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
      
      // Add default category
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
        categories: [{
          id: newCategory.id,
          name: newCategory.name,
          weight: newCategory.weight,
          dropCount: 0,
          grades: [],
        }],
      };
      
      setCourses([...courses, courseData]);
    } catch (err) {
      console.error("Add course error:", err);
      setError("Failed to create course");
    }
  };

  const updateCourse = (index: number, updated: CourseData) => {
    const newCourses = [...courses];
    newCourses[index] = updated;
    setCourses(newCourses);
    debouncedSave(newCourses);
  };

  const deleteCourse = async (index: number) => {
    const courseId = courses[index].id;
    try {
      await fetch(`${API_BASE}/courses/${courseId}`, { method: "DELETE" });
      setCourses(courses.filter((_, i) => i !== index));
    } catch (err) {
      console.error("Delete error:", err);
      setError("Failed to delete course");
    }
  };

  const overallAverage = courses.length > 0 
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
              Track your performance, calculate weighted averages, and forecast your final grades with precision.
            </p>
            {error && (
              <p className="text-destructive text-sm mt-2">{error}</p>
            )}
          </div>

          {courses.length > 0 && (
            <div className="bg-card px-6 py-4 rounded-xl border border-border shadow-sm flex flex-col items-end">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Term Average</div>
              <div className="text-3xl font-mono font-bold text-primary" data-testid="text-term-average">
                {overallAverage.toFixed(2)}%
              </div>
            </div>
          )}
        </div>

        {/* Courses List */}
        <div className="space-y-6">
          <AnimatePresence>
            {courses.map((course, index) => (
              <CourseCard
                key={course.id}
                course={course}
                onUpdate={(updated) => updateCourse(index, updated)}
                onDelete={() => deleteCourse(index)}
              />
            ))}
          </AnimatePresence>
        </div>

        {/* Add Course Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={addCourse}
          data-testid="button-add-course"
          className="w-full py-8 border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/50 hover:bg-primary/5 transition-all group"
        >
          <div className="h-12 w-12 rounded-full bg-muted group-hover:bg-primary/10 flex items-center justify-center mb-3 transition-colors">
            <Plus className="h-6 w-6" />
          </div>
          <span className="text-sm font-medium">Add New Course</span>
        </motion.button>
      </div>
    </div>
  );
}

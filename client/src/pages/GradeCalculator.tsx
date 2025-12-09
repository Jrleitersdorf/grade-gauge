import React, { useEffect } from "react";
import { Plus } from "lucide-react";
import { CourseCard } from "@/components/calculator/CourseCard";
import { CourseData, DEFAULT_GRADE_SCALE } from "@/components/calculator/types";
import { calculateNormalizedGrade } from "@/lib/grade-math";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getAllCourses, createCourse, getCourse, updateCourse as apiUpdateCourse, deleteCourse as apiDeleteCourse, createCategory, updateCategory, deleteCategory, createGrade, updateGrade, deleteGrade } from "@/lib/api";
import type { FullCourseData } from "@shared/schema";

// Convert backend FullCourseData to frontend CourseData
function convertToCourseData(course: FullCourseData): CourseData {
  return {
    id: course.id,
    name: course.name,
    gradeScale: course.gradeScale,
    categories: course.categories.map(cat => ({
      id: cat.id,
      name: cat.name,
      weight: cat.weight,
      dropCount: cat.dropCount || 0,
      grades: cat.grades.map(g => ({
        id: g.id,
        value: g.value,
        max: g.max,
      })),
    })),
  };
}

export default function GradeCalculator() {
  const queryClient = useQueryClient();

  // Fetch all courses
  const { data: coursesData = [], isLoading } = useQuery({
    queryKey: ["courses"],
    queryFn: async () => {
      const courses = await getAllCourses();
      // Fetch full course data for each course
      const fullCourses = await Promise.all(
        courses.map(c => getCourse(c.id))
      );
      return fullCourses.map(convertToCourseData);
    },
  });

  // Create course mutation
  const createCourseMutation = useMutation({
    mutationFn: async () => {
      const course = await createCourse({
        name: "New Course",
        gradeScale: DEFAULT_GRADE_SCALE,
      });
      
      // Create default category
      await createCategory({
        courseId: course.id,
        name: "Assignments",
        weight: 100,
        dropCount: 0,
        orderIndex: 0,
      });
      
      return course.id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
    },
  });

  // Update course mutation
  const updateCourseMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<CourseData> }) => {
      // Update course basic info
      if (data.name || data.gradeScale) {
        await apiUpdateCourse(id, {
          name: data.name,
          gradeScale: data.gradeScale,
        });
      }
      
      // For full updates, we need to handle categories and grades
      if (data.categories) {
        const fullCourse = await getCourse(id);
        const existingCatIds = new Set(fullCourse.categories.map(c => c.id));
        const newCatIds = new Set(data.categories.map(c => c.id));
        
        // Delete removed categories
        for (const cat of fullCourse.categories) {
          if (!newCatIds.has(cat.id)) {
            await deleteCategory(cat.id);
          }
        }
        
        // Update or create categories
        for (let i = 0; i < data.categories.length; i++) {
          const cat = data.categories[i];
          if (existingCatIds.has(cat.id)) {
            // Update existing category
            await updateCategory(cat.id, {
              name: cat.name,
              weight: cat.weight,
              dropCount: cat.dropCount || 0,
              orderIndex: i,
            });
            
            // Handle grades for this category
            const existingCat = fullCourse.categories.find(c => c.id === cat.id);
            if (existingCat) {
              const existingGradeIds = new Set(existingCat.grades.map(g => g.id));
              const newGradeIds = new Set(cat.grades.map(g => g.id));
              
              // Delete removed grades
              for (const grade of existingCat.grades) {
                if (!newGradeIds.has(grade.id)) {
                  await deleteGrade(grade.id);
                }
              }
              
              // Update or create grades
              for (let j = 0; j < cat.grades.length; j++) {
                const grade = cat.grades[j];
                if (existingGradeIds.has(grade.id)) {
                  await updateGrade(grade.id, {
                    value: grade.value,
                    max: grade.max,
                    orderIndex: j,
                  });
                } else {
                  await createGrade({
                    categoryId: cat.id,
                    value: grade.value,
                    max: grade.max,
                    orderIndex: j,
                  });
                }
              }
            }
          } else {
            // Create new category
            const newCat = await createCategory({
              courseId: id,
              name: cat.name,
              weight: cat.weight,
              dropCount: cat.dropCount || 0,
              orderIndex: i,
            });
            
            // Create grades for new category
            for (let j = 0; j < cat.grades.length; j++) {
              const grade = cat.grades[j];
              await createGrade({
                categoryId: newCat.id,
                value: grade.value,
                max: grade.max,
                orderIndex: j,
              });
            }
          }
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
    },
  });

  // Delete course mutation
  const deleteCourseMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiDeleteCourse(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
    },
  });

  const addCourse = () => {
    createCourseMutation.mutate();
  };

  const updateCourseData = (id: string, updated: CourseData) => {
    updateCourseMutation.mutate({ id, data: updated });
  };

  const deleteCourseData = (id: string) => {
    deleteCourseMutation.mutate(id);
  };

  // Calculate overall GPA using the shared math function
  const overallAverage = coursesData.length > 0 
    ? coursesData.reduce((acc, course) => {
        return acc + calculateNormalizedGrade(course.categories);
      }, 0) / coursesData.length
    : 0;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="text-lg text-muted-foreground">Loading your courses...</div>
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
            <div className="text-sm font-bold tracking-widest text-primary uppercase mb-1">
              Academic Tools
            </div>
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground">
              Grade Calculator
            </h1>
            <p className="text-muted-foreground mt-2 max-w-lg">
              Track your performance, calculate weighted averages, and forecast your final grades with precision.
            </p>
          </div>

          {coursesData.length > 0 && (
            <div className="bg-card px-6 py-4 rounded-xl border border-border shadow-sm flex flex-col items-end">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Term Average</div>
              <div className="text-3xl font-mono font-bold text-primary">
                {overallAverage.toFixed(2)}%
              </div>
            </div>
          )}
        </div>

        {/* Courses List */}
        <div className="space-y-6">
          <AnimatePresence>
            {coursesData.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                onUpdate={(updated) => updateCourseData(course.id, updated)}
                onDelete={() => deleteCourseData(course.id)}
              />
            ))}
          </AnimatePresence>
        </div>

        {/* Add Course Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={addCourse}
          disabled={createCourseMutation.isPending}
          data-testid="button-add-course"
          className="w-full py-8 border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/50 hover:bg-primary/5 transition-all group disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <div className="h-12 w-12 rounded-full bg-muted group-hover:bg-primary/10 flex items-center justify-center mb-3 transition-colors">
            <Plus className="h-6 w-6" />
          </div>
          <span className="text-sm font-medium">
            {createCourseMutation.isPending ? "Creating..." : "Add New Course"}
          </span>
        </motion.button>
      </div>
    </div>
  );
}

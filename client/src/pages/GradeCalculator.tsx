import React, { useState } from "react";
import { Plus } from "lucide-react";
import { CourseCard } from "@/components/calculator/CourseCard";
import { CourseData, DEFAULT_GRADE_SCALE } from "@/components/calculator/types";
import { motion, AnimatePresence } from "framer-motion";

export default function GradeCalculator() {
  const [courses, setCourses] = useState<CourseData[]>([
    {
      id: "1",
      name: "Calculus I",
      gradeScale: DEFAULT_GRADE_SCALE,
      categories: [
        {
          id: "c1",
          name: "Homework",
          weight: 20,
          grades: [
            { id: "g1", value: 95, max: 100 },
            { id: "g2", value: 88, max: 100 },
          ],
        },
        {
          id: "c2",
          name: "Midterm",
          weight: 30,
          grades: [
            { id: "g3", value: 85, max: 100 },
          ],
        },
        {
          id: "c3",
          name: "Final",
          weight: 50,
          grades: [],
        }
      ],
    }
  ]);

  const addCourse = () => {
    const newCourse: CourseData = {
      id: Math.random().toString(36).substr(2, 9),
      name: "New Course",
      gradeScale: DEFAULT_GRADE_SCALE,
      categories: [
        {
          id: Math.random().toString(36).substr(2, 9),
          name: "Assignments",
          weight: 100,
          grades: [],
        }
      ],
    };
    setCourses([...courses, newCourse]);
  };

  const updateCourse = (index: number, updated: CourseData) => {
    const newCourses = [...courses];
    newCourses[index] = updated;
    setCourses(newCourses);
  };

  const deleteCourse = (index: number) => {
    setCourses(courses.filter((_, i) => i !== index));
  };

  // Calculate overall GPA (simple average for now, could be weighted by credits later)
  // Just show raw average across classes for now
  const overallAverage = courses.length > 0 
    ? courses.reduce((acc, course) => {
        const courseCurrent = course.categories.reduce((catAcc, cat) => {
             if (cat.grades.length === 0) return catAcc;
             const catAvg = cat.grades.reduce((sum, g) => sum + (g.value / g.max), 0) / cat.grades.length;
             return catAcc + (catAvg * cat.weight);
        }, 0);
        
        const courseCompletedWeight = course.categories.reduce((wAcc, cat) => {
          return cat.grades.length > 0 ? wAcc + cat.weight : wAcc;
        }, 0);
        
        const courseNorm = courseCompletedWeight > 0 ? (courseCurrent / courseCompletedWeight) * 100 : 0;
        return acc + courseNorm;
      }, 0) / courses.length
    : 0;

  return (
    <div className="min-h-screen bg-background p-4 md:p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-border">
          <div>
            <div className="text-sm font-bold tracking-widest text-primary uppercase mb-1">
              NYU Academic Tools
            </div>
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground">
              Grade Calculator
            </h1>
            <p className="text-muted-foreground mt-2 max-w-lg">
              Track your performance, calculate weighted averages, and forecast your final grades with precision.
            </p>
          </div>

          <div className="bg-card px-6 py-4 rounded-xl border border-border shadow-sm flex flex-col items-end">
             <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Term Average</div>
             <div className="text-3xl font-mono font-bold text-primary">
                {overallAverage.toFixed(2)}%
             </div>
          </div>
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
          className="w-full py-8 border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/50 hover:bg-primary/5 transition-all group"
        >
          <div className="h-12 w-12 rounded-full bg-muted group-hover:bg-primary/10 flex items-center justify-center mb-3 transition-colors">
            <Plus className="w-6 h-6" />
          </div>
          <span className="font-serif font-medium text-lg">Add New Course</span>
        </motion.button>

      </div>
    </div>
  );
}

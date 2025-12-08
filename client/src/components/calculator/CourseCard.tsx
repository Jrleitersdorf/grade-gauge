import React, { useState } from "react";
import { Plus, ChevronDown, ChevronUp, GraduationCap, Calculator } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { CategoryRow, GradeCategoryData } from "./CategoryRow";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export type CourseData = {
  id: string;
  name: string;
  categories: GradeCategoryData[];
};

interface CourseCardProps {
  course: CourseData;
  onUpdate: (course: CourseData) => void;
  onDelete: () => void;
}

export function CourseCard({ course, onUpdate, onDelete }: CourseCardProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const totalWeight = course.categories.reduce((acc, cat) => acc + cat.weight, 0);
  
  // Calculate current grade based on weights of categories that have grades
  const currentGrade = course.categories.reduce((acc, cat) => {
    if (cat.grades.length === 0) return acc;
    const catAvg = cat.grades.reduce((sum, g) => sum + (g.value / g.max), 0) / cat.grades.length;
    return acc + (catAvg * cat.weight);
  }, 0);

  // Normalize: If total weight isn't 100, what is the current average based on "completed" weight?
  // Actually, standard grade calc usually just sums (avg * weight). 
  // If you've only done 20% of the course and got 100%, your "Current Grade" in the course is 100% (A), not 20% (F).
  // So we divide by total weight of categories that have grades.
  
  const completedWeight = course.categories.reduce((acc, cat) => {
    return cat.grades.length > 0 ? acc + cat.weight : acc;
  }, 0);

  const normalizedGrade = completedWeight > 0 ? (currentGrade / completedWeight) * 100 : 0;
  
  // Projected: Assumes 100% on remaining categories? Or just shows current points earned?
  // Let's stick to "Current Average" which is the most useful.

  const addCategory = () => {
    const newCategory: GradeCategoryData = {
      id: Math.random().toString(36).substr(2, 9),
      name: "New Category",
      weight: 0,
      grades: [],
    };
    onUpdate({ ...course, categories: [...course.categories, newCategory] });
  };

  const updateCategory = (index: number, updatedCat: GradeCategoryData) => {
    const newCategories = [...course.categories];
    newCategories[index] = updatedCat;
    onUpdate({ ...course, categories: newCategories });
  };

  const deleteCategory = (index: number) => {
    const newCategories = course.categories.filter((_, i) => i !== index);
    onUpdate({ ...course, categories: newCategories });
  };

  const getGradeColor = (score: number) => {
    if (score >= 93) return "text-emerald-600 dark:text-emerald-400";
    if (score >= 90) return "text-emerald-500 dark:text-emerald-300";
    if (score >= 87) return "text-blue-600 dark:text-blue-400";
    if (score >= 83) return "text-blue-500 dark:text-blue-300";
    if (score >= 80) return "text-blue-400 dark:text-blue-200";
    if (score >= 70) return "text-yellow-600 dark:text-yellow-400";
    return "text-destructive";
  };

  const getLetterGrade = (score: number) => {
    if (score >= 93) return "A";
    if (score >= 90) return "A-";
    if (score >= 87) return "B+";
    if (score >= 83) return "B";
    if (score >= 80) return "B-";
    if (score >= 77) return "C+";
    if (score >= 73) return "C";
    if (score >= 70) return "C-";
    if (score >= 60) return "D";
    return "F";
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-xl shadow-sm border border-border overflow-hidden"
    >
      {/* Course Header */}
      <div className="p-6 flex items-start gap-4">
        <div className="pt-1">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            <GraduationCap size={20} />
          </div>
        </div>

        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <Input
              value={course.name}
              onChange={(e) => onUpdate({ ...course, name: e.target.value })}
              className="text-2xl font-serif font-bold bg-transparent border-transparent hover:border-border focus:border-input px-2 -ml-2 w-full max-w-md h-auto py-1"
              placeholder="Course Name"
            />
            <div className="text-right">
               <div className={cn("text-4xl font-mono font-bold tracking-tight", getGradeColor(normalizedGrade))}>
                {normalizedGrade.toFixed(1)}%
               </div>
               <div className="text-sm font-medium text-muted-foreground flex items-center justify-end gap-1">
                  Grade: {getLetterGrade(normalizedGrade)}
               </div>
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
            <div className="flex items-center gap-2">
               <Calculator size={14} />
               <span>{course.categories.length} Categories</span>
            </div>
            <div className={cn("flex items-center gap-1", totalWeight !== 100 ? "text-amber-500 font-medium" : "text-emerald-600")}>
               <span>Weight: {totalWeight}%</span>
            </div>
          </div>

          <Progress value={normalizedGrade} className="h-2" indicatorClassName={
             normalizedGrade >= 90 ? "bg-emerald-500" : normalizedGrade >= 80 ? "bg-blue-500" : "bg-yellow-500"
          } />
        </div>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsExpanded(!isExpanded)}
          className="mt-1"
        >
          {isExpanded ? <ChevronUp /> : <ChevronDown />}
        </Button>
      </div>

      {/* Expanded Content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-border bg-muted/10"
          >
            <div className="p-6 space-y-4">
              {course.categories.map((cat, index) => (
                <CategoryRow
                  key={cat.id}
                  category={cat}
                  onUpdate={(updated) => updateCategory(index, updated)}
                  onDelete={() => deleteCategory(index)}
                />
              ))}

              <div className="pt-4 flex justify-between items-center">
                 <Button onClick={addCategory} variant="outline" className="gap-2 border-dashed">
                    <Plus size={16} />
                    Add Grading Category
                 </Button>
                 
                 <Button onClick={onDelete} variant="ghost" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                    Delete Course
                 </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

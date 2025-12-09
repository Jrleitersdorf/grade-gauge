import React, { useState } from "react";
import { Plus, ChevronDown, ChevronUp, GraduationCap, Calculator, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { CategoryRow } from "./CategoryRow";
import { GradeScaleSettings } from "./GradeScaleSettings";
import { TargetGradeCalculator } from "./TargetGradeCalculator";
import { CourseData, GradeCategoryData, DEFAULT_GRADE_SCALE } from "./types";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface CourseCardProps {
  course: CourseData;
  onUpdate: (course: CourseData) => void;
  onDelete: () => void;
}

export function CourseCard({ course, onUpdate, onDelete }: CourseCardProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [showSettings, setShowSettings] = useState(false);

  // Ensure gradeScale exists (for backward compatibility if needed)
  const gradeScale = course.gradeScale || DEFAULT_GRADE_SCALE;

  const totalWeight = course.categories.reduce((acc, cat) => acc + cat.weight, 0);
  
  // Calculate current grade based on weights of categories that have grades
  const currentGrade = course.categories.reduce((acc, cat) => {
    if (cat.grades.length === 0) return acc;
    const catAvg = cat.grades.reduce((sum, g) => sum + (g.value / g.max), 0) / cat.grades.length;
    return acc + (catAvg * cat.weight);
  }, 0);

  const completedWeight = course.categories.reduce((acc, cat) => {
    return cat.grades.length > 0 ? acc + cat.weight : acc;
  }, 0);

  const normalizedGrade = completedWeight > 0 ? (currentGrade / completedWeight) * 100 : 0;
  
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

  const getLetterGrade = (score: number) => {
    // Sort scale descending
    const sortedScale = [...gradeScale].sort((a, b) => b.min - a.min);
    const match = sortedScale.find(threshold => score >= threshold.min);
    return match ? match.grade : "F";
  };
  
  const currentLetter = getLetterGrade(normalizedGrade);

  // Helper for color based on letter grade (roughly)
  const getGradeColor = (letter: string) => {
    if (letter.startsWith("A")) return "text-emerald-600 dark:text-emerald-400";
    if (letter.startsWith("B")) return "text-blue-600 dark:text-blue-400";
    if (letter.startsWith("C")) return "text-yellow-600 dark:text-yellow-400";
    if (letter.startsWith("D")) return "text-orange-600 dark:text-orange-400";
    return "text-destructive";
  };
  
  const getProgressColor = (letter: string) => {
    if (letter.startsWith("A")) return "bg-emerald-500";
    if (letter.startsWith("B")) return "bg-blue-500";
    if (letter.startsWith("C")) return "bg-yellow-500";
    if (letter.startsWith("D")) return "bg-orange-500";
    return "bg-destructive";
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-xl shadow-sm border border-border overflow-visible"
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
               <div className={cn("text-4xl font-mono font-bold tracking-tight", getGradeColor(currentLetter))}>
                {normalizedGrade.toFixed(1)}%
               </div>
               <div className="text-sm font-medium text-muted-foreground flex items-center justify-end gap-1">
                  Grade: {currentLetter}
               </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 text-sm text-muted-foreground mb-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                 <Calculator size={14} />
                 <span>{course.categories.length} Categories</span>
              </div>
              <div className={cn("flex items-center gap-1", totalWeight !== 100 ? "text-amber-500 font-medium" : "text-emerald-600")}>
                 <span>Weight: {totalWeight}%</span>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
               <TargetGradeCalculator 
                 categories={course.categories} 
                 gradeScale={gradeScale} 
               />
               <Button 
                 variant="ghost" 
                 size="icon" 
                 className="h-8 w-8" 
                 onClick={() => setShowSettings(true)}
               >
                 <Settings2 size={16} />
               </Button>
            </div>
          </div>

          <Progress 
            value={normalizedGrade} 
            className="h-2" 
            indicatorClassName={getProgressColor(currentLetter)} 
          />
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
      
      <GradeScaleSettings 
        open={showSettings}
        onOpenChange={setShowSettings}
        scale={gradeScale}
        onUpdate={(newScale) => onUpdate({ ...course, gradeScale: newScale })}
      />
    </motion.div>
  );
}

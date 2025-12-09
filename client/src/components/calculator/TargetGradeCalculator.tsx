import React, { useState } from "react";
import { Target, Calculator } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { GradeCategoryData, GradeThreshold } from "./types";
import { cn } from "@/lib/utils";

interface TargetGradeCalculatorProps {
  categories: GradeCategoryData[];
  gradeScale: GradeThreshold[];
}

export function TargetGradeCalculator({ categories, gradeScale }: TargetGradeCalculatorProps) {
  const [targetGrade, setTargetGrade] = useState<string>("A");
  
  // Calculate current standing
  const totalWeight = categories.reduce((acc, cat) => acc + cat.weight, 0);
  
  // Weights that have been graded
  const gradedCategories = categories.filter(cat => cat.grades.length > 0);
  const gradedWeight = gradedCategories.reduce((acc, cat) => acc + cat.weight, 0);
  
  // Weights that are NOT graded yet (potential "Final" exams)
  const remainingWeight = totalWeight - gradedWeight;
  
  // Current accumulated points (e.g., 20% weight * 90 score = 18 points)
  const currentPoints = gradedCategories.reduce((acc, cat) => {
    const catAvg = cat.grades.reduce((sum, g) => sum + (g.value / g.max), 0) / cat.grades.length;
    return acc + (catAvg * cat.weight);
  }, 0);

  // Find the min percentage needed for the selected target letter grade
  const targetThreshold = gradeScale.find(t => t.grade === targetGrade)?.min || 93;

  // Formula: (TargetPoints - CurrentPoints) / RemainingWeight
  const requiredScore = remainingWeight > 0 
    ? ((targetThreshold - currentPoints) / remainingWeight) * 100 
    : 0;
  
  const isImpossible = requiredScore > 100; // Technically possible with extra credit, but unlikely
  const isAchieved = requiredScore <= 0; // Already got it!

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 text-primary border-primary/20 hover:bg-primary/5">
          <Calculator size={14} />
          What do I need for an {targetGrade}?
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0 overflow-hidden" align="end">
        <div className="bg-primary/5 p-4 border-b border-border">
          <h4 className="font-serif font-bold text-lg flex items-center gap-2 text-primary">
            <Target size={18} />
            Target Grade Calculator
          </h4>
          <p className="text-xs text-muted-foreground mt-1">
            Calculate what you need on the remaining {remainingWeight}% of your course.
          </p>
        </div>
        
        <div className="p-4 space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground uppercase">I want to get an:</label>
            <div className="flex flex-wrap gap-1">
              {gradeScale.filter((_, i) => i < 5).map((t) => (
                <button
                  key={t.grade}
                  onClick={() => setTargetGrade(t.grade)}
                  className={cn(
                    "px-3 py-1 text-sm rounded-md border transition-all",
                    targetGrade === t.grade 
                      ? "bg-primary text-primary-foreground border-primary" 
                      : "bg-background hover:bg-muted border-border"
                  )}
                >
                  {t.grade}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-muted/30 rounded-lg p-4 text-center border border-border/50">
            {remainingWeight <= 0 ? (
              <div className="text-sm text-muted-foreground">
                All grades are in! You can't change your grade anymore.
              </div>
            ) : (
              <>
                <div className="text-sm text-muted-foreground mb-1">
                  You need to average
                </div>
                <div className={cn(
                  "text-4xl font-mono font-bold tracking-tight py-2",
                  isImpossible ? "text-destructive" : isAchieved ? "text-emerald-600" : "text-primary"
                )}>
                  {isAchieved ? "0%" : `${requiredScore.toFixed(1)}%`}
                </div>
                <div className="text-xs text-muted-foreground">
                  on your remaining assignments
                  ({remainingWeight}% of course)
                </div>
                
                {isImpossible && (
                   <div className="mt-2 text-xs text-destructive font-medium bg-destructive/10 px-2 py-1 rounded">
                     Warning: Score &gt; 100% needed
                   </div>
                )}
                {isAchieved && (
                   <div className="mt-2 text-xs text-emerald-600 font-medium bg-emerald-100 dark:bg-emerald-900/30 px-2 py-1 rounded">
                     You've already secured this grade!
                   </div>
                )}
              </>
            )}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

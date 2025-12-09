import React from "react";
import { Plus, Trash2, GripVertical, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GradeInput } from "./GradeInput";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { GradeCategoryData, GradeItem } from "./types";
import { calculateCategoryAverage } from "@/lib/grade-math";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface CategoryRowProps {
  category: GradeCategoryData;
  onUpdate: (updated: GradeCategoryData) => void;
  onDelete: () => void;
}

export function CategoryRow({ category, onUpdate, onDelete }: CategoryRowProps) {
  // Use shared math logic
  const average = calculateCategoryAverage(category.grades, category.dropCount || 0);
  
  const addGrade = () => {
    const newGrade: GradeItem = {
      id: Math.random().toString(36).substr(2, 9),
      value: 0,
      max: 100,
    };
    onUpdate({ ...category, grades: [...category.grades, newGrade] });
  };

  const updateGrade = (id: string, value: number, max: number) => {
    const newGrades = category.grades.map(g => 
      g.id === id ? { ...g, value, max } : g
    );
    onUpdate({ ...category, grades: newGrades });
  };

  const deleteGrade = (id: string) => {
    const newGrades = category.grades.filter(g => g.id !== id);
    onUpdate({ ...category, grades: newGrades });
  };

  const dropCount = category.dropCount || 0;

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="group relative bg-muted/30 rounded-lg p-3 md:p-4 border border-transparent hover:border-border/50 transition-all"
    >
      {/* Header Row: Name & Weight */}
      <div className="flex flex-wrap items-center gap-2 md:gap-4 mb-3">
        <div className="cursor-grab text-muted-foreground/50 hover:text-muted-foreground hidden md:block">
          <GripVertical size={16} />
        </div>
        
        <div className="flex-1 w-full md:w-auto min-w-[120px] order-1 md:order-none">
          <Input
            value={category.name}
            onChange={(e) => onUpdate({ ...category, name: e.target.value })}
            className="h-8 font-serif font-medium bg-transparent border-transparent hover:border-border focus:border-input px-2 -ml-2 text-lg w-full"
            placeholder="Category Name"
          />
        </div>

        <div className="flex items-center gap-2 w-auto order-2 md:order-none ml-auto md:ml-0">
          <Input
            type="number"
            value={category.weight}
            onChange={(e) => onUpdate({ ...category, weight: parseFloat(e.target.value) || 0 })}
            className="h-8 w-16 text-right font-mono text-sm"
          />
          <span className="text-muted-foreground text-sm">%</span>
        </div>

        <div className="hidden md:block w-px h-6 bg-border mx-2" />

        <div className="w-auto md:w-24 text-right order-3 md:order-none">
          <div className="hidden md:block text-xs text-muted-foreground uppercase tracking-wider">Avg</div>
          <div className={cn(
            "font-mono font-medium text-sm md:text-base",
            average >= 90 ? "text-green-600" : 
            average >= 80 ? "text-primary" : 
            average >= 70 ? "text-yellow-600" : "text-destructive"
          )}>
            {average.toFixed(1)}%
          </div>
        </div>
        
        <Button
          variant="ghost"
          size="icon"
          onClick={onDelete}
          className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity order-4 md:order-none"
        >
          <Trash2 size={14} />
        </Button>
      </div>
      
      {/* Drops Control */}
      <div className="flex items-center gap-2 mb-3 pl-0 md:pl-8 text-xs text-muted-foreground">
        <span>Drop lowest</span>
        <Input
          type="number"
          min={0}
          max={category.grades.length}
          value={dropCount === 0 ? "" : dropCount}
          onChange={(e) => {
             const val = parseInt(e.target.value) || 0;
             onUpdate({ ...category, dropCount: val < 0 ? 0 : val });
          }}
          className="h-6 w-12 text-center text-xs p-0 px-1"
          placeholder="0"
        />
        <span>grades</span>
        {dropCount > 0 && (
          <Tooltip>
            <TooltipTrigger>
              <AlertCircle size={12} className="text-primary/70" />
            </TooltipTrigger>
            <TooltipContent>
              <p>The {dropCount} lowest grades in this section are excluded from the average.</p>
            </TooltipContent>
          </Tooltip>
        )}
      </div>

      {/* Grades Area */}
      <div className="pl-0 md:pl-8">
        <div className="flex flex-wrap gap-2 items-center">
          <AnimatePresence>
            {category.grades.map((grade) => (
              <motion.div
                key={grade.id}
                layout
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
              >
                <GradeInput
                  value={grade.value}
                  max={grade.max}
                  onChange={(v, m) => updateGrade(grade.id, v, m)}
                  onDelete={() => deleteGrade(grade.id)}
                />
              </motion.div>
            ))}
          </AnimatePresence>
          
          <Button
            variant="outline"
            size="sm"
            onClick={addGrade}
            className="h-9 w-9 rounded-full border-dashed border-2 p-0 text-muted-foreground hover:text-primary hover:border-primary/50 hover:bg-primary/5"
          >
            <Plus size={14} />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

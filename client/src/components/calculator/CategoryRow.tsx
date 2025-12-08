import React from "react";
import { Plus, Trash2, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { GradeInput } from "./GradeInput";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export type GradeItem = {
  id: string;
  value: number;
  max: number;
};

export type GradeCategoryData = {
  id: string;
  name: string;
  weight: number;
  grades: GradeItem[];
};

interface CategoryRowProps {
  category: GradeCategoryData;
  onUpdate: (updated: GradeCategoryData) => void;
  onDelete: () => void;
}

export function CategoryRow({ category, onUpdate, onDelete }: CategoryRowProps) {
  const average = category.grades.length > 0
    ? category.grades.reduce((acc, g) => acc + (g.value / g.max), 0) / category.grades.length
    : 0;
  
  const contribution = average * (category.weight / 100);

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

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="group relative bg-muted/30 rounded-lg p-4 border border-transparent hover:border-border/50 transition-all"
    >
      {/* Header Row: Name & Weight */}
      <div className="flex items-center gap-4 mb-3">
        <div className="cursor-grab text-muted-foreground/50 hover:text-muted-foreground">
          <GripVertical size={16} />
        </div>
        
        <div className="flex-1 min-w-[120px]">
          <Input
            value={category.name}
            onChange={(e) => onUpdate({ ...category, name: e.target.value })}
            className="h-8 font-serif font-medium bg-transparent border-transparent hover:border-border focus:border-input px-2 -ml-2 text-lg"
            placeholder="Category Name (e.g. Midterm)"
          />
        </div>

        <div className="flex items-center gap-2 w-32">
          <Input
            type="number"
            value={category.weight}
            onChange={(e) => onUpdate({ ...category, weight: parseFloat(e.target.value) || 0 })}
            className="h-8 w-16 text-right font-mono text-sm"
          />
          <span className="text-muted-foreground text-sm">%</span>
        </div>

        <div className="w-px h-6 bg-border mx-2" />

        <div className="w-24 text-right">
          <div className="text-xs text-muted-foreground uppercase tracking-wider">Avg</div>
          <div className={cn(
            "font-mono font-medium",
            average >= 0.9 ? "text-green-600" : 
            average >= 0.8 ? "text-primary" : 
            average >= 0.7 ? "text-yellow-600" : "text-destructive"
          )}>
            {(average * 100).toFixed(1)}%
          </div>
        </div>
        
        <Button
          variant="ghost"
          size="icon"
          onClick={onDelete}
          className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <Trash2 size={14} />
        </Button>
      </div>

      {/* Grades Area */}
      <div className="pl-8">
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

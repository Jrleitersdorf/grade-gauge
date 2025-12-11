import React, { useState } from "react";
import { Plus, Trash2, Settings, EyeOff, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GradeInput } from "./GradeInput";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { GradeCategoryData, GradeItem } from "./types";
import { calculateCategoryAverage } from "@/lib/grade-math";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface CategoryRowProps {
  category: GradeCategoryData;
  onUpdate: (updated: GradeCategoryData) => void;
  onDelete: () => void;
}

export function CategoryRow({ category, onUpdate, onDelete }: CategoryRowProps) {
  const [showSettings, setShowSettings] = useState(false);
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: category.id });
  
  const average = calculateCategoryAverage(
    category.grades, 
    category.dropCount || 0, 
    category.useManualExclusion || false
  );
  
  const addGrade = () => {
    const newGrade: GradeItem = {
      id: Math.random().toString(36).substr(2, 9),
      value: 0,
      max: 100,
      excluded: false,
    };
    onUpdate({ ...category, grades: [...category.grades, newGrade] });
  };

  const updateGrade = (id: string, value: number, max: number) => {
    const newGrades = category.grades.map(g => 
      g.id === id ? { ...g, value, max } : g
    );
    onUpdate({ ...category, grades: newGrades });
  };

  const toggleGradeExclusion = (id: string) => {
    const newGrades = category.grades.map(g => 
      g.id === id ? { ...g, excluded: !g.excluded } : g
    );
    onUpdate({ ...category, grades: newGrades });
  };

  const deleteGrade = (id: string) => {
    const newGrades = category.grades.filter(g => g.id !== id);
    onUpdate({ ...category, grades: newGrades });
  };

  const dropCount = category.dropCount || 0;
  const useManualExclusion = category.useManualExclusion || false;
  const hasDropSettings = dropCount > 0 || useManualExclusion;
  const excludedCount = useManualExclusion 
    ? category.grades.filter(g => g.excluded).length 
    : dropCount;

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: transition || 'transform 200ms cubic-bezier(0.25, 1, 0.5, 1)',
    opacity: isDragging ? 0.8 : 1,
    zIndex: isDragging ? 50 : undefined,
  };

  // Calculate which grades would be auto-dropped (lowest N by percentage)
  const getAutoDroppedGradeIds = (): Set<string> => {
    if (useManualExclusion || dropCount === 0 || category.grades.length === 0) {
      return new Set();
    }
    
    const gradesWithPercentage = category.grades.map(g => {
      const max = g.max === 0 ? 100 : g.max;
      return {
        id: g.id,
        percentage: (g.value / max) * 100,
      };
    });
    
    // Sort by percentage ascending (lowest first)
    gradesWithPercentage.sort((a, b) => a.percentage - b.percentage);
    
    // Get the IDs of the lowest N grades
    const droppedIds = new Set<string>();
    for (let i = 0; i < Math.min(dropCount, gradesWithPercentage.length); i++) {
      droppedIds.add(gradesWithPercentage[i].id);
    }
    return droppedIds;
  };

  const autoDroppedIds = getAutoDroppedGradeIds();

  return (
    <div 
      ref={setNodeRef}
      style={style}
      className={cn(
        "group relative bg-muted/30 rounded-lg p-3 md:p-4 border border-transparent hover:border-border/50 transition-all",
        isDragging && "z-50"
      )}
    >
      {/* Header Row: Name & Weight */}
      <div className="flex flex-wrap items-center gap-2 md:gap-4 mb-3">
        
        {/* Drag Handle */}
        <div 
          {...attributes} 
          {...listeners}
          className="cursor-grab active:cursor-grabbing text-muted-foreground/50 hover:text-muted-foreground hidden md:block touch-none"
        >
          <GripVertical size={16} />
        </div>
        
        <div className="flex-1 w-full md:w-auto min-w-[120px] order-1 md:order-none">
          <Input
            value={category.name}
            onChange={(e) => onUpdate({ ...category, name: e.target.value })}
            className="h-8 font-serif font-medium bg-transparent border-transparent hover:border-border focus:border-input px-2 -ml-2 text-lg w-full"
            placeholder="Category Name"
            data-testid="input-category-name"
          />
        </div>

        <div className="flex items-center gap-2 w-auto order-2 md:order-none ml-auto md:ml-0">
          <Input
            type="number"
            value={category.weight}
            onChange={(e) => onUpdate({ ...category, weight: parseFloat(e.target.value) || 0 })}
            className="h-8 w-16 text-right font-mono text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            data-testid="input-category-weight"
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
          )} data-testid="text-category-average">
            {average.toFixed(1)}%
          </div>
        </div>

        {/* Settings Button */}
        <Popover open={showSettings} onOpenChange={setShowSettings}>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "h-8 w-8 text-muted-foreground hover:text-foreground order-4 md:order-none",
                hasDropSettings && "text-primary"
              )}
              data-testid="button-category-settings"
            >
              <Settings size={14} />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-64" align="end">
            <div className="space-y-4">
              <h4 className="font-medium text-sm">Category Settings</h4>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="manual-exclusion" className="text-sm">
                    Manual selection
                  </Label>
                  <Switch
                    id="manual-exclusion"
                    checked={useManualExclusion}
                    onCheckedChange={(checked) => onUpdate({ 
                      ...category, 
                      useManualExclusion: checked,
                      dropCount: checked ? 0 : category.dropCount
                    })}
                    data-testid="switch-manual-exclusion"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  {useManualExclusion 
                    ? "Click grades to exclude them from the average" 
                    : "Automatically drop the lowest grades"}
                </p>
              </div>

              {!useManualExclusion && (
                <div className="space-y-2">
                  <Label htmlFor="drop-count" className="text-sm">
                    Drop lowest grades
                  </Label>
                  <Input
                    id="drop-count"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={dropCount === 0 ? "" : dropCount.toString()}
                    onChange={(e) => {
                      const val = parseInt(e.target.value) || 0;
                      onUpdate({ ...category, dropCount: Math.max(0, val) });
                    }}
                    className="h-8 w-full"
                    placeholder="0"
                    data-testid="input-drop-count"
                  />
                </div>
              )}
            </div>
          </PopoverContent>
        </Popover>
        
        <Button
          variant="ghost"
          size="icon"
          onClick={onDelete}
          className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity order-5 md:order-none"
          data-testid="button-delete-category"
        >
          <Trash2 size={14} />
        </Button>
      </div>

      {/* Drop indicator */}
      {hasDropSettings && excludedCount > 0 && (
        <div className="flex items-center gap-1 mb-2 pl-0 md:pl-8 text-xs text-muted-foreground">
          <EyeOff size={12} />
          <span>
            {excludedCount} grade{excludedCount !== 1 ? 's' : ''} excluded
          </span>
        </div>
      )}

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
                className="relative"
              >
                <GradeInput
                  value={grade.value}
                  max={grade.max}
                  onChange={(v, m) => updateGrade(grade.id, v, m)}
                  onDelete={() => deleteGrade(grade.id)}
                  excluded={useManualExclusion && grade.excluded}
                  autoDropped={autoDroppedIds.has(grade.id)}
                  onToggleExclude={useManualExclusion ? () => toggleGradeExclusion(grade.id) : undefined}
                />
              </motion.div>
            ))}
          </AnimatePresence>
          
          <Button
            variant="outline"
            size="sm"
            onClick={addGrade}
            className="h-9 w-9 rounded-full border-dashed border-2 p-0 text-muted-foreground hover:text-primary hover:border-primary/50 hover:bg-primary/5"
            data-testid="button-add-grade"
          >
            <Plus size={14} />
          </Button>
        </div>
      </div>
    </div>
  );
}

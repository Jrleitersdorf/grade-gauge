import React, { useState } from "react";
import { Plus, Trash2, Settings, GripVertical } from "lucide-react";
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
  onAddGrade: () => Promise<GradeItem | null>;
  onDeleteGrade: (gradeId: string) => Promise<void>;
}

export function CategoryRow({ 
  category, 
  onUpdate, 
  onDelete,
  onAddGrade,
  onDeleteGrade,
}: CategoryRowProps) {
  const [showSettings, setShowSettings] = useState(false);
  const [isAddingGrade, setIsAddingGrade] = useState(false);
  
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
  
  const handleAddGrade = async () => {
    if (isAddingGrade) return;
    setIsAddingGrade(true);
    try {
      await onAddGrade();
    } finally {
      setIsAddingGrade(false);
    }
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
    
    gradesWithPercentage.sort((a, b) => a.percentage - b.percentage);
    
    const droppedIds = new Set<string>();
    const effectiveDropCount = Math.min(dropCount, category.grades.length - 1);
    for (let i = 0; i < effectiveDropCount; i++) {
      droppedIds.add(gradesWithPercentage[i].id);
    }
    
    return droppedIds;
  };

  const autoDroppedIds = getAutoDroppedGradeIds();

  return (
    <motion.div 
      ref={setNodeRef}
      style={style}
      className={cn(
        "bg-background rounded-lg border border-border p-3 md:p-4 relative",
        isDragging && "shadow-lg ring-2 ring-primary/20"
      )}
    >
      <div className="flex flex-col md:flex-row md:items-center gap-4">
        <div 
          className="hidden md:flex cursor-grab active:cursor-grabbing touch-none p-1 -ml-2 text-muted-foreground/50 hover:text-muted-foreground"
          {...attributes}
          {...listeners}
        >
          <GripVertical size={16} />
        </div>
        
        <div className="flex items-center gap-2 flex-1">
          <Input
            value={category.name}
            onChange={(e) => onUpdate({ ...category, name: e.target.value })}
            className="font-medium bg-transparent border-transparent hover:border-border focus:border-input w-full md:w-48"
            placeholder="Category Name"
            data-testid="input-category-name"
          />
        </div>
        
        <div className="flex items-center gap-2 md:gap-3">
          <div className="flex items-center gap-1">
            <Input
              type="number"
              value={category.weight}
              onChange={(e) => onUpdate({ ...category, weight: Number(e.target.value) || 0 })}
              className="w-16 text-center font-mono bg-transparent border-transparent hover:border-border focus:border-input"
              min={0}
              max={100}
              data-testid="input-category-weight"
            />
            <span className="text-muted-foreground text-sm">%</span>
          </div>
          
          <div className={cn(
            "text-lg font-mono font-bold w-20 text-right px-2 py-1 rounded",
            average >= 90 ? "text-emerald-600" :
            average >= 80 ? "text-blue-600" :
            average >= 70 ? "text-yellow-600" :
            average >= 60 ? "text-orange-600" :
            "text-destructive"
          )} data-testid="text-category-average">
            {average.toFixed(1)}%
          </div>
          
          <Popover open={showSettings} onOpenChange={setShowSettings}>
            <PopoverTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                className={cn(
                  "h-8 w-8 shrink-0",
                  hasDropSettings && "text-primary"
                )}
                data-testid="button-category-settings"
              >
                <Settings size={14} />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64" align="end">
              <div className="space-y-4">
                <div className="font-medium text-sm">Category Settings</div>
                
                <div className="space-y-2">
                  <Label htmlFor="drop-count" className="text-xs text-muted-foreground">
                    Drop lowest grades
                  </Label>
                  <Input
                    id="drop-count"
                    type="number"
                    value={dropCount}
                    onChange={(e) => onUpdate({ 
                      ...category, 
                      dropCount: Math.max(0, Number(e.target.value) || 0),
                      useManualExclusion: false,
                    })}
                    className="h-8"
                    min={0}
                    max={category.grades.length > 0 ? category.grades.length - 1 : 0}
                    data-testid="input-drop-count"
                    disabled={useManualExclusion}
                  />
                  <p className="text-xs text-muted-foreground">
                    Automatically drops the lowest N grades from the average.
                  </p>
                </div>
                
                <div className="flex items-center justify-between">
                  <Label htmlFor="manual-mode" className="text-xs text-muted-foreground">
                    Manual selection
                  </Label>
                  <Switch
                    id="manual-mode"
                    checked={useManualExclusion}
                    onCheckedChange={(checked) => onUpdate({ 
                      ...category, 
                      useManualExclusion: checked,
                      dropCount: checked ? 0 : dropCount,
                    })}
                    data-testid="switch-manual-exclusion"
                  />
                </div>
                {useManualExclusion && (
                  <p className="text-xs text-muted-foreground">
                    Click the eye icon on any grade to exclude it.
                  </p>
                )}
              </div>
            </PopoverContent>
          </Popover>
          
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onDelete}
            className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
            data-testid="button-delete-category"
          >
            <Trash2 size={14} />
          </Button>
        </div>
      </div>
      
      <div className="mt-3 pt-3 border-t border-border/50">
        <div className="flex flex-wrap gap-2 items-center">
          <AnimatePresence mode="popLayout">
            {category.grades.map((grade) => (
              <motion.div
                key={grade.id}
                layout
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
              >
                <GradeInput
                  value={grade.value}
                  max={grade.max}
                  excluded={grade.excluded}
                  autoDropped={autoDroppedIds.has(grade.id)}
                  onChange={(value, max) => updateGrade(grade.id, value, max)}
                  onDelete={() => onDeleteGrade(grade.id)}
                  onToggleExclude={useManualExclusion ? () => toggleGradeExclusion(grade.id) : undefined}
                />
              </motion.div>
            ))}
          </AnimatePresence>
          
          <Button
            onClick={handleAddGrade}
            variant="outline"
            size="icon"
            className="h-10 w-10 rounded-lg border-dashed shrink-0"
            data-testid="button-add-grade"
            disabled={isAddingGrade}
          >
            <Plus size={16} />
          </Button>
        </div>
        
        {hasDropSettings && excludedCount > 0 && (
          <div className="mt-2 text-xs text-muted-foreground flex items-center gap-1">
            <span className="text-amber-600 dark:text-amber-400 font-medium">
              {excludedCount} grade{excludedCount !== 1 ? 's' : ''} excluded
            </span>
            <span>from average</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}

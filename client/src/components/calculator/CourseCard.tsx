import React, { useState } from "react";
import {
  Plus,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  Calculator,
  Settings2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { CategoryRow } from "./CategoryRow";
import { GradeScaleSettings } from "./GradeScaleSettings";
import { TargetGradeCalculator } from "./TargetGradeCalculator";
import {
  CourseData,
  GradeCategoryData,
  GradeItem,
  DEFAULT_GRADE_SCALE,
} from "./types";
import { calculateNormalizedGrade } from "@/lib/grade-math";
import { cn } from "@/lib/utils";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";

interface CourseCardProps {
  course: CourseData;
  onUpdate: (course: CourseData) => void;
  onDelete: () => void;
  onAddCategory: () => Promise<GradeCategoryData | null>;
  onDeleteCategory: (categoryId: string) => Promise<void>;
  onAddGrade: (categoryId: string) => Promise<GradeItem | null>;
  onDeleteGrade: (gradeId: string) => Promise<void>;
}

export function CourseCard({
  course,
  onUpdate,
  onDelete,
  onAddCategory,
  onDeleteCategory,
  onAddGrade,
  onDeleteGrade,
}: CourseCardProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [isAddingCategory, setIsAddingCategory] = useState(false);

  const pointerSensor = useSensor(PointerSensor, {
    activationConstraint: {
      distance: 8,
    },
  });
  const keyboardSensor = useSensor(KeyboardSensor, {
    coordinateGetter: sortableKeyboardCoordinates,
  });
  const sensors = useSensors(pointerSensor, keyboardSensor);

  const gradeScale = course.gradeScale || DEFAULT_GRADE_SCALE;
  const totalWeight = course.categories.reduce(
    (acc, cat) => acc + cat.weight,
    0,
  );
  const normalizedGrade = calculateNormalizedGrade(course.categories);

  const handleAddCategory = async () => {
    if (isAddingCategory) return;
    setIsAddingCategory(true);
    try {
      await onAddCategory();
    } finally {
      setIsAddingCategory(false);
    }
  };

  const updateCategory = (index: number, updatedCat: GradeCategoryData) => {
    const newCategories = [...course.categories];
    newCategories[index] = updatedCat;
    onUpdate({ ...course, categories: newCategories });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = course.categories.findIndex(
        (cat) => cat.id === active.id,
      );
      const newIndex = course.categories.findIndex((cat) => cat.id === over.id);

      const newCategories = arrayMove(course.categories, oldIndex, newIndex);
      onUpdate({ ...course, categories: newCategories });
    }
  };

  const getLetterGrade = (score: number) => {
    const sortedScale = [...gradeScale].sort((a, b) => b.min - a.min);
    const match = sortedScale.find((threshold) => score >= threshold.min);
    return match ? match.grade : "F";
  };

  const currentLetter = getLetterGrade(normalizedGrade);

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
    <div className="bg-card rounded-xl shadow-sm border border-border overflow-visible transition-all duration-200">
      {/* Course Header */}
      <div className="p-4 md:p-6 flex flex-col md:flex-row md:items-start gap-4">
        <div className="flex items-start justify-between w-full md:w-auto">
          <div className="pt-1 flex items-center gap-3 md:block">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
              <GraduationCap size={20} />
            </div>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsExpanded(!isExpanded)}
            className="md:hidden -mr-2"
          >
            {isExpanded ? <ChevronUp /> : <ChevronDown />}
          </Button>
        </div>

        <div className="flex-1 w-full">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 md:mb-2 gap-2">
            <Input
              value={course.name}
              onChange={(e) => onUpdate({ ...course, name: e.target.value })}
              className="text-xl md:text-2xl font-serif font-bold bg-transparent border-transparent hover:border-border focus:border-input px-2 -ml-2 w-full max-w-md h-auto py-1"
              placeholder="Course Name"
              data-testid="input-course-name"
            />

            <div className="flex items-center justify-between md:justify-end gap-4 md:text-right border-t md:border-t-0 border-border/50 pt-2 md:pt-0">
              <div className="md:hidden text-sm font-medium text-muted-foreground">
                Current Grade
              </div>
              <div className="text-right">
                <div
                  className={cn(
                    "text-3xl md:text-4xl font-mono font-bold tracking-tight",
                    getGradeColor(currentLetter),
                  )}
                  data-testid="text-course-grade"
                >
                  {normalizedGrade.toFixed(1)}%
                </div>
                <div className="text-sm font-medium text-muted-foreground flex items-center justify-end gap-1">
                  Grade: {currentLetter}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 text-sm text-muted-foreground mb-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Calculator size={14} />
                <span>{course.categories.length} Categories</span>
              </div>
              <div
                className={cn(
                  "flex items-center gap-1",
                  totalWeight !== 100
                    ? "text-amber-500 font-medium"
                    : "text-emerald-600",
                )}
              >
                <span>Weight: {totalWeight}%</span>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <div className="flex-1 md:flex-none">
                <TargetGradeCalculator categories={course.categories} />
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0"
                onClick={() => setShowSettings(true)}
                data-testid="button-course-settings"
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
          className="mt-1 hidden md:flex"
          data-testid="button-toggle-course"
        >
          {isExpanded ? <ChevronUp /> : <ChevronDown />}
        </Button>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="border-t border-border bg-muted/10">
          <div className="p-4 md:p-6 space-y-4">
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={course.categories.map((cat) => cat.id)}
                strategy={verticalListSortingStrategy}
              >
                {course.categories.map((cat, index) => (
                  <CategoryRow
                    key={cat.id}
                    category={cat}
                    onUpdate={(updated) => updateCategory(index, updated)}
                    onDelete={() => onDeleteCategory(cat.id)}
                    onAddGrade={() => onAddGrade(cat.id)}
                    onDeleteGrade={onDeleteGrade}
                    gradeScale={gradeScale}
                    allowLetterGrades={course.allowLetterGrades !== false}
                  />
                ))}
              </SortableContext>
            </DndContext>

            <div className="pt-4 flex flex-col-reverse md:flex-row justify-between items-center gap-4">
              <Button
                onClick={onDelete}
                variant="ghost"
                className="text-destructive hover:text-destructive hover:bg-destructive/10 w-full md:w-auto"
                data-testid="button-delete-course"
              >
                Delete Course
              </Button>

              <Button
                onClick={handleAddCategory}
                variant="outline"
                className="gap-2 border-dashed w-full md:w-auto"
                data-testid="button-add-category"
                disabled={isAddingCategory}
              >
                <Plus size={16} />
                Add Grading Category
              </Button>
            </div>
          </div>
        </div>
      )}

      <GradeScaleSettings
        open={showSettings}
        onOpenChange={setShowSettings}
        scale={gradeScale}
        onUpdate={(newScale) => onUpdate({ ...course, gradeScale: newScale })}
        allowLetterGrades={course.allowLetterGrades !== false}
        onAllowLetterGradesChange={(allow) =>
          onUpdate({ ...course, allowLetterGrades: allow })
        }
      />
    </div>
  );
}

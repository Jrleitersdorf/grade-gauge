import React, { useState, useMemo } from "react";
import { Target, Calculator } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { GradeCategoryData } from "./types";
import {
  calculateRequiredScore,
  calculateCourseCurrentGrade,
} from "@/lib/grade-math";
import { cn } from "@/lib/utils";

interface TargetGradeCalculatorProps {
  categories: GradeCategoryData[];
}

export function TargetGradeCalculator({
  categories,
}: TargetGradeCalculatorProps) {
  const [targetPercent, setTargetPercent] = useState<number>(90);

  const { requiredScore, remainingWeight, isImpossible, isAchieved } =
    calculateRequiredScore(categories, targetPercent);

  const { weightedSum, gradedWeight } = calculateCourseCurrentGrade(categories);

  const maxAchievable = useMemo(() => {
    if (remainingWeight <= 0) {
      return gradedWeight > 0 ? (weightedSum / gradedWeight) * 100 : 0;
    }
    return weightedSum + remainingWeight;
  }, [weightedSum, remainingWeight, gradedWeight]);

  const currentGrade =
    gradedWeight > 0 ? (weightedSum / gradedWeight) * 100 : 0;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 text-primary border-primary/20 hover:bg-primary/5"
          data-testid="button-target-calculator"
        >
          <Calculator size={14} />
          What do I need?
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0 overflow-hidden" align="end">
        <div className="bg-primary/5 p-4 border-b border-border">
          <h4 className="font-serif font-bold text-lg flex items-center gap-2 text-primary">
            <Target size={18} />
            Target Grade Calculator
          </h4>
          <p className="text-xs text-muted-foreground mt-1">
            {remainingWeight > 0
              ? `Calculate what you need on the remaining ${remainingWeight.toFixed(0)}% of your course.`
              : "All grades are entered."}
          </p>
        </div>

        <div className="p-4 space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-muted-foreground uppercase">
                I want to get:
              </label>
              <span
                className="text-2xl font-mono font-bold text-primary"
                data-testid="text-target-percent"
              >
                {targetPercent}%
              </span>
            </div>

            <Slider
              value={[targetPercent]}
              onValueChange={(value) => setTargetPercent(value[0])}
              min={0}
              max={100}
              step={1}
              className="w-full"
              data-testid="slider-target-percent"
            />

            <div className="flex justify-between text-xs text-muted-foreground">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
          </div>

          <div className="bg-muted/30 rounded-lg p-4 text-center border border-border/50">
            {remainingWeight <= 0 ? (
              <div className="text-sm text-muted-foreground">
                All grades are in! Your final grade is{" "}
                <span className="font-bold text-primary">
                  {currentGrade.toFixed(1)}%
                </span>
              </div>
            ) : (
              <>
                <div className="text-sm text-muted-foreground mb-1">
                  You need to average
                </div>
                <div
                  className={cn(
                    "text-4xl font-mono font-bold tracking-tight py-2",
                    isImpossible
                      ? "text-destructive"
                      : isAchieved
                        ? "text-emerald-600"
                        : "text-primary",
                  )}
                  data-testid="text-required-score"
                >
                  {isAchieved ? "0%" : `${requiredScore.toFixed(1)}%`}
                </div>
                <div className="text-xs text-muted-foreground">
                  on your remaining assignments
                </div>

                {isImpossible && (
                  <div
                    className="mt-2 text-xs text-destructive font-medium bg-destructive/10 px-2 py-1 rounded"
                    data-testid="warning-impossible"
                  >
                    Not possible - would need &gt; 100%
                  </div>
                )}
                {isAchieved && (
                  <div
                    className="mt-2 text-xs text-emerald-600 font-medium bg-emerald-100 dark:bg-emerald-900/30 px-2 py-1 rounded"
                    data-testid="status-achieved"
                  >
                    You've already secured this!
                  </div>
                )}
              </>
            )}
          </div>

          {remainingWeight > 0 && (
            <div className="text-xs text-muted-foreground bg-muted/20 rounded p-2 text-center border border-border/30">
              <span className="font-medium">Max possible:</span>{" "}
              <span
                className="font-mono font-bold text-foreground"
                data-testid="text-max-achievable"
              >
                {maxAchievable.toFixed(1)}%
              </span>
              <span className="text-muted-foreground/70">
                {" "}
                (if you get 100% on remaining)
              </span>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

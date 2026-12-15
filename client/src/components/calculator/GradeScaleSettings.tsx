import React from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { GradeThreshold, DEFAULT_GRADE_SCALE } from "./types";

interface GradeScaleSettingsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  scale: GradeThreshold[];
  onUpdate: (scale: GradeThreshold[]) => void;
  allowLetterGrades?: boolean;
  onAllowLetterGradesChange?: (allow: boolean) => void;
}

export function GradeScaleSettings({
  open,
  onOpenChange,
  scale,
  onUpdate,
  allowLetterGrades = true,
  onAllowLetterGradesChange,
}: GradeScaleSettingsProps) {
  const handleChange = (
    index: number,
    field: keyof GradeThreshold,
    value: string | number,
  ) => {
    const newScale = [...scale];
    newScale[index] = { ...newScale[index], [field]: value };
    // Sort by min value descending to keep logic working
    // newScale.sort((a, b) => b.min - a.min); // Actually, let's not auto-sort while typing, it's annoying.
    onUpdate(newScale);
  };

  const resetToDefault = () => {
    onUpdate([...DEFAULT_GRADE_SCALE]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">
            Grade Thresholds
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Toggle for letter grade input */}
          {onAllowLetterGradesChange && (
            <div className="flex items-center justify-between pb-3 border-b">
              <div>
                <Label htmlFor="allow-letters" className="text-sm font-medium">
                  Allow letter grade input
                </Label>
                <p className="text-xs text-muted-foreground mt-1">
                  When enabled, you can type letters like "A" or "B+" as grades
                </p>
              </div>
              <Switch
                id="allow-letters"
                checked={allowLetterGrades}
                onCheckedChange={onAllowLetterGradesChange}
                data-testid="switch-allow-letter-grades"
              />
            </div>
          )}

          <div className="flex items-center justify-between text-sm text-muted-foreground pb-2 border-b">
            <span>Letter Grade</span>
            <span>Minimum %</span>
          </div>

          <div className="space-y-2">
            {scale.map((threshold, index) => (
              <div key={index} className="flex items-center gap-4">
                <Input
                  value={threshold.grade}
                  onChange={(e) => handleChange(index, "grade", e.target.value)}
                  className="w-24 font-bold text-center"
                />
                <div className="flex-1 flex items-center gap-2">
                  <span className="text-muted-foreground text-sm">≥</span>
                  <Input
                    type="number"
                    value={threshold.min}
                    onChange={(e) =>
                      handleChange(
                        index,
                        "min",
                        parseFloat(e.target.value) || 0,
                      )
                    }
                    className="flex-1 font-mono"
                  />
                  <span className="text-muted-foreground text-sm">%</span>
                </div>
              </div>
            ))}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={resetToDefault}
            className="w-full mt-4 gap-2"
          >
            <RotateCcw size={14} />
            Reset to Default Scale
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

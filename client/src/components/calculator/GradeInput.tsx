import React, { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { EyeOff, TrendingDown } from "lucide-react";
import { GradeThreshold, DEFAULT_GRADE_SCALE } from "./types";

interface GradeInputProps {
  value: number | null;
  max: number;
  displayValue?: string; // Original input (e.g., "A", "9.5")
  onChange: (value: number | null, max: number, displayValue?: string) => void;
  onDelete?: () => void;
  excluded?: boolean;
  autoDropped?: boolean;
  onToggleExclude?: () => void;
  autoFocus?: boolean;
  gradeScale?: GradeThreshold[];
  allowLetterGrades?: boolean;
  className?: string;
}

// Use displayValue if it exists (for letter grades), otherwise show the number.
function formatGrade(
  value: number | null,
  max: number,
  displayValue?: string,
): string {
  if (displayValue) return displayValue;
  if (value === null) return "";
  if (max === 100) return value.toString();
  return `${value}/${max}`;
}

export function GradeInput({
  value,
  max,
  displayValue,
  onChange,
  onDelete,
  excluded = false,
  autoDropped = false,
  onToggleExclude,
  autoFocus = false,
  gradeScale = DEFAULT_GRADE_SCALE,
  allowLetterGrades = true,
  className,
}: GradeInputProps) {
  const [inputValue, setInputValue] = useState(() =>
    formatGrade(value, max, displayValue),
  );
  const [hasError, setHasError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Reset the text box whenever the grade changes from outside. Done during
  // render rather than in an effect, as the React docs recommend for state
  // derived from props: https://react.dev/learn/you-might-not-need-an-effect
  const [prevProps, setPrevProps] = useState({ value, max, displayValue });
  if (
    !Object.is(prevProps.value, value) ||
    !Object.is(prevProps.max, max) ||
    prevProps.displayValue !== displayValue
  ) {
    setPrevProps({ value, max, displayValue });
    setInputValue(formatGrade(value, max, displayValue));
  }

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  const parseLetterGrade = (
    input: string,
  ): { value: number; letter: string } | null => {
    const upperInput = input.toUpperCase().trim();
    const threshold = gradeScale.find(
      (t) => t.grade.toUpperCase() === upperInput,
    );
    if (threshold) {
      return { value: threshold.min, letter: threshold.grade };
    }
    return null;
  };

  const isLetterInput = (input: string): boolean => {
    const trimmed = input.trim();
    // Check if it starts with a letter (not a number)
    return /^[a-zA-Z]/.test(trimmed);
  };

  const handleBlur = () => {
    setHasError(false);

    if (inputValue.trim() === "") {
      onChange(null, max === 0 ? 100 : max, undefined);
      setInputValue("");
      return;
    }

    // Check if it's a letter grade attempt
    if (isLetterInput(inputValue)) {
      // If letter grades are disabled, show error
      if (!allowLetterGrades) {
        setHasError(true);
        return;
      }

      const letterGradeResult = parseLetterGrade(inputValue);
      if (letterGradeResult !== null) {
        // Store the letter as displayValue, numeric value for calculations
        onChange(letterGradeResult.value, 100, letterGradeResult.letter);
        setInputValue(letterGradeResult.letter);
        return;
      } else {
        // Invalid letter grade
        setHasError(true);
        return;
      }
    }

    // Parse numeric input
    const parts = inputValue.split("/");
    const newValue = parseFloat(parts[0]);
    let newMax =
      parts.length > 1 ? parseFloat(parts[1]) : max === 0 ? 100 : max;

    if (isNaN(newValue)) {
      onChange(null, newMax, undefined);
      setInputValue("");
      return;
    }
    if (isNaN(newMax) || newMax === 0) newMax = 100;

    // For numeric values, store the display format if it's a decimal or fraction
    const displayStr =
      newMax === 100 ? newValue.toString() : `${newValue}/${newMax}`;
    onChange(newValue, newMax, displayStr);
    setInputValue(displayStr);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      (e.target as HTMLInputElement).blur();
    }
    if (e.key === "Backspace" && inputValue === "" && onDelete) {
      onDelete();
    }
  };

  const handleClick = () => {
    if (onToggleExclude) {
      onToggleExclude();
    }
  };

  return (
    <div className={cn("relative w-20 group", className)}>
      <Input
        ref={inputRef}
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        className={cn(
          "h-9 text-center px-1 font-mono text-sm bg-background/50 hover:bg-background focus:bg-background transition-colors border-dashed focus:border-solid placeholder:text-muted-foreground/30",
          excluded && "opacity-50 line-through bg-muted/30",
          autoDropped &&
            "opacity-60 bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/50",
          hasError &&
            "border-destructive border-solid bg-destructive/10 text-destructive",
        )}
        placeholder="-"
        data-testid="input-grade-value"
      />

      {/* Auto-dropped indicator (only when NOT in manual mode) */}
      {autoDropped && !onToggleExclude && (
        <div
          className="absolute -top-2 -left-2 w-5 h-5 rounded-full flex items-center justify-center bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-400 z-10"
          title="This grade is being dropped (lowest)"
          data-testid="indicator-auto-dropped"
        >
          <TrendingDown size={10} />
        </div>
      )}

      {/* Exclude toggle button (only in manual mode) */}
      {onToggleExclude && (
        <button
          onClick={handleClick}
          className={cn(
            "absolute -top-2 -left-2 w-5 h-5 rounded-full flex items-center justify-center text-[10px] transition-all z-10",
            excluded
              ? "bg-primary text-primary-foreground"
              : "bg-muted/70 text-muted-foreground hover:bg-muted",
          )}
          tabIndex={-1}
          title={excluded ? "Include in average" : "Exclude from average"}
          data-testid="button-toggle-exclude"
        >
          <EyeOff size={10} />
        </button>
      )}

      {/* Delete button */}
      {onDelete && (
        <button
          onClick={onDelete}
          className="absolute -top-2 -right-2 w-4 h-4 bg-destructive text-destructive-foreground rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-[10px]"
          tabIndex={-1}
          data-testid="button-delete-grade"
        >
          ×
        </button>
      )}
    </div>
  );
}

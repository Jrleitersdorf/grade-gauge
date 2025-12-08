import React, { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface GradeInputProps {
  value: number;
  max: number;
  onChange: (value: number, max: number) => void;
  onDelete?: () => void;
  className?: string;
}

export function GradeInput({ value, max, onChange, onDelete, className }: GradeInputProps) {
  const [inputValue, setInputValue] = useState("");

  // Initialize display value from props
  useEffect(() => {
    if (max === 100) {
      setInputValue(value.toString());
    } else {
      setInputValue(`${value}/${max}`);
    }
  }, [value, max]);

  const handleBlur = () => {
    // Parse the input string
    const parts = inputValue.split("/");
    let newValue = parseFloat(parts[0]);
    let newMax = parts.length > 1 ? parseFloat(parts[1]) : 100;

    if (isNaN(newValue)) newValue = 0;
    if (isNaN(newMax) || newMax === 0) newMax = 100;

    onChange(newValue, newMax);
    
    // Format display
    if (newMax === 100) {
      setInputValue(newValue.toString());
    } else {
      setInputValue(`${newValue}/${newMax}`);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      (e.target as HTMLInputElement).blur();
    }
    if (e.key === "Backspace" && inputValue === "" && onDelete) {
      onDelete();
    }
  };

  return (
    <div className={cn("relative w-20 group", className)}>
      <Input
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        className="h-9 text-center px-1 font-mono text-sm bg-background/50 hover:bg-background focus:bg-background transition-colors border-dashed focus:border-solid"
        placeholder="-"
        data-testid="input-grade-value"
      />
      {onDelete && (
        <button
          onClick={onDelete}
          className="absolute -top-2 -right-2 w-4 h-4 bg-destructive text-destructive-foreground rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-[10px]"
          tabIndex={-1}
        >
          ×
        </button>
      )}
    </div>
  );
}

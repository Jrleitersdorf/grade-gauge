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
    // If value is 0 and we haven't touched it yet, keep it empty for nicer UX
    // But if max isn't 100, we might want to show "0/50"
    // The request was specifically "starts with zero and it doesn't go away"
    // So if value is 0, let's just show empty string
    if (value === 0 && max === 100) {
      setInputValue("");
    } else if (max === 100) {
      setInputValue(value.toString());
    } else {
      setInputValue(`${value}/${max}`);
    }
  }, [value, max]);

  const handleBlur = () => {
    if (inputValue === "") {
        // If left empty, treat as 0? Or just leave as empty/0 but don't force display "0"
        // Let's default to 0 for calculation but keep display clean
        onChange(0, max === 0 ? 100 : max);
        setInputValue(""); 
        return;
    }

    // Parse the input string
    const parts = inputValue.split("/");
    let newValue = parseFloat(parts[0]);
    let newMax = parts.length > 1 ? parseFloat(parts[1]) : (max === 0 ? 100 : max);

    if (isNaN(newValue)) newValue = 0;
    if (isNaN(newMax) || newMax === 0) newMax = 100;

    onChange(newValue, newMax);
    
    // Format display
    if (newValue === 0 && newMax === 100) {
        setInputValue("");
    } else if (newMax === 100) {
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
        className="h-9 text-center px-1 font-mono text-sm bg-background/50 hover:bg-background focus:bg-background transition-colors border-dashed focus:border-solid placeholder:text-muted-foreground/30"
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

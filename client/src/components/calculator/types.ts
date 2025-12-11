export type GradeItem = {
  id: string;
  value: number | null; // null means empty (not entered yet), 0 means actual zero
  max: number;
  displayValue?: string; // Original input (e.g., "A", "9.5") for letter grades
  excluded?: boolean; // Manual exclusion flag
};

export type GradeCategoryData = {
  id: string;
  name: string;
  weight: number;
  dropCount?: number; // Optional number of lowest grades to drop
  useManualExclusion?: boolean; // If true, use excluded flags instead of dropCount
  grades: GradeItem[];
};

export type GradeThreshold = {
  grade: string;
  min: number;
};

export const DEFAULT_GRADE_SCALE: GradeThreshold[] = [
  { grade: "A", min: 93 },
  { grade: "A-", min: 90 },
  { grade: "B+", min: 87 },
  { grade: "B", min: 83 },
  { grade: "B-", min: 80 },
  { grade: "C+", min: 77 },
  { grade: "C", min: 73 },
  { grade: "C-", min: 70 },
  { grade: "D", min: 60 },
  { grade: "F", min: 0 },
];

export type CourseData = {
  id: string;
  name: string;
  categories: GradeCategoryData[];
  gradeScale: GradeThreshold[];
  allowLetterGrades?: boolean; // If false, letter grade input is disabled
};

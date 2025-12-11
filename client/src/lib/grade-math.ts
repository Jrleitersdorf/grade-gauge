import { GradeCategoryData, GradeItem, GradeThreshold } from "../components/calculator/types";

// --- Pure Math Functions ---

/**
 * Calculates the average score for a single category (e.g., "Homework")
 * based on all grades entered in that category.
 * Supports dropping the lowest N grades OR manual exclusion.
 */
export function calculateCategoryAverage(
  grades: GradeItem[], 
  dropCount: number = 0, 
  useManualExclusion: boolean = false
): number {
  // Filter out grades with null values (empty/not entered yet)
  const enteredGrades = grades.filter(g => g.value !== null);
  
  if (enteredGrades.length === 0) return 0;
  
  // Calculate percentage for each grade to compare them fairly (e.g. 4/5 vs 80/100)
  const gradesWithPercentage = enteredGrades.map(g => {
    const max = g.max === 0 ? 100 : g.max;
    const value = g.value as number; // Safe because we filtered nulls
    return {
      ...g,
      value,
      percentage: (value / max) * 100,
      actualMax: max
    };
  });

  let validGrades: typeof gradesWithPercentage;

  if (useManualExclusion) {
    // Filter out manually excluded grades
    validGrades = gradesWithPercentage.filter(g => !g.excluded);
  } else {
    // Sort by percentage ascending (lowest first) and drop lowest N
    gradesWithPercentage.sort((a, b) => a.percentage - b.percentage);
    validGrades = gradesWithPercentage.slice(dropCount);
  }

  if (validGrades.length === 0) {
    return 0;
  }
  
  const sum = validGrades.reduce((acc, grade) => {
    return acc + (grade.value / grade.actualMax);
  }, 0);

  // Return percentage (0.95 -> 95)
  return (sum / validGrades.length) * 100;
}

/**
 * Calculates the current weighted grade for a course based ONLY on graded categories.
 * Returns the raw weighted sum and the total weight that has been graded so far.
 */
export function calculateCourseCurrentGrade(categories: GradeCategoryData[]) {
  let weightedSum = 0;
  let gradedWeight = 0;

  for (const cat of categories) {
    if (cat.grades.length > 0) {
      const catAvg = calculateCategoryAverage(
        cat.grades, 
        cat.dropCount || 0, 
        cat.useManualExclusion || false
      );
      weightedSum += (catAvg / 100) * cat.weight;
      gradedWeight += cat.weight;
    }
  }

  return { weightedSum, gradedWeight };
}

/**
 * Calculates the "Normalized Grade" - i.e., what is your current grade
 * considering only the work you've turned in?
 * If you have 100% on Homework (20% weight) and nothing else, your grade is 100%, not 20%.
 */
export function calculateNormalizedGrade(categories: GradeCategoryData[]): number {
  const { weightedSum, gradedWeight } = calculateCourseCurrentGrade(categories);
  
  if (gradedWeight === 0) return 0;
  
  return (weightedSum / gradedWeight) * 100; // (19 / 20) * 100 = 95%
}

/**
 * Calculates the score needed on remaining weight to achieve a target grade.
 */
export function calculateRequiredScore(
  categories: GradeCategoryData[],
  targetThreshold: number
): { requiredScore: number; remainingWeight: number; isImpossible: boolean; isAchieved: boolean } {
  const totalWeight = categories.reduce((acc, cat) => acc + cat.weight, 0);
  const { weightedSum, gradedWeight } = calculateCourseCurrentGrade(categories);
  const remainingWeight = totalWeight - gradedWeight;

  if (remainingWeight <= 0) {
    // No remaining weight
    const finalGrade = calculateNormalizedGrade(categories);
    return {
      requiredScore: 0,
      remainingWeight: 0,
      isImpossible: finalGrade < targetThreshold,
      isAchieved: finalGrade >= targetThreshold
    };
  }

  // Formula:
  // (CurrentPoints + (RequiredScore/100 * RemainingWeight)) = TargetThreshold
  // (RequiredScore/100 * RemainingWeight) = TargetThreshold - CurrentPoints
  // RequiredScore/100 = (TargetThreshold - CurrentPoints) / RemainingWeight
  // RequiredScore = ((TargetThreshold - CurrentPoints) / RemainingWeight) * 100

  // CurrentPoints here is actually weightedSum (e.g. 19 points out of 20)
  // TargetThreshold is e.g. 93 points out of 100 (assuming total weight is 100)
  
  // NOTE: If total weight of course is NOT 100 (e.g. user only entered 80% worth of categories),
  // this math assumes the target is based on the TOTAL course weight being 100 eventually.
  // Or should it be based on the sum of current categories?
  // Let's assume user enters categories summing to 100. 
  // If they sum to 80, "A" (93%) might be impossible if we treat it as raw points.
  // Standard app behavior: Treat target as percentage of TOTAL AVAILABLE WEIGHT.
  
  const currentPoints = weightedSum; // 19
  // If total weight is not 100, we should probably normalize?
  // But usually grading scales are absolute (93/100 points).
  // Let's stick to raw points logic assuming 100% total weight is the goal.

  const requiredScore = ((targetThreshold - currentPoints) / remainingWeight) * 100;
  
  return {
    requiredScore,
    remainingWeight,
    isImpossible: requiredScore > 100, // Hard cap (unless extra credit)
    isAchieved: requiredScore <= 0
  };
}

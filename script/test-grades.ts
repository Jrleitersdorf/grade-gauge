import {
  calculateCategoryAverage,
  calculateNormalizedGrade,
  calculateRequiredScore,
} from "../client/src/lib/grade-math";
import {
  GradeCategoryData,
  GradeItem,
} from "../client/src/components/calculator/types";

function runTests() {
  console.log("Starting Grade Calculator Tests...");

  // --- Test 1: Basic Category Average ---
  console.log("\nTest 1: Basic Category Average");
  const grades1: GradeItem[] = [
    { id: "1", value: 90, max: 100 },
    { id: "2", value: 45, max: 50 }, // 90%
  ];
  const avg1 = calculateCategoryAverage(grades1);
  assert(avg1 === 90, `Expected 90, got ${avg1}`);
  console.log("PASS: 90% average calculated correctly");

  // --- Test 2: Weighted Course Grade ---
  console.log("\nTest 2: Weighted Course Grade");
  const categories2: GradeCategoryData[] = [
    {
      id: "1",
      name: "HW",
      weight: 50,
      grades: [{ id: "1", value: 100, max: 100 }], // 50 points
    },
    {
      id: "2",
      name: "Exam",
      weight: 50,
      grades: [{ id: "2", value: 50, max: 100 }], // 25 points
    },
  ];
  // Total points: 75
  // Total weight: 100
  // Normalized: 75%
  const normGrade2 = calculateNormalizedGrade(categories2);
  assert(normGrade2 === 75, `Expected 75, got ${normGrade2}`);
  console.log("PASS: 75% course grade calculated correctly");

  // --- Test 3: Partial Course Grade (Normalization) ---
  console.log("\nTest 3: Partial Course Grade (Normalization)");
  const categories3: GradeCategoryData[] = [
    {
      id: "1",
      name: "HW",
      weight: 20,
      grades: [{ id: "1", value: 90, max: 100 }], // 18 points
    },
    {
      id: "2",
      name: "Final",
      weight: 80,
      grades: [], // Not taken yet
    },
  ];
  // Current Points: 18
  // Graded Weight: 20
  // Normalized: (18/20)*100 = 90%
  const normGrade3 = calculateNormalizedGrade(categories3);
  assert(normGrade3 === 90, `Expected 90, got ${normGrade3}`);
  console.log(
    "PASS: 90% current standing calculated correctly (ignoring ungraded Final)",
  );

  // --- Test 4: Target Grade Calculation ---
  console.log("\nTest 4: Target Grade Calculation");
  // Scenario:
  // HW: 20% weight, Grade: 100% (20 points banked)
  // Midterm: 30% weight, Grade: 80% (24 points banked)
  // Total Banked: 44 points
  // Total Weight Graded: 50%
  // Remaining: Final (50% weight)
  // Target: 90 (A-)
  // Needed: 90 - 44 = 46 points
  // 46 points out of 50 weight = 92%

  const categories4: GradeCategoryData[] = [
    {
      id: "1",
      name: "HW",
      weight: 20,
      grades: [{ id: "1", value: 100, max: 100 }],
    },
    {
      id: "2",
      name: "Midterm",
      weight: 30,
      grades: [{ id: "2", value: 80, max: 100 }],
    },
    {
      id: "3",
      name: "Final",
      weight: 50,
      grades: [],
    },
  ];

  const result4 = calculateRequiredScore(categories4, 90);
  assert(
    Math.abs(result4.requiredScore - 92) < 0.01,
    `Expected 92, got ${result4.requiredScore}`,
  );
  assert(
    result4.remainingWeight === 50,
    `Expected 50 remaining, got ${result4.remainingWeight}`,
  );
  console.log("PASS: Target Calculator correctly predicts 92% needed on Final");

  // --- Test 5: Impossible Target ---
  console.log("\nTest 5: Impossible Target");
  // Same scenario but want 100% total
  // Have 44. Need 56 more points.
  // 56 out of 50 weight = 112%
  const result5 = calculateRequiredScore(categories4, 100);
  assert(
    result5.isImpossible === true,
    "Expected target to be marked impossible",
  );
  assert(
    result5.requiredScore > 100,
    `Expected > 100, got ${result5.requiredScore}`,
  );
  console.log("PASS: Impossible target correctly identified");

  // --- Test 6: Zero Division Safety ---
  console.log("\nTest 6: Zero Division Safety");
  const grades6: GradeItem[] = [{ id: "1", value: 10, max: 0 }]; // Should handle 0 max
  const avg6 = calculateCategoryAverage(grades6);
  // Implementation treats max 0 as 100 default?
  // Let's check implementation. Yes: const max = grade.max === 0 ? 100 : grade.max;
  assert(avg6 === 10, `Expected 10 (10/100), got ${avg6}`);
  console.log("PASS: Handled zero max points gracefully");

  console.log("\nAll tests passed successfully!");
}

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`FAIL: ${message}`);
    process.exit(1);
  }
}

runTests();

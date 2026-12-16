import { describe, expect, it } from "vitest";
import type {
  GradeCategoryData,
  GradeItem,
} from "@/components/calculator/types";
import {
  calculateCategoryAverage,
  calculateNormalizedGrade,
  calculateRequiredScore,
} from "./grade-math";

function grade(value: number | null, max = 100, excluded = false): GradeItem {
  return { id: crypto.randomUUID(), value, max, excluded };
}

function category(
  weight: number,
  grades: GradeItem[],
  extra: Partial<GradeCategoryData> = {},
): GradeCategoryData {
  return { id: crypto.randomUUID(), name: "cat", weight, grades, ...extra };
}

describe("calculateCategoryAverage", () => {
  it("averages grades as percentages, whatever their max", () => {
    expect(calculateCategoryAverage([grade(90), grade(45, 50)])).toBeCloseTo(
      90,
    );
  });

  it("ignores grades that haven't been entered yet", () => {
    expect(calculateCategoryAverage([grade(null), grade(80)])).toBeCloseTo(80);
    expect(calculateCategoryAverage([grade(null)])).toBe(0);
    expect(calculateCategoryAverage([])).toBe(0);
  });

  it("treats a max of 0 as out of 100", () => {
    expect(calculateCategoryAverage([grade(10, 0)])).toBeCloseTo(10);
  });

  it("drops the lowest N by percentage", () => {
    expect(
      calculateCategoryAverage([grade(50), grade(90), grade(80)], 1),
    ).toBeCloseTo(85);
    // 4/5 is 80%, so 70/100 is the one dropped.
    expect(calculateCategoryAverage([grade(4, 5), grade(70)], 1)).toBeCloseTo(
      80,
    );
  });

  it("returns 0 when every grade is dropped", () => {
    expect(calculateCategoryAverage([grade(90), grade(80)], 5)).toBe(0);
  });

  it("uses the excluded flags instead of dropCount in manual mode", () => {
    const grades = [grade(100, 100, true), grade(60), grade(80)];
    expect(calculateCategoryAverage(grades, 1, true)).toBeCloseTo(70);
  });
});

describe("calculateNormalizedGrade", () => {
  it("weights each category", () => {
    const categories = [category(50, [grade(100)]), category(50, [grade(50)])];
    expect(calculateNormalizedGrade(categories)).toBeCloseTo(75);
  });

  it("only counts categories that have grades", () => {
    const categories = [category(20, [grade(90)]), category(80, [])];
    expect(calculateNormalizedGrade(categories)).toBeCloseTo(90);
  });

  it("returns 0 with nothing graded", () => {
    expect(calculateNormalizedGrade([category(100, [])])).toBe(0);
  });

  it("applies each category's drop count", () => {
    const categories = [
      category(50, [grade(0), grade(100)], { dropCount: 1 }),
      category(50, [grade(80)]),
    ];
    expect(calculateNormalizedGrade(categories)).toBeCloseTo(90);
  });
});

describe("calculateRequiredScore", () => {
  // HW 20% at 100 and midterm 30% at 80 bank 44 points; the final is 50%.
  const midSemester = [
    category(20, [grade(100)]),
    category(30, [grade(80)]),
    category(50, []),
  ];

  it("finds the score needed on the remaining weight", () => {
    const result = calculateRequiredScore(midSemester, 90);
    expect(result.requiredScore).toBeCloseTo(92);
    expect(result.remainingWeight).toBe(50);
    expect(result.isImpossible).toBe(false);
    expect(result.isAchieved).toBe(false);
  });

  it("flags a target that needs more than 100%", () => {
    const result = calculateRequiredScore(midSemester, 100);
    expect(result.requiredScore).toBeCloseTo(112);
    expect(result.isImpossible).toBe(true);
  });

  it("flags a target already banked", () => {
    const result = calculateRequiredScore(midSemester, 40);
    expect(result.requiredScore).toBeLessThanOrEqual(0);
    expect(result.isAchieved).toBe(true);
    expect(result.isImpossible).toBe(false);
  });

  it("counts exactly 100% as possible and exactly 0 as achieved", () => {
    const needsPerfect = calculateRequiredScore(midSemester, 94);
    expect(needsPerfect.requiredScore).toBeCloseTo(100);
    expect(needsPerfect.isImpossible).toBe(false);

    const alreadyThere = calculateRequiredScore(midSemester, 44);
    expect(alreadyThere.requiredScore).toBeCloseTo(0);
    expect(alreadyThere.isAchieved).toBe(true);
  });

  it("compares the final grade when nothing is left", () => {
    const finished = [category(50, [grade(100)]), category(50, [grade(80)])];

    const missed = calculateRequiredScore(finished, 93);
    expect(missed).toEqual({
      requiredScore: 0,
      remainingWeight: 0,
      isImpossible: true,
      isAchieved: false,
    });

    const made = calculateRequiredScore(finished, 85);
    expect(made.isAchieved).toBe(true);
    expect(made.isImpossible).toBe(false);
  });
});

import { SCORE_DIMENSIONS, type Scores } from "@/types";

export function averageScore(scores: Scores): number {
  const total = SCORE_DIMENSIONS.reduce((sum, { key }) => sum + scores[key], 0);
  return total / SCORE_DIMENSIONS.length;
}

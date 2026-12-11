export const SCORE_DIMENSIONS = [
  { key: "output_quality", label: "Output Quality" },
  { key: "attendance", label: "Attendance" },
  { key: "teamwork", label: "Teamwork" },
] as const;

export type ScoreKey = (typeof SCORE_DIMENSIONS)[number]["key"];
export type Score = 1 | 2 | 3 | 4 | 5;
export type Scores = Record<ScoreKey, Score>;

export type Department = "Engineering" | "Design" | "Product" | "Operations";
export type UserRole = "manager" | "employee";

export interface Person {
  id: string;
  name: string;
  title: string;
  department: Department;
}

export interface Session {
  role: UserRole;
  person: Person;
}

export interface Review extends Scores {
  id: string;
  employee_id: string;
  employee_name: string;
  employee_role: string;
  reviewer_name: string;
  review_month: string;
  comment: string;
  created_at: string;
}

export interface ReviewInsert extends Omit<Review, "id" | "created_at"> {
  created_at?: string;
}

export interface TeamRow {
  employee: Person;
  latest: Review | null;
  reviewedThisMonth: boolean;
}

export type BriefReview = Scores & Pick<Review, "review_month" | "comment">;

export interface DraftCheckRequest {
  action: "check_draft";
  employeeName: string;
  month: string;
  scores: Scores;
  comment: string;
}

export interface BriefRequest {
  action: "brief";
  audience: UserRole;
  employeeName: string;
  reviews: BriefReview[];
}

export type AiRequest = DraftCheckRequest | BriefRequest;

export interface DraftCheckResult {
  scoreMismatch: boolean;
  tooVague: boolean;
  issues: string[];
  suggestedRewrite: string | null;
}

export interface BriefResult {
  brief: string;
}

export interface ApiError {
  error: string;
}

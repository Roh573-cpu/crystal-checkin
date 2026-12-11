import { createClient } from "@supabase/supabase-js";
import type { Review, ReviewInsert } from "@/types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY",
  );
}

const supabase = createClient(url, anonKey);

const UNIQUE_VIOLATION = "23505";

export async function fetchAllReviews(): Promise<Review[]> {
  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .order("review_month", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as Review[];
}

export async function fetchEmployeeReviews(
  employeeId: string,
): Promise<Review[]> {
  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .eq("employee_id", employeeId)
    .order("review_month", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as Review[];
}

export async function insertReview(review: ReviewInsert): Promise<Review> {
  const { data, error } = await supabase
    .from("reviews")
    .insert(review)
    .select()
    .single();
  if (error) {
    throw new Error(
      error.code === UNIQUE_VIOLATION
        ? `${review.employee_name} already has a review for ${review.review_month}.`
        : error.message,
    );
  }
  return data as Review;
}

export async function hasReviews(): Promise<boolean> {
  const { count, error } = await supabase
    .from("reviews")
    .select("id", { count: "exact", head: true });
  if (error) throw new Error(error.message);
  return (count ?? 0) > 0;
}

export async function seedReviews(reviews: ReviewInsert[]): Promise<void> {
  const { error } = await supabase
    .from("reviews")
    .upsert(reviews, {
      onConflict: "employee_id,review_month",
      ignoreDuplicates: true,
    });
  if (error) throw new Error(error.message);
}

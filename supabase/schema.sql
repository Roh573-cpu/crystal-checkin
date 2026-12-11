CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id TEXT NOT NULL,
  employee_name TEXT NOT NULL,
  employee_role TEXT NOT NULL,
  reviewer_name TEXT NOT NULL,
  review_month TEXT NOT NULL,
  output_quality SMALLINT NOT NULL CHECK (output_quality BETWEEN 1 AND 5),
  attendance SMALLINT NOT NULL CHECK (attendance BETWEEN 1 AND 5),
  teamwork SMALLINT NOT NULL CHECK (teamwork BETWEEN 1 AND 5),
  comment TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (employee_id, review_month)
);

CREATE INDEX IF NOT EXISTS reviews_review_month_idx ON reviews (review_month);

-- Mock auth prototype: RLS disabled for anon client access
ALTER TABLE reviews DISABLE ROW LEVEL SECURITY;
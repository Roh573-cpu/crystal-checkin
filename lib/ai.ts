import type {
  AiRequest,
  ApiError,
  BriefRequest,
  BriefResult,
  DraftCheckRequest,
  DraftCheckResult,
} from "@/types";

async function post<T>(body: AiRequest): Promise<T> {
  const res = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const { error } = (await res.json()) as ApiError;
    throw new Error(error);
  }
  return (await res.json()) as T;
}

export function checkDraft(
  req: Omit<DraftCheckRequest, "action">,
): Promise<DraftCheckResult> {
  return post<DraftCheckResult>({ action: "check_draft", ...req });
}

export function fetchBrief(
  req: Omit<BriefRequest, "action">,
): Promise<BriefResult> {
  return post<BriefResult>({ action: "brief", ...req });
}

import { EMPLOYEES, MANAGER } from "@/lib/roster";
import { averageScore } from "@/lib/score";
import { currentMonth, shiftMonth } from "@/lib/utils";
import type { Department, ReviewInsert, Score } from "@/types";

type Band = "high" | "mid" | "low";
type Triple = readonly [Score, Score, Score];

// [output_quality, attendance, teamwork], oldest month first.
const HISTORY: Record<string, readonly Triple[]> = {
  "emp-01": [
    [4, 5, 4],
    [4, 5, 5],
    [5, 5, 4],
    [5, 5, 5],
  ],
  "emp-02": [
    [3, 4, 3],
    [3, 4, 4],
    [4, 4, 4],
    [4, 5, 4],
  ],
  "emp-03": [
    [5, 4, 5],
    [5, 5, 5],
    [5, 5, 5],
    [5, 5, 5],
  ],
  "emp-04": [
    [3, 3, 4],
    [3, 4, 4],
    [4, 4, 4],
  ],
  "emp-05": [
    [4, 4, 4],
    [4, 4, 4],
    [3, 4, 4],
    [4, 4, 5],
  ],
  "emp-06": [
    [4, 3, 3],
    [3, 3, 3],
    [3, 2, 3],
    [2, 3, 3],
  ],
  "emp-07": [
    [4, 4, 3],
    [4, 4, 4],
    [4, 5, 4],
    [4, 5, 4],
  ],
  "emp-08": [
    [4, 4, 5],
    [4, 4, 5],
    [5, 4, 5],
    [5, 4, 5],
  ],
  "emp-09": [
    [4, 5, 4],
    [4, 5, 5],
    [4, 5, 4],
  ],
  "emp-10": [
    [3, 3, 3],
    [3, 4, 3],
    [3, 3, 4],
    [3, 4, 4],
  ],
  "emp-11": [
    [5, 4, 4],
    [5, 4, 5],
    [5, 5, 5],
    [5, 4, 5],
  ],
  "emp-12": [
    [4, 4, 4],
    [4, 4, 3],
    [3, 4, 3],
    [3, 3, 3],
  ],
  "emp-13": [
    [4, 5, 5],
    [5, 5, 5],
    [5, 5, 5],
  ],
  "emp-14": [
    [3, 4, 3],
    [3, 4, 4],
    [4, 4, 4],
    [4, 4, 4],
  ],
  "emp-15": [
    [4, 4, 4],
    [4, 5, 4],
    [4, 5, 5],
    [5, 5, 5],
  ],
  "emp-16": [
    [4, 4, 5],
    [4, 4, 5],
    [4, 4, 4],
    [4, 4, 5],
  ],
  "emp-17": [
    [3, 4, 4],
    [4, 4, 4],
    [4, 4, 5],
  ],
  "emp-18": [
    [2, 4, 3],
    [3, 4, 3],
    [3, 4, 3],
    [3, 5, 4],
  ],
  "emp-19": [
    [3, 4, 4],
    [4, 4, 5],
  ],
  "emp-20": [
    [3, 3, 3],
    [3, 4, 3],
  ],
};

const UNREVIEWED_THIS_MONTH = new Set(["emp-04", "emp-09", "emp-13", "emp-17"]);

const COMMENTS: Record<Department, Record<Band, readonly string[]>> = {
  Engineering: {
    high: [
      "Delivered the migration ahead of schedule with zero regressions in production. Code reviews are thorough and unblock teammates quickly.",
      "Owned the on-call improvements end to end and cut alert noise noticeably. Mentored two engineers through their first major releases.",
      "Consistently ships well-tested work and raises the bar in design reviews. Proactively documented the service boundaries for the wider team.",
    ],
    mid: [
      "Solid delivery on the sprint scope, with a couple of small bugs caught late in QA. Communication in standups has been clear and reliable.",
      "Steady progress on the API refactor. Would like to see estimates called out earlier when scope grows.",
      "Reliable contributor who closes tickets cleanly. Next step is taking on more cross-team design discussions.",
    ],
    low: [
      "Two sprint commitments slipped and one pull request needed significant rework. We agreed on smaller weekly milestones and a mid-week check-in.",
      "Output fell short of expectations this month, with delays on the release branch. Pairing sessions with a senior teammate start next week.",
      "Struggled to land planned work and blockers were raised late. Agreed to flag risks within a day and break tasks into smaller pieces.",
    ],
  },
  Design: {
    high: [
      "The redesigned onboarding flow tested very well with users and shipped on time. Gave sharp, kind feedback in critique sessions.",
      "Produced polished, accessible components that engineering adopted with almost no rework. Great collaboration with product on scoping.",
      "Brought clear research insights that changed the roadmap direction. Handoffs are thorough and well documented.",
    ],
    mid: [
      "Delivered the dashboard mockups on schedule; a few spacing and states were missed in the first handoff. Responsive to feedback.",
      "Good progress on the icon refresh. Would like earlier check-ins before polishing so direction is confirmed sooner.",
      "Dependable work on the design system backlog. Could be more vocal in cross-functional reviews.",
    ],
    low: [
      "Several deliverables arrived later than planned and needed another round of revisions. We agreed to share rough drafts earlier.",
      "Handoff quality dipped, with missing states and unclear annotations. Setting a checklist before each handoff next month.",
      "Output was below expectations this month with two missed review dates. Agreed on weekly milestones and earlier feedback loops.",
    ],
  },
  Product: {
    high: [
      "Drove the pricing experiment from hypothesis to readout with clear stakeholder updates. Roadmap tradeoffs were explained well.",
      "Wrote crisp specs that engineering praised for clarity, and the launch landed without surprises. Strong partner to design and support.",
      "Turned messy customer feedback into a prioritized plan the whole team rallied behind. Excellent follow-through on decisions.",
    ],
    mid: [
      "Good progress on the quarterly planning documents; a few requirements changed late and caused rework. Communication with engineering is steady.",
      "Reliable on analysis and reporting. Would like sharper prioritization when several requests compete.",
      "Delivered the feature spec on time with decent detail. Could involve design earlier in discovery.",
    ],
    low: [
      "The spec for the new feature had gaps that surfaced mid-sprint, and two stakeholder updates were missed. Agreed on a weekly written update.",
      "Priorities shifted often this month and deliverables slipped as a result. We will lock a shorter list with clear owners.",
      "Output fell below expectations with late decisions blocking the team. Introducing a decision log and a mid-week sync.",
    ],
  },
  Operations: {
    high: [
      "Streamlined the onboarding checklist and cut turnaround time for new requests. Teammates consistently praise how responsive they are.",
      "Handled the quarter-end close and vendor renewals without a single missed deadline. Keeps documentation tidy and current.",
      "Resolved a backlog of escalations while keeping customers well informed. Calm and constructive under pressure.",
    ],
    mid: [
      "Processes ran smoothly overall, with a few tickets slipping past their targets. Good at keeping the team informed.",
      "Reliable on routine tasks and improving at prioritizing urgent requests. Next step is documenting recurring processes.",
      "Met most service targets this month. Would like to see more proactive follow-ups on open items.",
    ],
    low: [
      "Several requests exceeded their target resolution time and follow-ups were inconsistent. We agreed on a daily queue review for the next month.",
      "Output was below expectations, with two reporting deadlines missed. Setting up reminders and a weekly checkpoint to get back on track.",
      "Backlog grew this month and some handoffs were unclear. Agreed to simplify the workflow and share status updates twice a week.",
    ],
  },
};

function bandFor(average: number): Band {
  if (average >= 4.3) return "high";
  return average >= 3.2 ? "mid" : "low";
}

function submittedAt(month: string, index: number): string {
  const [year, monthIndex] = month.split("-").map(Number);
  const target = new Date(year, monthIndex - 1, 24 + (index % 4), 10).getTime();
  return new Date(Math.min(target, Date.now())).toISOString();
}

export function buildSeedReviews(): ReviewInsert[] {
  const thisMonth = currentMonth();

  return EMPLOYEES.flatMap((employee, index) => {
    const history = HISTORY[employee.id];
    const newestOffset = UNREVIEWED_THIS_MONTH.has(employee.id) ? 1 : 0;

    return history.map(
      ([output_quality, attendance, teamwork], i): ReviewInsert => {
        const offset = newestOffset + history.length - 1 - i;
        const review_month = shiftMonth(thisMonth, -offset);
        const band = bandFor(
          averageScore({ output_quality, attendance, teamwork }),
        );
        const pool = COMMENTS[employee.department][band];

        return {
          employee_id: employee.id,
          employee_name: employee.name,
          employee_role: employee.title,
          reviewer_name: MANAGER.name,
          review_month,
          output_quality,
          attendance,
          teamwork,
          comment: pool[(index + offset) % pool.length],
          created_at: submittedAt(review_month, index),
        };
      },
    );
  });
}

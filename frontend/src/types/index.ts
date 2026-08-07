// Domain types matching the shared contract in .workshop/integration-brief.md

export type IssueStatus = 'open' | 'in_progress' | 'done';

export interface Issue {
  id: string;
  title: string;
  description: string;
  status: IssueStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string;
  issueId: string;
  body: string;
  createdAt: string;
}

export interface IssueSummary {
  open: number;
  in_progress: number;
  done: number;
}

export interface IssueListResponse {
  items: Issue[];
  summary: IssueSummary;
}

// Filter type used by the UI (includes "all" which the API represents as omitting the param)
export type FilterStatus = 'all' | IssueStatus;

// The strict linear lifecycle for status transitions
export const STATUS_LIFECYCLE: IssueStatus[] = ['open', 'in_progress', 'done'];

export const STATUS_LABELS: Record<IssueStatus, string> = {
  open: 'Open',
  in_progress: 'In Progress',
  done: 'Done',
};

/** Returns the next valid status in the lifecycle, or null if already at the end. */
export function nextStatus(current: IssueStatus): IssueStatus | null {
  const idx = STATUS_LIFECYCLE.indexOf(current);
  if (idx === -1 || idx === STATUS_LIFECYCLE.length - 1) return null;
  return STATUS_LIFECYCLE[idx + 1];
}

/** Human-readable label for the transition action button. */
export const TRANSITION_LABELS: Partial<Record<IssueStatus, string>> = {
  open: 'Start Progress',
  in_progress: 'Mark as Done',
};

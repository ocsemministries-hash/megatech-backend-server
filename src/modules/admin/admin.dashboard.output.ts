/** Aggregated counts the admin dashboard renders as stat cards + nav badges. */
export interface DashboardCountsDto {
  admins: { total: number; active: number; pending: number };
  subscribers: { active: number; total: number };
  payments: { total: number; paid: number; pending: number };
  customers: { active: number; total: number };
  products: { published: number; total: number };
  quoteRequests: { open: number; total: number };
  orders: { inProgress: number; total: number };
}

/** Dashboard summary: counts + the badges the sidebar shows. */
export interface DashboardSummaryDto {
  generatedAt: string;
  counts: DashboardCountsDto;
  badges: { pendingAdmins: number };
}

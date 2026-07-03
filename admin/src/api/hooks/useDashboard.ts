import { useReportsRevenue, useReportsSummary, useReportsTopItems } from '@/api/hooks/useReports';
import { useTables } from '@/api/hooks/useTables';

function last7DaysRange() {
  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - 6);
  return { from: from.toISOString().slice(0, 10), to: to.toISOString().slice(0, 10) };
}

export function useDashboardData() {
  const summary = useReportsSummary();
  const revenue = useReportsRevenue(last7DaysRange());
  const topItems = useReportsTopItems({ limit: 5 });
  const tables = useTables();

  return { summary, revenue, topItems, tables };
}

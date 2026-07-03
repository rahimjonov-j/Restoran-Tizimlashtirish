import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { PrintJob, PrintJobStatus } from '@/api/types';

export const printJobKeys = {
  all: ['print-jobs'] as const,
  list: (status?: PrintJobStatus) => ['print-jobs', { status }] as const,
};

export function usePrintJobs(status?: PrintJobStatus) {
  return useQuery({
    queryKey: printJobKeys.list(status),
    queryFn: async () => {
      const { data } = await apiClient.get<PrintJob[]>('/print-jobs', { params: status ? { status } : {} });
      return data;
    },
  });
}

export function useRetryPrintJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.post<PrintJob>(`/print-jobs/${id}/retry`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: printJobKeys.all });
    },
  });
}

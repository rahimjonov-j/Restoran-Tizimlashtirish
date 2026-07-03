import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { Expense } from '@/api/types';

export const expenseKeys = {
  all: ['expenses'] as const,
  list: (from?: string, to?: string) => ['expenses', { from, to }] as const,
};

export function useExpenses(params: { from?: string; to?: string } = {}) {
  return useQuery({
    queryKey: expenseKeys.list(params.from, params.to),
    queryFn: async () => {
      const { data } = await apiClient.get<Expense[]>('/expenses', { params });
      return data;
    },
  });
}

export interface ExpensePayload {
  amount: number;
  category: string;
  note?: string;
  date: string;
}

export function useCreateExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: ExpensePayload) => {
      const { data } = await apiClient.post<Expense>('/expenses', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: expenseKeys.all });
    },
  });
}

export function useUpdateExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...payload }: Partial<ExpensePayload> & { id: string }) => {
      const { data } = await apiClient.patch<Expense>(`/expenses/${id}`, payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: expenseKeys.all });
    },
  });
}

export function useDeleteExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.delete<Expense>(`/expenses/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: expenseKeys.all });
    },
  });
}

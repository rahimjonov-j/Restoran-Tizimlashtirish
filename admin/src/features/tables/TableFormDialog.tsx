import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCreateTable, useUpdateTable } from '@/api/hooks/useTables';
import type { Hall, RestaurantTable } from '@/api/types';

const schema = z.object({
  number: z.coerce.number().int().min(1),
  hallId: z.string().uuid(),
});

type FormValues = z.infer<typeof schema>;

interface TableFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  table?: RestaurantTable | null;
  halls: Hall[];
  defaultHallId?: string;
}

export function TableFormDialog({ open, onOpenChange, table, halls, defaultHallId }: TableFormDialogProps) {
  const { t } = useTranslation('common');
  const createMutation = useCreateTable();
  const updateMutation = useUpdateTable();
  const isEdit = !!table;

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { number: 1, hallId: defaultHallId ?? halls[0]?.id ?? '' },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        number: table?.number ?? 1,
        hallId: table?.hallId ?? defaultHallId ?? halls[0]?.id ?? '',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, table, defaultHallId]);

  const onSubmit = async (values: FormValues) => {
    try {
      if (isEdit && table) {
        await updateMutation.mutateAsync({ id: table.id, ...values });
      } else {
        await createMutation.mutateAsync(values);
      }
      toast.success(t('success'));
      onOpenChange(false);
    } catch {
      toast.error(t('error'));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('tables.addTable')}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="number"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('tables.number')}</FormLabel>
                  <FormControl>
                    <Input type="number" min={1} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="hallId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('tables.hall')}</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {halls.map((h) => (
                        <SelectItem key={h.id} value={h.id}>
                          {h.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                {t('cancel')}
              </Button>
              <Button type="submit">{t('save')}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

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
import { useCreateStation, useUpdateStation } from '@/api/hooks/useStations';
import type { Station } from '@/api/types';

const schema = z.object({
  name: z.string().min(1),
  printerIp: z.string().optional().or(z.literal('')),
  printerPort: z.coerce.number().int().min(1).max(65535).optional(),
});

type FormValues = z.infer<typeof schema>;

interface StationFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  station?: Station | null;
}

export function StationFormDialog({ open, onOpenChange, station }: StationFormDialogProps) {
  const { t } = useTranslation('common');
  const createMutation = useCreateStation();
  const updateMutation = useUpdateStation();
  const isEdit = !!station;

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', printerIp: '', printerPort: undefined },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        name: station?.name ?? '',
        printerIp: station?.printerIp ?? '',
        printerPort: station?.printerPort ?? undefined,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, station]);

  const onSubmit = async (values: FormValues) => {
    const payload = { ...values, printerIp: values.printerIp || undefined };
    try {
      if (isEdit && station) {
        await updateMutation.mutateAsync({ id: station.id, ...payload });
      } else {
        await createMutation.mutateAsync(payload);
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
          <DialogTitle>{t('stations.addStation')}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('name')}</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="printerIp"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('stations.printerIp')}</FormLabel>
                  <FormControl>
                    <Input placeholder="192.168.1.10" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="printerPort"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('stations.printerPort')}</FormLabel>
                  <FormControl>
                    <Input type="number" min={1} max={65535} {...field} />
                  </FormControl>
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

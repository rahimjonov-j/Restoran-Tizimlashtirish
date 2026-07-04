import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { toast } from 'sonner';
import { useCreateRestaurant } from '@/api/hooks/useRestaurants';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

function buildSchema(t: (key: string) => string) {
  return z.object({
    name: z.string().min(1, t('auth.validation.required')),
    address: z.string().min(1, t('auth.validation.required')),
    phone: z
      .string()
      .min(1, t('auth.validation.required'))
      .regex(/^\+998\d{9}$/, t('auth.validation.phoneFormat')),
    tariff: z.string().min(1, t('auth.validation.required')),
  });
}

type FormValues = z.infer<ReturnType<typeof buildSchema>>;

export function RestaurantFormDialog() {
  const { t } = useTranslation('common');
  const [open, setOpen] = React.useState(false);
  const createRestaurant = useCreateRestaurant();

  const form = useForm<FormValues>({
    resolver: zodResolver(buildSchema(t)),
    defaultValues: { name: '', address: '', phone: '+998', tariff: 'basic' },
  });

  function onSubmit(values: FormValues) {
    createRestaurant.mutate(values, {
      onSuccess: () => {
        toast.success(t('success'));
        setOpen(false);
        form.reset({ name: '', address: '', phone: '+998', tariff: 'basic' });
      },
      onError: () => {
        toast.error(t('error'));
      },
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) form.reset({ name: '', address: '', phone: '+998', tariff: 'basic' });
      }}
    >
      <DialogTrigger asChild>
        <Button>{t('restaurants.addRestaurant')}</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('restaurants.addRestaurant')}</DialogTitle>
          <DialogDescription>{t('restaurants.addRestaurantDescription')}</DialogDescription>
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
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('address')}</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('phone')}</FormLabel>
                  <FormControl>
                    <Input placeholder="+998901234567" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="tariff"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('restaurants.tariff')}</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="basic">basic</SelectItem>
                      <SelectItem value="standard">standard</SelectItem>
                      <SelectItem value="premium">premium</SelectItem>
                      <SelectItem value="enterprise">enterprise</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" disabled={createRestaurant.isPending}>
                {createRestaurant.isPending ? t('loading') : t('save')}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

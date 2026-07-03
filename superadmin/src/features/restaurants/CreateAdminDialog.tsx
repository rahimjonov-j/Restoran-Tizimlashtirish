import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { toast } from 'sonner';
import { AxiosError } from 'axios';
import { UserPlus } from 'lucide-react';
import { useCreateAdmin } from '@/api/hooks/useRestaurants';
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

function buildSchema(t: (key: string) => string) {
  return z.object({
    name: z.string().min(1, t('auth.validation.required')),
    phone: z
      .string()
      .min(1, t('auth.validation.required'))
      .regex(/^\+998\d{9}$/, t('auth.validation.phoneFormat')),
    password: z.string().min(6, t('auth.validation.passwordMin')),
  });
}

type FormValues = z.infer<ReturnType<typeof buildSchema>>;

export function CreateAdminDialog({ restaurantId }: { restaurantId: string }) {
  const { t } = useTranslation('common');
  const [open, setOpen] = React.useState(false);
  const createAdmin = useCreateAdmin(restaurantId);

  const form = useForm<FormValues>({
    resolver: zodResolver(buildSchema(t)),
    defaultValues: { name: '', phone: '+998', password: '' },
  });

  function onSubmit(values: FormValues) {
    createAdmin.mutate(values, {
      onSuccess: () => {
        toast.success(t('restaurants.adminCreated'));
        setOpen(false);
        form.reset({ name: '', phone: '+998', password: '' });
      },
      onError: (error) => {
        if (error instanceof AxiosError && error.response?.status === 409) {
          toast.error(t('restaurants.phoneInUse'));
        } else {
          toast.error(t('error'));
        }
      },
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) form.reset({ name: '', phone: '+998', password: '' });
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <UserPlus className="mr-1.5 h-4 w-4" />
          {t('restaurants.createAdmin')}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('restaurants.createAdmin')}</DialogTitle>
          <DialogDescription>{t('restaurants.createAdminDescription')}</DialogDescription>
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
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('auth.password')}</FormLabel>
                  <FormControl>
                    <Input type="password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" disabled={createAdmin.isPending}>
                {createAdmin.isPending ? t('loading') : t('save')}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

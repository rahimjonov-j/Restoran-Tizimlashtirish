import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { apiClient } from '@/lib/api-client';
import { queryClient } from '@/lib/query-client';
import { useAuthStore, type RestaurantOption } from '@/stores/auth.store';
import { useLogin, useSelectRestaurant } from '@/api/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

const loginSchema = z.object({
  phone: z
    .string()
    .regex(/^\+998\d{9}$/, "Telefon raqami +998XXXXXXXXX ko'rinishida bo'lishi kerak"),
  password: z.string().min(6, "Parol kamida 6 ta belgidan iborat bo'lishi kerak"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const setLoginResult = useAuthStore((s) => s.setLoginResult);
  const setRestaurantOptions = useAuthStore((s) => s.setRestaurantOptions);
  const setSelectRestaurantResult = useAuthStore((s) => s.setSelectRestaurantResult);

  const loginMutation = useLogin();
  const selectRestaurantMutation = useSelectRestaurant();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { phone: '+998', password: '' },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setSubmitting(true);
    try {
      const result = await loginMutation.mutateAsync(values);
      setLoginResult(result);

      if (result.phase === 'SCOPED') {
        navigate('/', { replace: true });
        return;
      }

      const restaurants = await queryClient.fetchQuery({
        queryKey: ['auth', 'my-restaurants'],
        queryFn: async () => {
          const { data } = await apiClient.get<RestaurantOption[]>('/auth/my-restaurants');
          return data;
        },
      });
      setRestaurantOptions(restaurants);

      const activeOnes = restaurants.filter((r) => r.status === 'ACTIVE');
      if (activeOnes.length === 1) {
        const selectResult = await selectRestaurantMutation.mutateAsync(activeOnes[0].id);
        setSelectRestaurantResult(selectResult);
        navigate('/', { replace: true });
      } else {
        navigate('/select-restaurant', { replace: true });
      }
    } catch {
      toast.error(t('auth.loginError'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-center text-xl">{t('auth.loginTitle')}</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('auth.phone')}</FormLabel>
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
              <Button type="submit" className="w-full" disabled={submitting}>
                {t('auth.loginButton')}
              </Button>
            </form>
          </Form>
          <div className="mt-4 rounded-md border border-dashed p-3 text-center text-xs text-muted-foreground">
            Demo kirish: <span className="font-medium text-foreground">+998907654321</span> /{' '}
            <span className="font-medium text-foreground">demo1234</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

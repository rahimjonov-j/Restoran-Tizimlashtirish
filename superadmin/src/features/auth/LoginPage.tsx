import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Navigate, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { toast } from 'sonner';
import { AxiosError } from 'axios';
import { useLogin } from '@/api/hooks/useAuth';
import { useAuthStore } from '@/stores/auth.store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

type LoginFormValues = z.infer<ReturnType<typeof buildLoginSchema>>;

function buildLoginSchema(t: (key: string) => string) {
  return z.object({
    phone: z
      .string()
      .min(1, t('auth.validation.required'))
      .regex(/^\+998\d{9}$/, t('auth.validation.phoneFormat')),
    password: z.string().min(6, t('auth.validation.passwordMin')),
  });
}

export function LoginPage() {
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const phase = useAuthStore((s) => s.phase);
  const setLoginResult = useAuthStore((s) => s.setLoginResult);
  const loginMutation = useLogin();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(buildLoginSchema(t)),
    defaultValues: { phone: '+998', password: '' },
  });

  if (phase === 'SCOPED') {
    return <Navigate to="/" replace />;
  }

  function onSubmit(values: LoginFormValues) {
    loginMutation.mutate(values, {
      onSuccess: (data) => {
        if (data.user.role !== 'SUPERADMIN') {
          toast.error(t('auth.notSuperadmin'));
          return;
        }
        setLoginResult({
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
          user: { id: data.user.id, name: data.user.name, phone: data.user.phone, role: 'SUPERADMIN' },
        });
        navigate('/');
      },
      onError: (error) => {
        if (error instanceof AxiosError && error.response?.status === 403) {
          toast.error(t('auth.accountBlocked'));
        } else {
          toast.error(t('auth.loginError'));
        }
      },
    });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-xl text-primary">{t('appName')}</CardTitle>
          <CardDescription>{t('auth.loginTitle')}</CardDescription>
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
                      <Input placeholder="+998901234567" autoComplete="tel" {...field} />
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
                      <Input type="password" autoComplete="current-password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={loginMutation.isPending}>
                {loginMutation.isPending ? t('loading') : t('auth.loginButton')}
              </Button>
            </form>
          </Form>
          <div className="mt-4 rounded-md border border-dashed p-3 text-center text-xs text-muted-foreground">
            Demo kirish: <span className="font-medium text-foreground">+998901234567</span> /{' '}
            <span className="font-medium text-foreground">demo1234</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

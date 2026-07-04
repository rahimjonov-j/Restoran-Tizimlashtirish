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
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-background via-background to-primary/5 p-4">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent" />
      <Card className="relative w-full max-w-sm animate-fade-up shadow-xl">
        <CardHeader className="space-y-2 text-center pb-6">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary/70 shadow-lg">
            <span className="text-xl font-bold text-primary-foreground">S</span>
          </div>
          <CardTitle className="text-xl">{t('appName')}</CardTitle>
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
                    <FormLabel className="text-sm font-medium">{t('auth.phone')}</FormLabel>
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
                    <FormLabel className="text-sm font-medium">{t('auth.password')}</FormLabel>
                    <FormControl>
                      <Input type="password" autoComplete="current-password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full h-11" disabled={loginMutation.isPending}>
                {loginMutation.isPending ? t('loading') : t('auth.loginButton')}
              </Button>
            </form>
          </Form>
          <div className="mt-5 rounded-xl bg-muted/50 border border-border/50 p-3.5 text-center text-xs text-muted-foreground">
            <p className="mb-1 font-medium text-foreground/70">Demo hisob</p>
            <span className="font-semibold text-foreground">+998901234567</span> /{' '}
            <span className="font-semibold text-foreground">demo1234</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

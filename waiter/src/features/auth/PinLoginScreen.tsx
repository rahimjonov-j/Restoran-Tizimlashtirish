import { useEffect, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { loginWithPin, normalizeApiError } from '@restaurant-system/api-client';
import { useAuthStore } from '@/stores/auth.store';
import { Keypad } from '@/components/ui/Keypad';
import { tapHaptic } from '@/lib/haptics';

const PIN_LENGTH = 4;

export function PinLoginScreen() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const setSession = useAuthStore((s) => s.setSession);

  const [pin, setPin] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(0);

  useEffect(() => {
    if (!lockedUntil) return;
    const id = setInterval(() => {
      const secs = Math.ceil((lockedUntil - Date.now()) / 1000);
      if (secs <= 0) {
        setLockedUntil(null);
        setRemainingSeconds(0);
        setErrorMessage(null);
      } else {
        setRemainingSeconds(secs);
      }
    }, 500);
    return () => clearInterval(id);
  }, [lockedUntil]);

  const mutation = useMutation({
    mutationFn: () => loginWithPin({ pin }),
    onSuccess: (result) => {
      setSession(result);
      navigate('/', { replace: true });
    },
    onError: (error) => {
      const normalized = normalizeApiError(error);
      if (normalized.code === 'LOCKED') {
        const seconds = (normalized.details?.remainingSeconds as number | undefined) ?? 60;
        setLockedUntil(Date.now() + seconds * 1000);
        setRemainingSeconds(seconds);
      } else {
        const attemptsLeft = normalized.details?.attemptsLeft as number | undefined;
        setErrorMessage(attemptsLeft !== undefined ? t('auth.attemptsLeft', { count: attemptsLeft }) : normalized.message);
      }
      setPin('');
    },
  });

  function onDigit(digit: string) {
    if (lockedUntil || mutation.isPending) return;
    setErrorMessage(null);
    const next = (pin + digit).slice(0, PIN_LENGTH);
    setPin(next);
    if (next.length === PIN_LENGTH) {
      setTimeout(() => mutation.mutate(), 100);
    }
  }

  function onBackspace() {
    if (lockedUntil || mutation.isPending) return;
    tapHaptic();
    setPin((p) => p.slice(0, -1));
  }

  return (
    <div className="min-h-dvh flex flex-col px-6 pt-24">
      <h1 className="text-2xl font-bold text-center mb-2">{t('auth.enterPin')}</h1>

      <div className="flex justify-center gap-4 mb-8 mt-6">
        {Array.from({ length: PIN_LENGTH }).map((_, i) => (
          <div
            key={i}
            className={`w-4 h-4 rounded-full ${i < pin.length ? 'bg-brand' : 'bg-gray-200'}`}
          />
        ))}
      </div>

      <div className="h-6 text-center text-sm font-medium text-red-600 mb-4">
        {lockedUntil ? t('auth.locked', { seconds: remainingSeconds }) : errorMessage}
      </div>

      <Keypad onDigit={onDigit} onBackspace={onBackspace} disabled={!!lockedUntil || mutation.isPending} />
    </div>
  );
}

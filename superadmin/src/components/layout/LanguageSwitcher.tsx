import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

const LANGUAGES = [
  { code: 'uz', label: "O'zbekcha" },
  { code: 'ru', label: 'Русский' },
] as const;

interface LanguageSwitcherProps {
  className?: string;
  variant?: 'compact' | 'full';
}

export function LanguageSwitcher({ className, variant = 'compact' }: LanguageSwitcherProps) {
  const { i18n } = useTranslation();

  if (variant === 'full') {
    return (
      <div className={cn('space-y-2', className)}>
        {LANGUAGES.map((lang) => {
          const isActive = i18n.language === lang.code;
          return (
            <button
              key={lang.code}
              type="button"
              onClick={() => i18n.changeLanguage(lang.code)}
              className={cn(
                'flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium transition-all duration-200',
                isActive
                  ? 'border-primary/30 bg-primary/5 text-primary shadow-sm'
                  : 'border-border bg-card text-muted-foreground hover:border-muted-foreground/30 hover:bg-muted/30',
              )}
            >
              <span
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold uppercase transition-all',
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-muted text-muted-foreground',
                )}
              >
                {lang.code}
              </span>
              <span className="flex-1 text-left">{lang.label}</span>
              {isActive && (
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Check className="h-3.5 w-3.5" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className={cn('flex items-center gap-0.5 rounded-lg border bg-muted/40 p-0.5', className)}>
      {LANGUAGES.map((lang) => (
        <Button
          key={lang.code}
          type="button"
          size="sm"
          variant={i18n.language === lang.code ? 'default' : 'ghost'}
          className={cn(
            'h-7 px-2.5 text-xs font-medium transition-all',
            i18n.language === lang.code ? 'shadow-sm' : 'text-muted-foreground',
          )}
          onClick={() => i18n.changeLanguage(lang.code)}
        >
          {lang.code.toUpperCase()}
        </Button>
      ))}
    </div>
  );
}

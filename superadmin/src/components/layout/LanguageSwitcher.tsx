import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const LANGUAGES = [
  { code: 'uz', label: "O'zbekcha" },
  { code: 'ru', label: 'Русский' },
] as const;

export function LanguageSwitcher({ className }: { className?: string }) {
  const { i18n } = useTranslation();

  return (
    <div className={cn('flex items-center gap-1 rounded-md border p-0.5', className)}>
      {LANGUAGES.map((lang) => (
        <Button
          key={lang.code}
          type="button"
          size="sm"
          variant={i18n.language === lang.code ? 'default' : 'ghost'}
          className="h-7 px-2 text-xs"
          onClick={() => i18n.changeLanguage(lang.code)}
        >
          {lang.code.toUpperCase()}
        </Button>
      ))}
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Languages } from 'lucide-react';
import { languages, type Language } from './translations';

interface LanguageSelectorProps {
  currentLanguage: Language;
  onLanguageChange: (lang: Language) => void;
  showDuringTutorial?: boolean;
}

export default function LanguageSelector({ 
  currentLanguage, 
  onLanguageChange,
  showDuringTutorial = false 
}: LanguageSelectorProps) {
  const currentLang = languages.find(l => l.code === currentLanguage);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className={`${
            showDuringTutorial 
              ? 'fixed bottom-24 left-6 z-[10001]' 
              : 'fixed bottom-6 left-6 z-40'
          } w-12 h-12 rounded-full shadow-lg hover-glow`}
          title="Change language"
        >
          <span className="text-xl">{currentLang?.flag || '🌐'}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="glass-card rounded-modern">
        {languages.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => onLanguageChange(lang.code)}
            className={`cursor-pointer ${
              currentLanguage === lang.code ? 'bg-primary/10' : ''
            }`}
          >
            <span className="mr-2 text-lg">{lang.flag}</span>
            <span className="font-medium">{lang.nativeName}</span>
            {currentLanguage === lang.code && (
              <span className="ml-auto text-primary">✓</span>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

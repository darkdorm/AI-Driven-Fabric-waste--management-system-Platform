import { HelpCircle, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useState } from 'react';
import VoiceSetupWizard from './VoiceSetupWizard';

interface HelpButtonProps {
  page: string;
}

export default function HelpButton({ page }: HelpButtonProps) {
  const [showVoiceSetup, setShowVoiceSetup] = useState(false);

  const restartTutorial = () => {
    const restartFn = (window as any)[`restartTutorial_${page}`];
    if (restartFn) {
      restartFn();
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button 
            variant="outline" 
            size="icon" 
            className="btn-modern rounded-full hover-glow fixed bottom-6 right-6 z-40 w-14 h-14 shadow-lg elevation-4"
            title="Help & Tutorial"
          >
            <HelpCircle className="h-6 w-6 text-primary sparkle" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="glass-card rounded-modern">
          <DropdownMenuItem onClick={restartTutorial} className="cursor-pointer">
            <HelpCircle className="mr-2 h-4 w-4" />
            Restart Tutorial
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setShowVoiceSetup(true)} className="cursor-pointer">
            <Volume2 className="mr-2 h-4 w-4" />
            Setup Voice (Tamil/Telugu)
          </DropdownMenuItem>
          <DropdownMenuItem className="cursor-pointer" asChild>
            <a href="/voice-diagnostic" target="_blank">
              <span className="mr-2">🔍</span>
              Voice Diagnostic
            </a>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <VoiceSetupWizard 
        open={showVoiceSetup} 
        onClose={() => setShowVoiceSetup(false)} 
      />
    </>
  );
}

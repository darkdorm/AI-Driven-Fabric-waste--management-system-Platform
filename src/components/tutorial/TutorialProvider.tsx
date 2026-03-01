import { useState, useEffect, useRef } from 'react';
import React from 'react';
import Joyride, { CallBackProps, STATUS, Step, ACTIONS, EVENTS } from 'react-joyride';
import { useAuth } from '@/contexts/AuthContext';
import { updateProfile } from '@/db/api';
import { Volume2, VolumeX, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import LanguageSelector from './LanguageSelector';
import { getTranslation, getVoiceLang, type Language } from './translations';

// Voice synthesis helper
const useSpeech = (language: Language = 'en') => {
  const [speaking, setSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [voiceAvailable, setVoiceAvailable] = useState(true);
  const synthRef = useRef<boolean>(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      synthRef.current = true;
    }
  }, []);

  const speak = (text: string) => {
    if (!synthRef.current || !voiceEnabled) return;

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    
    // Configure voice settings
    utterance.rate = 1.1; // Slightly faster for demo
    utterance.pitch = 1.1; // Slightly higher pitch for friendly tone
    utterance.volume = 0.9;
    utterance.lang = getVoiceLang(language); // Set language

    // Wait for voices to load (important for Chrome)
    const setVoiceAndSpeak = () => {
      const voices = window.speechSynthesis.getVoices();
      
      if (voices.length === 0) {
        // Voices not loaded yet, wait a bit
        setTimeout(setVoiceAndSpeak, 100);
        return;
      }

      const langCode = getVoiceLang(language);
      console.log(`Looking for voice with language: ${langCode}`);
      console.log('Available voices:', voices.map(v => `${v.name} (${v.lang})`));
      
      // Find voice matching language with multiple fallback strategies
      let matchingVoice = null;
      
      // Strategy 1: Exact language match with female preference
      matchingVoice = voices.find(voice => 
        voice.lang === langCode && 
        (voice.name.toLowerCase().includes('female') || 
         voice.name.toLowerCase().includes('woman'))
      );
      
      // Strategy 2: Language prefix match with female preference
      if (!matchingVoice) {
        matchingVoice = voices.find(voice => 
          voice.lang.startsWith(langCode.split('-')[0]) && 
          (voice.name.toLowerCase().includes('female') || 
           voice.name.toLowerCase().includes('woman'))
        );
      }
      
      // Strategy 3: Exact language match (any gender)
      if (!matchingVoice) {
        matchingVoice = voices.find(voice => voice.lang === langCode);
      }
      
      // Strategy 4: Language prefix match (any gender)
      if (!matchingVoice) {
        matchingVoice = voices.find(voice => 
          voice.lang.startsWith(langCode.split('-')[0])
        );
      }
      
      // Strategy 5: For Tamil/Telugu, try common voice names
      if (!matchingVoice && (language === 'ta' || language === 'te')) {
        const langName = language === 'ta' ? 'tamil' : 'telugu';
        matchingVoice = voices.find(voice => 
          voice.name.toLowerCase().includes(langName) ||
          voice.lang.toLowerCase().includes(langName)
        );
      }
      
      if (matchingVoice) {
        utterance.voice = matchingVoice;
        console.log(`✅ Selected voice: ${matchingVoice.name} (${matchingVoice.lang})`);
        setVoiceAvailable(true);
      } else {
        console.warn(`❌ No ${language.toUpperCase()} voice found for language: ${langCode}`);
        console.warn('⚠️ Speech will use default voice (pronunciation will be INCORRECT)');
        console.warn(`📥 Please install ${language === 'ta' ? 'Tamil' : language === 'te' ? 'Telugu' : 'language'} voice pack:`);
        
        if (language === 'ta' || language === 'te') {
          const langName = language === 'ta' ? 'Tamil' : 'Telugu';
          console.warn(`   • Android: Settings → Language & Input → Text-to-speech → Download ${langName}`);
          console.warn(`   • iOS: Settings → Accessibility → Spoken Content → Voices → ${langName} (India)`);
          console.warn(`   • Chrome: Settings → Languages → Add ${langName}`);
          console.warn(`   • Windows: Settings → Time & Language → Speech → Add ${langName} voice`);
          console.warn(`   • Or visit: /voice-diagnostic to check available voices`);
          
          // Don't speak if no proper voice found for Tamil/Telugu
          console.warn(`🔇 Skipping speech for ${langName} to avoid incorrect pronunciation`);
          setVoiceAvailable(false);
          setSpeaking(false);
          return; // Don't speak with wrong voice
        }
        setVoiceAvailable(true); // Allow English to speak even without perfect voice
      }

      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = (error) => {
        console.error('Speech synthesis error:', error);
        setSpeaking(false);
      };

      window.speechSynthesis.speak(utterance);
    };

    // Chrome needs voices to be loaded first
    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.addEventListener('voiceschanged', setVoiceAndSpeak, { once: true });
    } else {
      setVoiceAndSpeak();
    }
  };

  const stop = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
    }
  };

  const toggleVoice = () => {
    setVoiceEnabled(prev => !prev);
    if (voiceEnabled) {
      stop();
    }
  };

  return { speak, stop, speaking, voiceEnabled, toggleVoice, voiceAvailable };
};

// Extract plain text from tutorial content
const extractTextFromContent = (content: React.ReactNode): string => {
  if (typeof content === 'string') return content;
  
  // For JSX elements, extract text content
  if (React.isValidElement(content)) {
    const props = content.props as any;
    if (props.children) {
      if (Array.isArray(props.children)) {
        return props.children
          .map((child: any) => extractTextFromContent(child))
          .join(' ');
      }
      return extractTextFromContent(props.children);
    }
  }
  
  return '';
};

// Generate tutorial steps based on language
export const getDashboardSteps = (lang: Language = 'en'): Step[] => {
  const t = getTranslation(lang).dashboard;
  
  return [
    {
      target: 'body',
      content: (
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <img 
              src="https://miaoda-site-img.s3cdn.medo.dev/images/f0f92e8a-9c10-4527-a79d-4d05d0018083.jpg" 
              alt="Guide" 
              className="w-16 h-16 rounded-full object-cover border-2 border-primary"
            />
            <div>
              <h3 className="font-bold text-lg text-primary">{t.welcome.title}</h3>
              <p className="text-sm mt-1">{t.welcome.message}</p>
            </div>
          </div>
        </div>
      ),
      placement: 'center',
      disableBeacon: true,
    },
    {
      target: '[data-tour="total-fabrics"]',
      content: (
        <div className="space-y-2">
          <p className="font-semibold">{t.totalFabrics.title}</p>
          <p className="text-sm">{t.totalFabrics.message}</p>
        </div>
      ),
      placement: 'bottom',
    },
    {
      target: '[data-tour="available-fabrics"]',
      content: (
        <div className="space-y-2">
          <p className="font-semibold">{t.availableFabrics.title}</p>
          <p className="text-sm">{t.availableFabrics.message}</p>
        </div>
      ),
      placement: 'bottom',
    },
    {
      target: '[data-tour="production-count"]',
      content: (
        <div className="space-y-2">
          <p className="font-semibold">{t.productionCount.title}</p>
          <p className="text-sm">{t.productionCount.message}</p>
        </div>
      ),
      placement: 'bottom',
    },
    {
      target: '[data-tour="dress-models"]',
      content: (
        <div className="space-y-2">
          <p className="font-semibold">{t.dressModels.title}</p>
          <p className="text-sm">{t.dressModels.message}</p>
          <p className="text-xs text-muted-foreground mt-2">{t.dressModels.tip}</p>
        </div>
      ),
      placement: 'left',
      disableBeacon: true,
    },
    {
      target: '[data-tour="sidebar-inventory"]',
      content: (
        <div className="space-y-2">
          <p className="font-semibold">{t.inventory.title}</p>
          <p className="text-sm">{t.inventory.message}</p>
        </div>
      ),
      placement: 'right',
    },
    {
      target: '[data-tour="sidebar-ai"]',
      content: (
        <div className="space-y-2">
          <p className="font-semibold">{t.aiRecommendations.title}</p>
          <p className="text-sm">{t.aiRecommendations.message}</p>
        </div>
      ),
      placement: 'right',
    },
    {
      target: '[data-tour="sidebar-production"]',
      content: (
        <div className="space-y-2">
          <p className="font-semibold">{t.production.title}</p>
          <p className="text-sm">{t.production.message}</p>
        </div>
      ),
      placement: 'right',
    },
  ];
};

// Keep original for backward compatibility
export const dashboardSteps: Step[] = getDashboardSteps('en');

// Tutorial steps for each page
export const dashboardSteps_old: Step[] = [
  {
    target: 'body',
    content: (
      <div className="space-y-3">
        <div className="flex items-start gap-3">
          <img 
            src="https://miaoda-site-img.s3cdn.medo.dev/images/f0f92e8a-9c10-4527-a79d-4d05d0018083.jpg" 
            alt="Guide" 
            className="w-16 h-16 rounded-full object-cover border-2 border-primary"
          />
          <div>
            <h3 className="font-bold text-lg text-primary">Welcome! I'm Stella! 👋</h3>
            <p className="text-sm mt-1">I'm your personal guide to the AI Fabric Optimization Platform. Let me show you around!</p>
          </div>
        </div>
      </div>
    ),
    placement: 'center',
    disableBeacon: true,
  },
  {
    target: '[data-tour="total-fabrics"]',
    content: (
      <div className="space-y-2">
        <p className="font-semibold">📦 Total Fabrics</p>
        <p className="text-sm">This shows your total fabric inventory. Keep track of all your materials here!</p>
      </div>
    ),
    placement: 'bottom',
  },
  {
    target: '[data-tour="available-fabrics"]',
    content: (
      <div className="space-y-2">
        <p className="font-semibold">✅ Available Fabrics</p>
        <p className="text-sm">These are fabrics ready to use for production. The more available, the more dresses you can make!</p>
      </div>
    ),
    placement: 'bottom',
  },
  {
    target: '[data-tour="production-count"]',
    content: (
      <div className="space-y-2">
        <p className="font-semibold">👗 Production Count</p>
        <p className="text-sm">Track how many garments you've produced. Watch this number grow as you create sustainable fashion!</p>
      </div>
    ),
    placement: 'bottom',
  },
  {
    target: '[data-tour="dress-models"]',
    content: (
      <div className="space-y-2">
        <p className="font-semibold">🎨 Dress Models</p>
        <p className="text-sm">These are predefined dress templates. Each shows required fabrics and what you currently have. Green means ready to make!</p>
        <p className="text-xs text-muted-foreground mt-2">💡 Tip: This sidebar is visible on larger screens (desktop view)</p>
      </div>
    ),
    placement: 'left',
    disableBeacon: true,
  },
  {
    target: '[data-tour="sidebar-inventory"]',
    content: (
      <div className="space-y-2">
        <p className="font-semibold">📋 Fabric Inventory</p>
        <p className="text-sm">Click here to manage your fabric collection. Add new fabrics, edit details, or remove items.</p>
      </div>
    ),
    placement: 'right',
  },
  {
    target: '[data-tour="sidebar-ai"]',
    content: (
      <div className="space-y-2">
        <p className="font-semibold">🤖 AI Recommendations</p>
        <p className="text-sm">Our AI analyzes your fabrics and suggests optimal dress designs to minimize waste!</p>
      </div>
    ),
    placement: 'right',
  },
  {
    target: '[data-tour="sidebar-production"]',
    content: (
      <div className="space-y-2">
        <p className="font-semibold">🏭 Production Tracking</p>
        <p className="text-sm">Record completed garments here. The system automatically updates inventory and generates sustainability reports!</p>
      </div>
    ),
    placement: 'right',
  },
];

export const inventorySteps: Step[] = [
  {
    target: 'body',
    content: (
      <div className="space-y-3">
        <div className="flex items-start gap-3">
          <img 
            src="https://miaoda-site-img.s3cdn.medo.dev/images/f0f92e8a-9c10-4527-a79d-4d05d0018083.jpg" 
            alt="Guide" 
            className="w-16 h-16 rounded-full object-cover border-2 border-primary"
          />
          <div>
            <h3 className="font-bold text-lg text-primary">Fabric Inventory 📦</h3>
            <p className="text-sm mt-1">This is where you manage all your fabric materials. Let me show you how!</p>
          </div>
        </div>
      </div>
    ),
    placement: 'center',
    disableBeacon: true,
  },
  {
    target: '[data-tour="add-fabric-btn"]',
    content: (
      <div className="space-y-2">
        <p className="font-semibold">➕ Add New Fabric</p>
        <p className="text-sm">Click here to add new fabric to your inventory. Enter type, color, dimensions, and other details.</p>
      </div>
    ),
    placement: 'bottom',
  },
  {
    target: '[data-tour="fabric-cards"]',
    content: (
      <div className="space-y-2">
        <p className="font-semibold">🎴 Fabric Cards</p>
        <p className="text-sm">Each card shows fabric details: type, color, pattern, dimensions, and availability status. Edit or delete as needed!</p>
      </div>
    ),
    placement: 'top',
  },
];

export const aiRecommendationsSteps: Step[] = [
  {
    target: 'body',
    content: (
      <div className="space-y-3">
        <div className="flex items-start gap-3">
          <img 
            src="https://miaoda-site-img.s3cdn.medo.dev/images/f0f92e8a-9c10-4527-a79d-4d05d0018083.jpg" 
            alt="Guide" 
            className="w-16 h-16 rounded-full object-cover border-2 border-primary"
          />
          <div>
            <h3 className="font-bold text-lg text-primary">AI Recommendations 🤖</h3>
            <p className="text-sm mt-1">Our AI analyzes your fabrics and suggests the best garment designs to minimize waste!</p>
          </div>
        </div>
      </div>
    ),
    placement: 'center',
    disableBeacon: true,
  },
  {
    target: '[data-tour="generate-btn"]',
    content: (
      <div className="space-y-2">
        <p className="font-semibold">✨ Generate Recommendations</p>
        <p className="text-sm">Click to analyze your current inventory and get AI-powered design suggestions!</p>
      </div>
    ),
    placement: 'bottom',
  },
  {
    target: '[data-tour="recommendations-list"]',
    content: (
      <div className="space-y-2">
        <p className="font-semibold">📋 Recommendations</p>
        <p className="text-sm">View suggested garments with fabric combinations, quantities, and waste reduction potential!</p>
      </div>
    ),
    placement: 'top',
  },
];

export const productionSteps: Step[] = [
  {
    target: 'body',
    content: (
      <div className="space-y-3">
        <div className="flex items-start gap-3">
          <img 
            src="https://miaoda-site-img.s3cdn.medo.dev/images/f0f92e8a-9c10-4527-a79d-4d05d0018083.jpg" 
            alt="Guide" 
            className="w-16 h-16 rounded-full object-cover border-2 border-primary"
          />
          <div>
            <h3 className="font-bold text-lg text-primary">Production Tracking 🏭</h3>
            <p className="text-sm mt-1">Record completed garments and track your sustainability impact!</p>
          </div>
        </div>
      </div>
    ),
    placement: 'center',
    disableBeacon: true,
  },
  {
    target: '[data-tour="record-production-btn"]',
    content: (
      <div className="space-y-2">
        <p className="font-semibold">📝 Record Production</p>
        <p className="text-sm">When you complete a garment, record it here. The system updates inventory and generates a sustainability document!</p>
      </div>
    ),
    placement: 'bottom',
  },
  {
    target: '[data-tour="production-records"]',
    content: (
      <div className="space-y-2">
        <p className="font-semibold">📊 Production History</p>
        <p className="text-sm">View all completed garments with fabric usage, waste reduction, and sustainability metrics!</p>
      </div>
    ),
    placement: 'top',
  },
];

interface TutorialProviderProps {
  children: React.ReactNode;
  steps: Step[];
  page: string;
}

export default function TutorialProvider({ children, steps, page }: TutorialProviderProps) {
  const { user } = useAuth();
  const [run, setRun] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [filteredSteps, setFilteredSteps] = useState<Step[]>(steps);
  const [language, setLanguage] = useState<Language>(() => {
    // Load language from localStorage
    const saved = localStorage.getItem('tutorial_language');
    return (saved as Language) || 'en';
  });
  
  const { speak, stop, speaking, voiceEnabled, toggleVoice, voiceAvailable } = useSpeech(language);

  // Save language preference
  useEffect(() => {
    localStorage.setItem('tutorial_language', language);
  }, [language]);

  const handleLanguageChange = (newLang: Language) => {
    stop(); // Stop any ongoing speech
    setLanguage(newLang);
    
    // If tutorial is running, regenerate steps with new language
    if (run && page === 'dashboard') {
      const newSteps = getDashboardSteps(newLang);
      setFilteredSteps(newSteps.filter(step => {
        if (step.placement === 'center' || step.target === 'body') {
          return true;
        }
        const target = document.querySelector(step.target as string);
        if (!target) return false;
        const style = window.getComputedStyle(target);
        return style.display !== 'none' && style.visibility !== 'hidden';
      }));
    }
  };

  // Filter steps based on visible elements
  useEffect(() => {
    const filterVisibleSteps = () => {
      const visibleSteps = steps.filter(step => {
        // Always include center-placed steps (welcome messages)
        if (step.placement === 'center' || step.target === 'body') {
          return true;
        }
        
        // Check if target element exists and is visible
        const target = document.querySelector(step.target as string);
        if (!target) return false;
        
        // Check if element is visible (not display: none or hidden)
        const style = window.getComputedStyle(target);
        return style.display !== 'none' && style.visibility !== 'hidden';
      });
      
      setFilteredSteps(visibleSteps);
    };

    // Filter steps after a short delay to ensure DOM is ready
    const timer = setTimeout(filterVisibleSteps, 300); // Reduced from 500ms
    return () => clearTimeout(timer);
  }, [steps]);

  useEffect(() => {
    // Check if user has completed tutorial for this page
    const tutorialKey = `tutorial_${page}_completed`;
    const completed = localStorage.getItem(tutorialKey);
    
    // Show tutorial if not completed and user just logged in
    if (!completed && user) {
      const timer = setTimeout(() => {
        setRun(true);
      }, 800); // Reduced from 1500ms for faster demo
      return () => clearTimeout(timer);
    }
  }, [user, page]);

  // Speak current step content
  useEffect(() => {
    if (run && filteredSteps[stepIndex]) {
      const currentStep = filteredSteps[stepIndex];
      const text = extractTextFromContent(currentStep.content);
      
      // Add a small delay before speaking to sync with tooltip appearance
      const timer = setTimeout(() => {
        speak(text);
      }, 300);
      
      return () => clearTimeout(timer);
    }
  }, [stepIndex, run, filteredSteps, speak]);

  const handleJoyrideCallback = (data: CallBackProps) => {
    const { status, index, action, type } = data;
    
    if ([STATUS.FINISHED, STATUS.SKIPPED].includes(status as any)) {
      // Stop any ongoing speech
      stop();
      
      // Mark tutorial as completed
      localStorage.setItem(`tutorial_${page}_completed`, 'true');
      setRun(false);
      setStepIndex(0);
      
      // Update user profile if this is the first tutorial
      if (page === 'dashboard' && user) {
        updateProfile(user.id, { tutorial_completed: true }).catch(console.error);
      }
    } else if (type === EVENTS.STEP_AFTER) {
      // Stop speech when moving to next/previous step
      stop();
      
      if (action === ACTIONS.NEXT) {
        setStepIndex(index + 1);
      } else if (action === ACTIONS.PREV) {
        setStepIndex(index - 1);
      }
    }
  };

  // Function to restart tutorial (can be called from help button)
  const restartTutorial = () => {
    stop(); // Stop any ongoing speech
    setStepIndex(0);
    setRun(true);
  };

  // Expose restart function globally
  useEffect(() => {
    (window as any)[`restartTutorial_${page}`] = restartTutorial;
    return () => {
      delete (window as any)[`restartTutorial_${page}`];
    };
  }, [page]);

  return (
    <>
      <Joyride
        steps={filteredSteps}
        run={run}
        stepIndex={stepIndex}
        continuous
        showProgress
        showSkipButton
        scrollToFirstStep
        disableScrolling={false}
        spotlightClicks
        disableOverlayClose
        callback={handleJoyrideCallback}
        styles={{
          options: {
            primaryColor: 'hsl(var(--primary))',
            textColor: 'hsl(var(--foreground))',
            backgroundColor: 'hsl(var(--background))',
            overlayColor: 'rgba(0, 0, 0, 0.5)',
            arrowColor: 'hsl(var(--background))',
            zIndex: 10000,
          },
          tooltip: {
            borderRadius: '1.5rem',
            padding: '1.5rem',
            fontSize: '0.95rem',
          },
          tooltipContainer: {
            textAlign: 'left',
          },
          buttonNext: {
            backgroundColor: 'hsl(var(--primary))',
            borderRadius: '0.75rem',
            padding: '0.5rem 1.5rem',
            fontSize: '0.9rem',
          },
          buttonBack: {
            color: 'hsl(var(--muted-foreground))',
            marginRight: '0.5rem',
          },
          buttonSkip: {
            color: 'hsl(var(--muted-foreground))',
          },
        }}
        locale={{
          back: 'Back',
          close: 'Close',
          last: 'Finish',
          next: 'Next',
          skip: 'Skip Tutorial',
        }}
      />
      
      {/* Voice Not Available Alert */}
      {run && !voiceAvailable && (language === 'ta' || language === 'te') && (
        <Alert className="fixed top-20 right-6 z-[10001] w-96 border-yellow-500 bg-yellow-50 dark:bg-yellow-950 shadow-lg">
          <AlertCircle className="h-4 w-4 text-yellow-600" />
          <AlertTitle className="text-yellow-600">Voice Not Available</AlertTitle>
          <AlertDescription className="text-yellow-600 text-sm">
            {language === 'ta' ? 'Tamil' : 'Telugu'} voice is not installed. Voice narration is disabled to avoid incorrect pronunciation.
            <div className="mt-2">
              <a 
                href="/voice-diagnostic" 
                target="_blank"
                className="underline font-semibold hover:text-yellow-700"
              >
                Check Voice Diagnostic →
              </a>
            </div>
          </AlertDescription>
        </Alert>
      )}
      
      {/* Language Selector - Always visible */}
      <LanguageSelector
        currentLanguage={language}
        onLanguageChange={handleLanguageChange}
        showDuringTutorial={run}
      />
      
      {/* Voice Toggle Button - Shows during tutorial */}
      {run && voiceAvailable && (
        <Button
          onClick={toggleVoice}
          size="icon"
          variant={voiceEnabled ? "default" : "outline"}
          className="fixed bottom-24 right-6 z-[10001] w-12 h-12 rounded-full shadow-lg hover-glow"
          title={voiceEnabled ? "Mute voice" : "Enable voice"}
        >
          {voiceEnabled ? (
            <Volume2 className={`w-5 h-5 ${speaking ? 'animate-pulse' : ''}`} />
          ) : (
            <VolumeX className="w-5 h-5" />
          )}
        </Button>
      )}
      
      {children}
    </>
  );
}

// Mascot component that can be used anywhere
export function TutorialMascot({ message, position = 'bottom-right' }: { message?: string; position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left' }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (message) {
      setShow(true);
      const timer = setTimeout(() => setShow(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  if (!show || !message) return null;

  const positionClasses = {
    'bottom-right': 'bottom-6 right-6',
    'bottom-left': 'bottom-6 left-6',
    'top-right': 'top-6 right-6',
    'top-left': 'top-6 left-6',
  };

  return (
    <div className={`fixed ${positionClasses[position]} z-50 flex items-end gap-3 slide-in-up`}>
      <div className="glass-card rounded-modern p-4 max-w-xs shadow-lg elevation-5">
        <p className="text-sm">{message}</p>
      </div>
      <img 
        src="https://miaoda-site-img.s3cdn.medo.dev/images/f0f92e8a-9c10-4527-a79d-4d05d0018083.jpg" 
        alt="Stella" 
        className="w-16 h-16 rounded-full object-cover border-2 border-primary float"
      />
    </div>
  );
}

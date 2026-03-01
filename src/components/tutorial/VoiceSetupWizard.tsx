import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { CheckCircle2, XCircle, Download, ExternalLink, Volume2, AlertCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface VoiceSetupWizardProps {
  open: boolean;
  onClose: () => void;
  requiredLanguages?: ('en' | 'ta' | 'te')[];
}

export default function VoiceSetupWizard({ open, onClose, requiredLanguages = ['en', 'ta', 'te'] }: VoiceSetupWizardProps) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);
      setChecking(false);
    };

    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);

    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
    };
  }, []);

  const hasVoiceForLanguage = (langCode: string) => {
    return voices.some(v => v.lang.startsWith(langCode));
  };

  const englishAvailable = hasVoiceForLanguage('en');
  const tamilAvailable = hasVoiceForLanguage('ta');
  const teluguAvailable = hasVoiceForLanguage('te');

  const allVoicesAvailable = englishAvailable && tamilAvailable && teluguAvailable;
  const someVoicesMissing = !tamilAvailable || !teluguAvailable;

  const getDeviceType = () => {
    const ua = navigator.userAgent;
    if (/android/i.test(ua)) return 'android';
    if (/iPad|iPhone|iPod/.test(ua)) return 'ios';
    if (/Windows/.test(ua)) return 'windows';
    if (/Mac/.test(ua)) return 'mac';
    return 'other';
  };

  const deviceType = getDeviceType();

  const getInstallInstructions = (lang: 'tamil' | 'telugu') => {
    const langName = lang === 'tamil' ? 'Tamil' : 'Telugu';
    const langNative = lang === 'tamil' ? 'தமிழ்' : 'తెలుగు';

    switch (deviceType) {
      case 'android':
        return {
          title: `Install ${langName} Voice on Android`,
          steps: [
            'Open Settings app',
            'Go to "Language & Input" or "System"',
            'Tap "Text-to-speech output"',
            'Tap the gear icon next to "Google Text-to-speech Engine"',
            'Tap "Install voice data"',
            `Find and download "${langName} (India)" or "${langNative}"`,
            'Wait for download to complete',
            'Return to this page and refresh'
          ],
          canOpenSettings: true,
          settingsUrl: 'android.settings.TTS_SETTINGS'
        };
      
      case 'ios':
        return {
          title: `Install ${langName} Voice on iOS`,
          steps: [
            'Open Settings app',
            'Go to "Accessibility"',
            'Tap "Spoken Content"',
            'Tap "Voices"',
            `Tap "${langName}"`,
            `Download "${langName} (India)" voice`,
            'Wait for download to complete',
            'Return to Safari and refresh this page'
          ],
          canOpenSettings: true,
          settingsUrl: 'App-Prefs:root=ACCESSIBILITY'
        };
      
      case 'windows':
        return {
          title: `Install ${langName} Voice on Windows`,
          steps: [
            'Open Settings (Win + I)',
            'Go to "Time & Language"',
            'Click "Speech"',
            'Click "Add voices"',
            `Find and install "${langName} (India)"`,
            'Wait for installation to complete',
            'Restart your browser',
            'Return to this page'
          ],
          canOpenSettings: true,
          settingsUrl: 'ms-settings:speech'
        };
      
      case 'mac':
        return {
          title: `Install ${langName} Voice on macOS`,
          steps: [
            'Open System Preferences',
            'Go to "Accessibility"',
            'Click "Spoken Content"',
            'Click "System Voice" dropdown',
            'Click "Customize..."',
            `Find and download "${langName}" voice`,
            'Wait for download to complete',
            'Restart your browser',
            'Return to this page'
          ],
          canOpenSettings: false,
          settingsUrl: ''
        };
      
      default:
        return {
          title: `Install ${langName} Voice`,
          steps: [
            'Open your system settings',
            'Find Text-to-Speech or Speech settings',
            `Download ${langName} voice pack`,
            'Restart your browser',
            'Return to this page'
          ],
          canOpenSettings: false,
          settingsUrl: ''
        };
    }
  };

  const openSystemSettings = (url: string) => {
    if (deviceType === 'android' || deviceType === 'ios') {
      window.location.href = url;
    } else if (deviceType === 'windows') {
      window.open(url, '_blank');
    }
  };

  const testVoice = (langCode: string) => {
    const voice = voices.find(v => v.lang.startsWith(langCode));
    if (!voice) return;

    const testText = {
      'en': 'Hello! I am Stella, your guide.',
      'ta': 'வணக்கம்! நான் ஸ்டெல்லா, உங்கள் வழிகாட்டி.',
      'te': 'స్వాగతం! నేను స్టెల్లా, మీ గైడ్.',
    };

    const text = testText[langCode as keyof typeof testText] || testText.en;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = 1.1;
    utterance.pitch = 1.1;
    
    window.speechSynthesis.speak(utterance);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Voice Setup Wizard</DialogTitle>
          <DialogDescription>
            Set up Tamil and Telugu voices for the best tutorial experience
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Status Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Voice Status</CardTitle>
              <CardDescription>Check which voices are available on your device</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {checking ? (
                <p className="text-sm text-muted-foreground">Checking available voices...</p>
              ) : (
                <>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      {englishAvailable ? (
                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600" />
                      )}
                      <div>
                        <p className="font-medium">English Voice</p>
                        <p className="text-sm text-muted-foreground">Required for English tutorial</p>
                      </div>
                    </div>
                    {englishAvailable && (
                      <Button size="sm" variant="outline" onClick={() => testVoice('en')}>
                        <Volume2 className="w-4 h-4 mr-2" />
                        Test
                      </Button>
                    )}
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      {tamilAvailable ? (
                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600" />
                      )}
                      <div>
                        <p className="font-medium">Tamil Voice (தமிழ்)</p>
                        <p className="text-sm text-muted-foreground">Required for Tamil tutorial</p>
                      </div>
                    </div>
                    {tamilAvailable ? (
                      <Button size="sm" variant="outline" onClick={() => testVoice('ta')}>
                        <Volume2 className="w-4 h-4 mr-2" />
                        Test
                      </Button>
                    ) : (
                      <span className="text-sm text-red-600 font-medium">Not Installed</span>
                    )}
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      {teluguAvailable ? (
                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600" />
                      )}
                      <div>
                        <p className="font-medium">Telugu Voice (తెలుగు)</p>
                        <p className="text-sm text-muted-foreground">Required for Telugu tutorial</p>
                      </div>
                    </div>
                    {teluguAvailable ? (
                      <Button size="sm" variant="outline" onClick={() => testVoice('te')}>
                        <Volume2 className="w-4 h-4 mr-2" />
                        Test
                      </Button>
                    ) : (
                      <span className="text-sm text-red-600 font-medium">Not Installed</span>
                    )}
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Success Message */}
          {allVoicesAvailable && (
            <Alert className="border-green-500 bg-green-50 dark:bg-green-950">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertTitle className="text-green-600">All Voices Available!</AlertTitle>
              <AlertDescription className="text-green-600">
                Your device has all required voices installed. You can use the tutorial in English, Tamil, and Telugu with proper voice narration!
              </AlertDescription>
            </Alert>
          )}

          {/* Installation Instructions */}
          {someVoicesMissing && (
            <>
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Voice Installation Required</AlertTitle>
                <AlertDescription>
                  To use Tamil and Telugu tutorials with voice narration, you need to install voice packs on your device. Follow the instructions below.
                </AlertDescription>
              </Alert>

              {!tamilAvailable && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Download className="w-5 h-5" />
                      {getInstallInstructions('tamil').title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <ol className="space-y-2 list-decimal list-inside">
                      {getInstallInstructions('tamil').steps.map((step, index) => (
                        <li key={index} className="text-sm">{step}</li>
                      ))}
                    </ol>
                    {getInstallInstructions('tamil').canOpenSettings && (
                      <Button 
                        onClick={() => openSystemSettings(getInstallInstructions('tamil').settingsUrl)}
                        className="w-full"
                      >
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Open Settings
                      </Button>
                    )}
                  </CardContent>
                </Card>
              )}

              {!teluguAvailable && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Download className="w-5 h-5" />
                      {getInstallInstructions('telugu').title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <ol className="space-y-2 list-decimal list-inside">
                      {getInstallInstructions('telugu').steps.map((step, index) => (
                        <li key={index} className="text-sm">{step}</li>
                      ))}
                    </ol>
                    {getInstallInstructions('telugu').canOpenSettings && (
                      <Button 
                        onClick={() => openSystemSettings(getInstallInstructions('telugu').settingsUrl)}
                        className="w-full"
                      >
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Open Settings
                      </Button>
                    )}
                  </CardContent>
                </Card>
              )}

              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Need Help?</AlertTitle>
                <AlertDescription>
                  Visit the Voice Diagnostic tool to see all available voices and test them.
                  <div className="mt-2">
                    <Button variant="outline" size="sm" asChild>
                      <a href="/voice-diagnostic" target="_blank">
                        Open Voice Diagnostic
                      </a>
                    </Button>
                  </div>
                </AlertDescription>
              </Alert>
            </>
          )}

          {/* Action Buttons */}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              {allVoicesAvailable ? 'Close' : 'Skip for Now'}
            </Button>
            {allVoicesAvailable && (
              <Button onClick={onClose}>
                Start Tutorial
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

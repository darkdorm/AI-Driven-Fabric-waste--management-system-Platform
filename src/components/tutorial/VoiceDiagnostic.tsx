import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Volume2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface VoiceInfo {
  name: string;
  lang: string;
  localService: boolean;
  default: boolean;
}

export default function VoiceDiagnostic() {
  const [voices, setVoices] = useState<VoiceInfo[]>([]);
  const [testingVoice, setTestingVoice] = useState<string | null>(null);

  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices.map(v => ({
        name: v.name,
        lang: v.lang,
        localService: v.localService,
        default: v.default,
      })));
    };

    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);

    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
    };
  }, []);

  const testVoice = (voiceName: string, lang: string) => {
    setTestingVoice(voiceName);
    
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(v => v.name === voiceName);
    
    if (!voice) return;

    const testText = {
      'en': 'Hello! I am Stella, your guide.',
      'ta': 'வணக்கம்! நான் ஸ்டெல்லா, உங்கள் வழிகாட்டி.',
      'te': 'స్వాగతం! నేను స్టెల్లా, మీ గైడ్.',
    };

    const langPrefix = lang.split('-')[0];
    const text = testText[langPrefix as keyof typeof testText] || testText.en;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = lang;
    utterance.rate = 1.1;
    utterance.pitch = 1.1;
    
    utterance.onend = () => setTestingVoice(null);
    utterance.onerror = () => setTestingVoice(null);

    window.speechSynthesis.speak(utterance);
  };

  const getLanguageVoices = (langPrefix: string) => {
    return voices.filter(v => v.lang.startsWith(langPrefix));
  };

  const englishVoices = getLanguageVoices('en');
  const tamilVoices = getLanguageVoices('ta');
  const teluguVoices = getLanguageVoices('te');

  return (
    <div className="space-y-6 p-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Voice Diagnostic Tool</h2>
        <p className="text-muted-foreground">
          Check which voices are available on your device for Tamil and Telugu speech synthesis.
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">English Voices</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{englishVoices.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {englishVoices.length > 0 ? 'Available' : 'Not found'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Tamil Voices</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tamilVoices.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {tamilVoices.length > 0 ? 'Available' : 'Not found'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Telugu Voices</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{teluguVoices.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {teluguVoices.length > 0 ? 'Available' : 'Not found'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Alerts */}
      {(tamilVoices.length === 0 || teluguVoices.length === 0) && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Missing Voice Packs</AlertTitle>
          <AlertDescription>
            {tamilVoices.length === 0 && teluguVoices.length === 0 && (
              <p>Tamil and Telugu voices are not installed on your device.</p>
            )}
            {tamilVoices.length === 0 && teluguVoices.length > 0 && (
              <p>Tamil voice is not installed on your device.</p>
            )}
            {tamilVoices.length > 0 && teluguVoices.length === 0 && (
              <p>Telugu voice is not installed on your device.</p>
            )}
            <div className="mt-2 space-y-1 text-sm">
              <p className="font-semibold">To install voices:</p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li><strong>Android:</strong> Settings → Language & Input → Text-to-speech → Download voice data</li>
                <li><strong>iOS:</strong> Settings → Accessibility → Spoken Content → Voices → Download Tamil/Telugu</li>
                <li><strong>Chrome:</strong> Settings → Languages → Add Tamil/Telugu</li>
                <li><strong>Windows:</strong> Settings → Time & Language → Speech → Add voices</li>
              </ul>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {(tamilVoices.length > 0 && teluguVoices.length > 0) && (
        <Alert className="border-green-500 bg-green-50 dark:bg-green-950">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <AlertTitle className="text-green-600">All Voices Available</AlertTitle>
          <AlertDescription className="text-green-600">
            Your device has Tamil and Telugu voices installed. Speech synthesis will work properly!
          </AlertDescription>
        </Alert>
      )}

      {/* Voice Lists */}
      <div className="space-y-4">
        {/* English Voices */}
        <Card>
          <CardHeader>
            <CardTitle>English Voices ({englishVoices.length})</CardTitle>
            <CardDescription>Available English voices on your device</CardDescription>
          </CardHeader>
          <CardContent>
            {englishVoices.length === 0 ? (
              <p className="text-sm text-muted-foreground">No English voices found</p>
            ) : (
              <div className="space-y-2">
                {englishVoices.map((voice, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{voice.name}</p>
                      <div className="flex gap-2 mt-1">
                        <Badge variant="outline">{voice.lang}</Badge>
                        {voice.localService && <Badge variant="secondary">Local</Badge>}
                        {voice.default && <Badge variant="default">Default</Badge>}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => testVoice(voice.name, voice.lang)}
                      disabled={testingVoice === voice.name}
                    >
                      <Volume2 className="w-4 h-4 mr-2" />
                      {testingVoice === voice.name ? 'Playing...' : 'Test'}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Tamil Voices */}
        <Card>
          <CardHeader>
            <CardTitle>Tamil Voices ({tamilVoices.length})</CardTitle>
            <CardDescription>Available Tamil voices on your device</CardDescription>
          </CardHeader>
          <CardContent>
            {tamilVoices.length === 0 ? (
              <p className="text-sm text-muted-foreground">No Tamil voices found. Please install Tamil voice pack.</p>
            ) : (
              <div className="space-y-2">
                {tamilVoices.map((voice, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{voice.name}</p>
                      <div className="flex gap-2 mt-1">
                        <Badge variant="outline">{voice.lang}</Badge>
                        {voice.localService && <Badge variant="secondary">Local</Badge>}
                        {voice.default && <Badge variant="default">Default</Badge>}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => testVoice(voice.name, voice.lang)}
                      disabled={testingVoice === voice.name}
                    >
                      <Volume2 className="w-4 h-4 mr-2" />
                      {testingVoice === voice.name ? 'Playing...' : 'Test'}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Telugu Voices */}
        <Card>
          <CardHeader>
            <CardTitle>Telugu Voices ({teluguVoices.length})</CardTitle>
            <CardDescription>Available Telugu voices on your device</CardDescription>
          </CardHeader>
          <CardContent>
            {teluguVoices.length === 0 ? (
              <p className="text-sm text-muted-foreground">No Telugu voices found. Please install Telugu voice pack.</p>
            ) : (
              <div className="space-y-2">
                {teluguVoices.map((voice, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{voice.name}</p>
                      <div className="flex gap-2 mt-1">
                        <Badge variant="outline">{voice.lang}</Badge>
                        {voice.localService && <Badge variant="secondary">Local</Badge>}
                        {voice.default && <Badge variant="default">Default</Badge>}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => testVoice(voice.name, voice.lang)}
                      disabled={testingVoice === voice.name}
                    >
                      <Volume2 className="w-4 h-4 mr-2" />
                      {testingVoice === voice.name ? 'Playing...' : 'Test'}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* All Voices */}
      <Card>
        <CardHeader>
          <CardTitle>All Available Voices ({voices.length})</CardTitle>
          <CardDescription>Complete list of all voices on your device</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-1 max-h-96 overflow-y-auto">
            {voices.map((voice, index) => (
              <div key={index} className="flex items-center justify-between p-2 hover:bg-muted rounded text-sm">
                <div className="flex-1">
                  <span className="font-medium">{voice.name}</span>
                  <span className="text-muted-foreground ml-2">({voice.lang})</span>
                </div>
                <div className="flex gap-1">
                  {voice.localService && <Badge variant="secondary" className="text-xs">Local</Badge>}
                  {voice.default && <Badge variant="default" className="text-xs">Default</Badge>}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

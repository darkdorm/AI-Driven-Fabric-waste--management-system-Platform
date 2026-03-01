// Tutorial translations for multiple languages
export type Language = 'en' | 'ta' | 'te';

export interface LanguageOption {
  code: Language;
  name: string;
  nativeName: string;
  flag: string;
  voiceLang: string;
}

export const languages: LanguageOption[] = [
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    flag: '🇬🇧',
    voiceLang: 'en-US',
  },
  {
    code: 'ta',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    flag: '🇮🇳',
    voiceLang: 'ta-IN',
  },
  {
    code: 'te',
    name: 'Telugu',
    nativeName: 'తెలుగు',
    flag: '🇮🇳',
    voiceLang: 'te-IN',
  },
];

export interface TutorialTranslations {
  dashboard: {
    welcome: {
      title: string;
      message: string;
    };
    totalFabrics: {
      title: string;
      message: string;
    };
    availableFabrics: {
      title: string;
      message: string;
    };
    productionCount: {
      title: string;
      message: string;
    };
    dressModels: {
      title: string;
      message: string;
      tip: string;
    };
    inventory: {
      title: string;
      message: string;
    };
    aiRecommendations: {
      title: string;
      message: string;
    };
    production: {
      title: string;
      message: string;
    };
  };
  inventory: {
    welcome: {
      title: string;
      message: string;
    };
    addButton: {
      title: string;
      message: string;
    };
    fabricCards: {
      title: string;
      message: string;
    };
  };
  recommendations: {
    welcome: {
      title: string;
      message: string;
    };
    generateButton: {
      title: string;
      message: string;
    };
    recommendationsList: {
      title: string;
      message: string;
    };
  };
  production: {
    welcome: {
      title: string;
      message: string;
    };
    recordButton: {
      title: string;
      message: string;
    };
    productionRecords: {
      title: string;
      message: string;
    };
  };
}

export const translations: Record<Language, TutorialTranslations> = {
  en: {
    dashboard: {
      welcome: {
        title: "Welcome! I'm Stella! 👋",
        message: "I'm your personal guide to the AI Fabric Optimization Platform. Let me show you around!",
      },
      totalFabrics: {
        title: "📦 Total Fabrics",
        message: "This shows your total fabric inventory. Keep track of all your materials here!",
      },
      availableFabrics: {
        title: "✅ Available Fabrics",
        message: "These are fabrics ready to use for production. The more available, the more dresses you can make!",
      },
      productionCount: {
        title: "👗 Production Count",
        message: "Track how many garments you've produced. Watch this number grow as you create sustainable fashion!",
      },
      dressModels: {
        title: "🎨 Dress Models",
        message: "These are predefined dress templates. Each shows required fabrics and what you currently have. Green means ready to make!",
        tip: "💡 Tip: This sidebar is visible on larger screens (desktop view)",
      },
      inventory: {
        title: "📋 Fabric Inventory",
        message: "Click here to manage your fabric collection. Add new fabrics, edit details, or remove items.",
      },
      aiRecommendations: {
        title: "🤖 AI Recommendations",
        message: "Our AI analyzes your fabrics and suggests optimal dress designs to minimize waste!",
      },
      production: {
        title: "🏭 Production Tracking",
        message: "Record completed garments here. The system automatically updates inventory and generates sustainability reports!",
      },
    },
    inventory: {
      welcome: {
        title: "Fabric Inventory 📦",
        message: "Manage all your fabric materials here. Add, edit, or remove fabrics from your collection!",
      },
      addButton: {
        title: "➕ Add New Fabric",
        message: "Click here to add new fabric to your inventory. Enter details like type, color, pattern, and dimensions!",
      },
      fabricCards: {
        title: "📋 Your Fabric Collection",
        message: "View all your fabrics here. Each card shows fabric details, dimensions, and availability status!",
      },
    },
    recommendations: {
      welcome: {
        title: "AI Recommendations 🤖",
        message: "Get smart suggestions for optimal fabric usage and dress designs!",
      },
      generateButton: {
        title: "✨ Generate Recommendations",
        message: "Click here to let AI analyze your fabrics and suggest the best dress designs to minimize waste!",
      },
      recommendationsList: {
        title: "💡 Smart Suggestions",
        message: "View AI-generated recommendations showing which dresses you can make with available fabrics!",
      },
    },
    production: {
      welcome: {
        title: "Production Tracking 🏭",
        message: "Record completed garments and track your sustainability impact!",
      },
      recordButton: {
        title: "📝 Record Production",
        message: "When you complete a garment, record it here. The system updates inventory and generates a sustainability document!",
      },
      productionRecords: {
        title: "📊 Production History",
        message: "View all completed garments with fabric usage, waste reduction, and sustainability metrics!",
      },
    },
  },
  ta: {
    dashboard: {
      welcome: {
        title: "வணக்கம்! நான் ஸ்டெல்லா! 👋",
        message: "AI துணி மேம்படுத்தல் தளத்திற்கு உங்கள் தனிப்பட்ட வழிகாட்டி நான். உங்களுக்கு காட்டுகிறேன்!",
      },
      totalFabrics: {
        title: "📦 மொத்த துணிகள்",
        message: "இது உங்கள் மொத்த துணி சரக்குகளைக் காட்டுகிறது. உங்கள் அனைத்து பொருட்களையும் இங்கே கண்காணிக்கவும்!",
      },
      availableFabrics: {
        title: "✅ கிடைக்கும் துணிகள்",
        message: "இவை உற்பத்திக்கு பயன்படுத்த தயாராக உள்ள துணிகள். அதிகமாக கிடைக்கும், அதிக ஆடைகளை நீங்கள் செய்யலாம்!",
      },
      productionCount: {
        title: "👗 உற்பத்தி எண்ணிக்கை",
        message: "நீங்கள் எத்தனை ஆடைகளை உற்பத்தி செய்துள்ளீர்கள் என்பதைக் கண்காணிக்கவும். நீங்கள் நிலையான ஃபேஷனை உருவாக்கும்போது இந்த எண்ணிக்கை வளர்வதைப் பாருங்கள்!",
      },
      dressModels: {
        title: "🎨 ஆடை மாதிரிகள்",
        message: "இவை முன்வரையறுக்கப்பட்ட ஆடை வார்ப்புருக்கள். ஒவ்வொன்றும் தேவையான துணிகளையும் நீங்கள் தற்போது வைத்திருப்பதையும் காட்டுகிறது. பச்சை என்றால் செய்ய தயார்!",
        tip: "💡 குறிப்பு: இந்த பக்கப்பட்டி பெரிய திரைகளில் தெரியும் (டெஸ்க்டாப் காட்சி)",
      },
      inventory: {
        title: "📋 துணி சரக்கு",
        message: "உங்கள் துணி சேகரிப்பை நிர்வகிக்க இங்கே கிளிக் செய்யவும். புதிய துணிகளைச் சேர்க்கவும், விவரங்களைத் திருத்தவும் அல்லது பொருட்களை அகற்றவும்.",
      },
      aiRecommendations: {
        title: "🤖 AI பரிந்துரைகள்",
        message: "எங்கள் AI உங்கள் துணிகளை பகுப்பாய்வு செய்து, கழிவுகளை குறைக்க உகந்த ஆடை வடிவமைப்புகளை பரிந்துரைக்கிறது!",
      },
      production: {
        title: "🏭 உற்பத்தி கண்காணிப்பு",
        message: "முடிக்கப்பட்ட ஆடைகளை இங்கே பதிவு செய்யவும். கணினி தானாகவே சரக்குகளை புதுப்பித்து நிலைத்தன்மை அறிக்கைகளை உருவாக்குகிறது!",
      },
    },
    inventory: {
      welcome: {
        title: "துணி சரக்கு 📦",
        message: "உங்கள் அனைத்து துணி பொருட்களையும் இங்கே நிர்வகிக்கவும். உங்கள் சேகரிப்பில் இருந்து துணிகளைச் சேர்க்கவும், திருத்தவும் அல்லது அகற்றவும்!",
      },
      addButton: {
        title: "➕ புதிய துணி சேர்க்கவும்",
        message: "உங்கள் சரக்குக்கு புதிய துணியைச் சேர்க்க இங்கே கிளிக் செய்யவும். வகை, நிறம், வடிவம் மற்றும் பரிமாணங்கள் போன்ற விவரங்களை உள்ளிடவும்!",
      },
      fabricCards: {
        title: "📋 உங்கள் துணி சேகரிப்பு",
        message: "உங்கள் அனைத்து துணிகளையும் இங்கே பார்க்கவும். ஒவ்வொரு அட்டையும் துணி விவரங்கள், பரிமாணங்கள் மற்றும் கிடைக்கும் நிலையைக் காட்டுகிறது!",
      },
    },
    recommendations: {
      welcome: {
        title: "AI பரிந்துரைகள் 🤖",
        message: "உகந்த துணி பயன்பாடு மற்றும் ஆடை வடிவமைப்புகளுக்கான ஸ்மார்ட் பரிந்துரைகளைப் பெறுங்கள்!",
      },
      generateButton: {
        title: "✨ பரிந்துரைகளை உருவாக்கவும்",
        message: "AI உங்கள் துணிகளை பகுப்பாய்வு செய்து, கழிவுகளை குறைக்க சிறந்த ஆடை வடிவமைப்புகளை பரிந்துரைக்க இங்கே கிளிக் செய்யவும்!",
      },
      recommendationsList: {
        title: "💡 ஸ்மார்ட் பரிந்துரைகள்",
        message: "கிடைக்கும் துணிகளுடன் நீங்கள் எந்த ஆடைகளை செய்யலாம் என்பதைக் காட்டும் AI-உருவாக்கிய பரிந்துரைகளைப் பார்க்கவும்!",
      },
    },
    production: {
      welcome: {
        title: "உற்பத்தி கண்காணிப்பு 🏭",
        message: "முடிக்கப்பட்ட ஆடைகளை பதிவு செய்து உங்கள் நிலைத்தன்மை தாக்கத்தை கண்காணிக்கவும்!",
      },
      recordButton: {
        title: "📝 உற்பத்தியை பதிவு செய்யவும்",
        message: "நீங்கள் ஒரு ஆடையை முடிக்கும்போது, அதை இங்கே பதிவு செய்யவும். கணினி சரக்குகளை புதுப்பித்து நிலைத்தன்மை ஆவணத்தை உருவாக்குகிறது!",
      },
      productionRecords: {
        title: "📊 உற்பத்தி வரலாறு",
        message: "துணி பயன்பாடு, கழிவு குறைப்பு மற்றும் நிலைத்தன்மை அளவீடுகளுடன் முடிக்கப்பட்ட அனைத்து ஆடைகளையும் பார்க்கவும்!",
      },
    },
  },
  te: {
    dashboard: {
      welcome: {
        title: "స్వాగతం! నేను స్టెల్లా! 👋",
        message: "AI ఫాబ్రిక్ ఆప్టిమైజేషన్ ప్లాట్‌ఫారమ్‌కు మీ వ్యక్తిగత గైడ్ నేను. మీకు చూపిస్తాను!",
      },
      totalFabrics: {
        title: "📦 మొత్తం బట్టలు",
        message: "ఇది మీ మొత్తం ఫాబ్రిక్ ఇన్వెంటరీని చూపిస్తుంది. మీ అన్ని మెటీరియల్స్‌ను ఇక్కడ ట్రాక్ చేయండి!",
      },
      availableFabrics: {
        title: "✅ అందుబాటులో ఉన్న బట్టలు",
        message: "ఇవి ఉత్పత్తికి ఉపయోగించడానికి సిద్ధంగా ఉన్న బట్టలు. ఎక్కువ అందుబాటులో ఉంటే, మీరు ఎక్కువ దుస్తులు తయారు చేయవచ్చు!",
      },
      productionCount: {
        title: "👗 ఉత్పత్తి సంఖ్య",
        message: "మీరు ఎన్ని వస్త్రాలను ఉత్పత్తి చేశారో ట్రాక్ చేయండి. మీరు స్థిరమైన ఫ్యాషన్‌ను సృష్టించేటప్పుడు ఈ సంఖ్య పెరగడం చూడండి!",
      },
      dressModels: {
        title: "🎨 దుస్తుల నమూనాలు",
        message: "ఇవి ముందుగా నిర్వచించిన దుస్తుల టెంప్లేట్‌లు. ప్రతి ఒక్కటి అవసరమైన బట్టలను మరియు మీరు ప్రస్తుతం కలిగి ఉన్నవాటిని చూపిస్తుంది. ఆకుపచ్చ అంటే తయారు చేయడానికి సిద్ధంగా ఉంది!",
        tip: "💡 చిట్కా: ఈ సైడ్‌బార్ పెద్ద స్క్రీన్‌లలో కనిపిస్తుంది (డెస్క్‌టాప్ వ్యూ)",
      },
      inventory: {
        title: "📋 ఫాబ్రిక్ ఇన్వెంటరీ",
        message: "మీ ఫాబ్రిక్ సేకరణను నిర్వహించడానికి ఇక్కడ క్లిక్ చేయండి. కొత్త బట్టలను జోడించండి, వివరాలను సవరించండి లేదా అంశాలను తీసివేయండి.",
      },
      aiRecommendations: {
        title: "🤖 AI సిఫార్సులు",
        message: "మా AI మీ బట్టలను విశ్లేషిస్తుంది మరియు వ్యర్థాలను తగ్గించడానికి సరైన దుస్తుల డిజైన్‌లను సూచిస్తుంది!",
      },
      production: {
        title: "🏭 ఉత్పత్తి ట్రాకింగ్",
        message: "పూర్తయిన వస్త్రాలను ఇక్కడ రికార్డ్ చేయండి. సిస్టమ్ స్వయంచాలకంగా ఇన్వెంటరీని నవీకరిస్తుంది మరియు స్థిరత్వ నివేదికలను రూపొందిస్తుంది!",
      },
    },
    inventory: {
      welcome: {
        title: "ఫాబ్రిక్ ఇన్వెంటరీ 📦",
        message: "మీ అన్ని ఫాబ్రిక్ మెటీరియల్స్‌ను ఇక్కడ నిర్వహించండి. మీ సేకరణ నుండి బట్టలను జోడించండి, సవరించండి లేదా తీసివేయండి!",
      },
      addButton: {
        title: "➕ కొత్త ఫాబ్రిక్ జోడించండి",
        message: "మీ ఇన్వెంటరీకి కొత్త ఫాబ్రిక్‌ను జోడించడానికి ఇక్కడ క్లిక్ చేయండి. రకం, రంగు, నమూనా మరియు కొలతలు వంటి వివరాలను నమోదు చేయండి!",
      },
      fabricCards: {
        title: "📋 మీ ఫాబ్రిక్ సేకరణ",
        message: "మీ అన్ని బట్టలను ఇక్కడ చూడండి. ప్రతి కార్డ్ ఫాబ్రిక్ వివరాలు, కొలతలు మరియు లభ్యత స్థితిని చూపిస్తుంది!",
      },
    },
    recommendations: {
      welcome: {
        title: "AI సిఫార్సులు 🤖",
        message: "సరైన ఫాబ్రిక్ వినియోగం మరియు దుస్తుల డిజైన్‌ల కోసం స్మార్ట్ సూచనలను పొందండి!",
      },
      generateButton: {
        title: "✨ సిఫార్సులను రూపొందించండి",
        message: "AI మీ బట్టలను విశ్లేషించి, వ్యర్థాలను తగ్గించడానికి ఉత్తమ దుస్తుల డిజైన్‌లను సూచించడానికి ఇక్కడ క్లిక్ చేయండి!",
      },
      recommendationsList: {
        title: "💡 స్మార్ట్ సూచనలు",
        message: "అందుబాటులో ఉన్న బట్టలతో మీరు ఏ దుస్తులను తయారు చేయవచ్చో చూపించే AI-రూపొందించిన సిఫార్సులను చూడండి!",
      },
    },
    production: {
      welcome: {
        title: "ఉత్పత్తి ట్రాకింగ్ 🏭",
        message: "పూర్తయిన వస్త్రాలను రికార్డ్ చేయండి మరియు మీ స్థిరత్వ ప్రభావాన్ని ట్రాక్ చేయండి!",
      },
      recordButton: {
        title: "📝 ఉత్పత్తిని రికార్డ్ చేయండి",
        message: "మీరు ఒక వస్త్రాన్ని పూర్తి చేసినప్పుడు, దానిని ఇక్కడ రికార్డ్ చేయండి. సిస్టమ్ ఇన్వెంటరీని నవీకరిస్తుంది మరియు స్థిరత్వ పత్రాన్ని రూపొందిస్తుంది!",
      },
      productionRecords: {
        title: "📊 ఉత్పత్తి చరిత్ర",
        message: "ఫాబ్రిక్ వినియోగం, వ్యర్థ తగ్గింపు మరియు స్థిరత్వ మెట్రిక్స్‌తో పూర్తయిన అన్ని వస్త్రాలను చూడండి!",
      },
    },
  },
};

export function getTranslation(lang: Language): TutorialTranslations {
  return translations[lang] || translations.en;
}

export function getLanguageName(code: Language): string {
  const lang = languages.find(l => l.code === code);
  return lang ? lang.nativeName : 'English';
}

export function getVoiceLang(code: Language): string {
  const lang = languages.find(l => l.code === code);
  return lang ? lang.voiceLang : 'en-US';
}

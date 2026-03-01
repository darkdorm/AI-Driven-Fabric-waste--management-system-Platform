# Tamil & Telugu Voice Installation Guide

## Quick Start

### How to Get Tamil and Telugu Voices

The tutorial system uses your device's built-in Text-to-Speech (TTS) voices. To hear Tamil and Telugu narration, you need to install voice packs on your device.

**3 Easy Ways to Install:**

1. **Voice Setup Wizard** (Recommended)
   - Click Help button (?) → "Setup Voice (Tamil/Telugu)"
   - Follow step-by-step instructions
   - Test voices immediately

2. **Voice Diagnostic Tool**
   - Visit `/voice-diagnostic`
   - Check which voices are installed
   - Get installation instructions

3. **Manual Installation**
   - Follow platform-specific instructions below

## Platform-Specific Instructions

### Android Devices

#### Method 1: Google Text-to-Speech (Recommended)

1. Open **Settings** app
2. Scroll to **System** or **Language & Input**
3. Tap **Text-to-speech output**
4. Tap **⚙️** (gear icon) next to **Google Text-to-speech Engine**
5. Tap **Install voice data**
6. Find **Tamil (India)** - தமிழ் (இந்தியா)
7. Tap **Download** (📥)
8. Wait for download (usually 20-50 MB)
9. Repeat for **Telugu (India)** - తెలుగు (భారతదేశం)
10. Return to browser and refresh page

**Quick Settings Link:**
```
Settings → Language & Input → Text-to-speech → Google TTS → Install voice data
```

#### Method 2: Samsung TTS (Samsung Devices)

1. Open **Settings**
2. Go to **General management**
3. Tap **Language and input**
4. Tap **Text-to-speech**
5. Tap **Samsung text-to-speech engine**
6. Tap **Install voice data**
7. Download Tamil and Telugu voices

#### Verification:
```
1. Open Chrome browser
2. Go to your app
3. Click Help (?) → "Setup Voice"
4. Check if Tamil/Telugu show ✅
5. Click "Test" to hear voice
```

---

### iOS Devices (iPhone/iPad)

#### Installation Steps:

1. Open **Settings** app
2. Scroll to **Accessibility**
3. Tap **Spoken Content**
4. Tap **Voices**
5. Tap **Tamil**
6. Download **Tamil (India)** voice
   - Tap the cloud download icon
   - Wait for download (30-60 MB)
7. Go back and tap **Telugu**
8. Download **Telugu (India)** voice
9. Return to Safari and refresh page

**Quick Settings Path:**
```
Settings → Accessibility → Spoken Content → Voices → Tamil/Telugu
```

#### Voice Quality Options:
- **Enhanced**: Better quality, larger file (~60 MB)
- **Standard**: Good quality, smaller file (~30 MB)

**Recommended**: Download Enhanced quality for best pronunciation

#### Verification:
```
1. Open Safari
2. Go to your app
3. Click Help (?) → "Setup Voice"
4. Tamil and Telugu should show ✅
5. Test voices
```

---

### Windows 10/11

#### Installation Steps:

1. Press **Win + I** to open Settings
2. Go to **Time & Language**
3. Click **Speech** (left sidebar)
4. Click **Add voices** button
5. Scroll to find **Tamil (India)**
6. Click **Add** button
7. Wait for download and installation
8. Repeat for **Telugu (India)**
9. Restart your browser
10. Return to the app

**Quick Settings Link:**
```
Settings → Time & Language → Speech → Add voices
```

#### Alternative Method (Windows 11):
1. Open **Settings**
2. Go to **Accessibility**
3. Click **Narrator**
4. Click **Add natural voices**
5. Download Tamil and Telugu

#### Verification:
```
1. Open Edge or Chrome
2. Go to your app
3. Press F12 (Developer Console)
4. Type: speechSynthesis.getVoices()
5. Look for Tamil (ta-IN) and Telugu (te-IN)
```

---

### macOS

#### Installation Steps:

1. Open **System Preferences** (or **System Settings** on macOS 13+)
2. Go to **Accessibility**
3. Click **Spoken Content** (left sidebar)
4. Click **System Voice** dropdown
5. Click **Customize...**
6. Scroll to find **Tamil**
7. Check the box to download
8. Wait for download (50-100 MB)
9. Repeat for **Telugu**
10. Close preferences
11. Restart your browser
12. Return to the app

**Quick Settings Path:**
```
System Preferences → Accessibility → Spoken Content → System Voice → Customize
```

#### Voice Options:
- **Lekha** (Tamil) - Female voice
- **Veena** (Telugu) - Female voice

#### Verification:
```
1. Open Safari or Chrome
2. Go to your app
3. Click Help (?) → "Setup Voice"
4. Check Tamil/Telugu status
5. Test voices
```

---

### Chrome OS (Chromebook)

#### Installation Steps:

1. Open **Settings**
2. Go to **Advanced** → **Accessibility**
3. Click **Manage accessibility features**
4. Scroll to **Text-to-Speech**
5. Click **Speech engines**
6. Enable **Google Text-to-speech**
7. Click **Settings** next to it
8. Download Tamil and Telugu voices
9. Restart Chrome
10. Return to the app

---

### Linux (Ubuntu/Debian)

#### Installation Steps:

1. Open **Terminal**
2. Install espeak-ng:
   ```bash
   sudo apt-get update
   sudo apt-get install espeak-ng
   ```
3. Install Tamil voice:
   ```bash
   sudo apt-get install espeak-ng-data-ta
   ```
4. Install Telugu voice:
   ```bash
   sudo apt-get install espeak-ng-data-te
   ```
5. Restart browser
6. Return to the app

#### Alternative (Festival TTS):
```bash
sudo apt-get install festival
sudo apt-get install festvox-hi-nsk
```

---

## Voice Setup Wizard

### Using the Built-in Wizard

The app includes a Voice Setup Wizard to help you install voices:

1. **Open the Wizard:**
   - Click Help button (?) in bottom-right corner
   - Select "Setup Voice (Tamil/Telugu)"

2. **Check Voice Status:**
   - ✅ Green checkmark = Voice installed
   - ❌ Red X = Voice not installed

3. **Follow Instructions:**
   - Wizard shows platform-specific steps
   - Click "Open Settings" button (if available)
   - Follow numbered steps

4. **Test Voices:**
   - After installation, click "Test" button
   - Should hear sample text in Tamil/Telugu
   - If pronunciation is correct, you're done!

5. **Start Tutorial:**
   - Click "Start Tutorial" button
   - Select language (தமிழ் or తెలుగు)
   - Enjoy voice-guided tutorial!

---

## Voice Diagnostic Tool

### Using the Diagnostic Tool

Visit `/voice-diagnostic` to:

1. **Check Available Voices:**
   - See count of English/Tamil/Telugu voices
   - View complete list of all voices

2. **Test Each Voice:**
   - Click "Test" button next to any voice
   - Hear sample text in that language
   - Verify pronunciation quality

3. **Get Installation Help:**
   - See platform-specific instructions
   - Links to system settings
   - Troubleshooting tips

---

## Troubleshooting

### Issue: Voices Not Showing After Installation

**Solutions:**
1. **Restart Browser:**
   - Close all browser windows
   - Reopen browser
   - Go back to the app

2. **Clear Browser Cache:**
   - Chrome: Settings → Privacy → Clear browsing data
   - Safari: Develop → Empty Caches
   - Edge: Settings → Privacy → Clear browsing data

3. **Reload Voices:**
   - Open browser console (F12)
   - Type: `speechSynthesis.getVoices()`
   - Check if Tamil/Telugu appear in list

### Issue: Voice Sounds Robotic or Wrong

**Possible Causes:**
- Downloaded low-quality voice
- Wrong voice selected
- Voice data corrupted

**Solutions:**
1. **Download Enhanced Quality:**
   - iOS: Download "Enhanced" version
   - Android: Ensure "High quality" selected
   - Windows: Download "Natural" voices

2. **Reinstall Voice:**
   - Delete existing voice
   - Download again
   - Restart browser

3. **Check Voice Selection:**
   - Go to `/voice-diagnostic`
   - Test all Tamil/Telugu voices
   - Find best sounding one

### Issue: Voice Speaks English Instead of Tamil/Telugu

**Cause:** Tamil/Telugu voice not installed

**Solution:**
1. Check console (F12) for error message
2. Look for: "❌ No TA voice found"
3. Follow installation instructions above
4. Verify with Voice Diagnostic tool

### Issue: Download Fails or Stuck

**Solutions:**
1. **Check Internet Connection:**
   - Voice packs are 30-100 MB
   - Need stable connection

2. **Free Up Storage:**
   - Ensure 200+ MB free space
   - Delete unnecessary files

3. **Try Different Network:**
   - Switch to WiFi (if on mobile data)
   - Try different WiFi network

4. **Restart Device:**
   - Sometimes helps with stuck downloads

---

## Voice Quality Comparison

### English Voices
- **Availability**: ✅ Pre-installed on all devices
- **Quality**: ⭐⭐⭐⭐⭐ Excellent
- **Pronunciation**: Perfect
- **File Size**: Built-in (0 MB download)

### Tamil Voices
- **Availability**: ⚠️ Requires installation
- **Quality**: ⭐⭐⭐⭐ Very Good
- **Pronunciation**: Natural (with proper voice)
- **File Size**: 30-60 MB
- **Best Voices**:
  - Google தமிழ் (Android/Chrome)
  - Tamil (India) Enhanced (iOS)
  - Microsoft Tamil (Windows)

### Telugu Voices
- **Availability**: ⚠️ Requires installation
- **Quality**: ⭐⭐⭐⭐ Very Good
- **Pronunciation**: Natural (with proper voice)
- **File Size**: 30-60 MB
- **Best Voices**:
  - Google తెలుగు (Android/Chrome)
  - Telugu (India) Enhanced (iOS)
  - Microsoft Telugu (Windows)

---

## Frequently Asked Questions

### Q: Do I need internet to use voices after installation?
**A:** No! Once installed, voices work offline.

### Q: How much storage do voices need?
**A:** 
- Standard quality: ~30 MB per language
- Enhanced quality: ~60 MB per language
- Total for both: ~120 MB

### Q: Can I use multiple voices for same language?
**A:** Yes! The system will pick the best available voice automatically.

### Q: Will voices slow down my device?
**A:** No. Voices are optimized and use minimal resources.

### Q: Can I delete voices later?
**A:** Yes. Go to same settings and remove voice data.

### Q: Do voices work in all browsers?
**A:** Yes, but Chrome and Safari have best support.

### Q: Why does iOS have better voice quality?
**A:** Apple includes high-quality neural voices.

### Q: Can I change voice speed or pitch?
**A:** The app automatically sets optimal speed (1.1x) and pitch (1.1) for best experience.

---

## Summary

### Installation Checklist

- [ ] Identify your device type (Android/iOS/Windows/Mac)
- [ ] Follow platform-specific instructions
- [ ] Download Tamil voice pack
- [ ] Download Telugu voice pack
- [ ] Restart browser
- [ ] Open Voice Setup Wizard
- [ ] Verify voices show ✅
- [ ] Test Tamil voice
- [ ] Test Telugu voice
- [ ] Start tutorial in your language!

### Quick Links

- **Voice Setup Wizard**: Help (?) → "Setup Voice (Tamil/Telugu)"
- **Voice Diagnostic**: `/voice-diagnostic`
- **Tutorial**: Dashboard → Help (?) → "Restart Tutorial"

---

**Need Help?** 
- Check console logs (F12) for detailed error messages
- Visit Voice Diagnostic tool for real-time status
- Ensure you have stable internet during download

**Remember**: Voice installation is one-time setup. Once installed, voices work forever! 🎙️✨

---

**Version**: 3.2.0  
**Last Updated**: 2025-12-27  
**Status**: ✅ Complete Guide

/**
 * Web Speech API text-to-speech helper with support for regional accents
 * and fallback gracefully if browser synthesizer lacks a specific language.
 */
export function speakText(text: string, langCode: string = 'en'): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      console.warn('Web Speech API is not supported in this browser.');
      resolve();
      return;
    }

    // Cancel any active speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.85; // Slightly slower pace for elderly comfort
    utterance.pitch = 1.0;

    // Map language code to BCP-47
    const langMap: Record<string, string> = {
      en: 'en-IN',
      hi: 'hi-IN',
      kn: 'kn-IN',
      ta: 'ta-IN',
      te: 'te-IN',
      as: 'as-IN',
      lus: 'en-IN' // fallback for Mizo if native TTS is missing
    };

    utterance.lang = langMap[langCode] || 'en-IN';

    // Try finding matching voice
    const voices = window.speechSynthesis.getVoices();
    const match = voices.find(v => v.lang.startsWith(utterance.lang) || v.lang.startsWith(langCode));
    if (match) {
      utterance.voice = match;
    }

    utterance.onend = () => resolve();
    utterance.onerror = (e) => {
      console.warn('Speech synthesis error or interrupted:', e);
      resolve();
    };

    window.speechSynthesis.speak(utterance);
  });
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

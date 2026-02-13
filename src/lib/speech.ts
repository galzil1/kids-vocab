/**
 * Text-to-speech using the Web Speech API.
 * Speaks the word in English, then optionally the example sentence.
 */
export function speak(word: string, example?: string | null): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    console.warn('Speech synthesis not supported');
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(word);
  utterance.lang = 'en-US';
  utterance.rate = 0.9;
  if (example?.trim()) {
    utterance.onend = () => {
      const ex = new SpeechSynthesisUtterance(example.trim());
      ex.lang = 'en-US';
      ex.rate = 0.85;
      window.speechSynthesis.speak(ex);
    };
  }
  window.speechSynthesis.speak(utterance);
}

export function isSpeechSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return 'speechSynthesis' in window;
}

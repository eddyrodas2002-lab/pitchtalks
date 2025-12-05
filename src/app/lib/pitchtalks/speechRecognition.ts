// Speech Recognition utility using Web Speech API

export class SpeechRecognitionService {
  private recognition: any;
  private isListening: boolean = false;
  private onResultCallback: ((text: string) => void) | null = null;
  private onErrorCallback: ((error: string) => void) | null = null;

  constructor() {
    // Check if browser supports speech recognition
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = false;
        this.recognition.interimResults = false;
        this.recognition.lang = 'en-US';

        this.recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          if (this.onResultCallback) {
            this.onResultCallback(transcript.trim());
          }
        };

        this.recognition.onerror = (event: any) => {
          let errorMessage = 'Speech recognition error';
          if (event.error === 'no-speech') {
            errorMessage = 'No speech detected. Please try again.';
          } else if (event.error === 'audio-capture') {
            errorMessage = 'No microphone found. Please check your microphone.';
          } else if (event.error === 'not-allowed') {
            errorMessage = 'Microphone permission denied. Please allow microphone access.';
          }
          if (this.onErrorCallback) {
            this.onErrorCallback(errorMessage);
          }
          this.isListening = false;
        };

        this.recognition.onend = () => {
          this.isListening = false;
        };
      }
    }
  }

  isSupported(): boolean {
    if (typeof window === 'undefined') return false;
    
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const isSupported = !!SpeechRecognition;
    
    // Debug log in development
    if (process.env.NODE_ENV === 'development') {
      console.log('🎤 Speech Recognition Check:', {
        supported: isSupported,
        hasSpeechRecognition: !!(window as any).SpeechRecognition,
        hasWebkitSpeechRecognition: !!(window as any).webkitSpeechRecognition,
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown'
      });
    }
    
    return isSupported;
  }

  startListening(onResult: (text: string) => void, onError: (error: string) => void): void {
    if (!this.isSupported()) {
      onError('Speech recognition is not supported in this browser.');
      return;
    }

    if (this.isListening) {
      this.stopListening();
    }

    this.onResultCallback = onResult;
    this.onErrorCallback = onError;
    this.isListening = true;

    try {
      this.recognition.start();
    } catch (error) {
      this.isListening = false;
      onError('Failed to start speech recognition. Please try again.');
    }
  }

  stopListening(): void {
    if (this.recognition && this.isListening) {
      try {
        this.recognition.stop();
      } catch (error) {
        // Ignore errors when stopping
      }
      this.isListening = false;
    }
  }

  getIsListening(): boolean {
    return this.isListening;
  }
}


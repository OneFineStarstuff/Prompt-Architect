import { useState, useEffect, useRef, useCallback } from 'react';
import { useToast } from '../components/ui/Toast';

interface IWindow extends Window {
  SpeechRecognition?: any;
  webkitSpeechRecognition?: any;
}

export interface UseWebSpeechToTextOptions {
  lang?: string;
  continuous?: boolean;
  interimResults?: boolean;
  onResult?: (transcript: string, isFinal: boolean) => void;
  onError?: (error: string) => void;
}

export interface UseWebSpeechToTextReturn {
  isListening: boolean;
  transcript: string;
  interimTranscript: string;
  fullTranscript: string;
  isSupported: boolean;
  error: string | null;
  startListening: () => void;
  stopListening: () => void;
  toggleListening: () => void;
  resetTranscript: () => void;
  setTranscript: (text: string) => void;
}

/**
 * Custom React hook utilizing the Web Speech API (SpeechRecognition / webkitSpeechRecognition)
 * for real-time speech-to-text dictation and prompt template generation.
 */
export const useWebSpeechToText = (
  options: UseWebSpeechToTextOptions = {}
): UseWebSpeechToTextReturn => {
  const {
    lang = 'en-US',
    continuous = true,
    interimResults = true,
    onResult,
    onError,
  } = options;

  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [isSupported, setIsSupported] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const { addToast } = useToast();

  useEffect(() => {
    const win = typeof window !== 'undefined' ? (window as unknown as IWindow) : null;
    const SpeechRecognitionClass = win?.SpeechRecognition || win?.webkitSpeechRecognition;

    if (!SpeechRecognitionClass) {
      setIsSupported(false);
      return;
    }

    try {
      const recognition = new SpeechRecognitionClass();
      recognition.continuous = continuous;
      recognition.interimResults = interimResults;
      recognition.lang = lang;

      recognition.onstart = () => {
        setIsListening(true);
        setError(null);
      };

      recognition.onend = () => {
        setIsListening(false);
        setInterimTranscript('');
      };

      recognition.onerror = (event: any) => {
        const errorMsg = event.error || 'Unknown speech recognition error';
        setError(errorMsg);
        setIsListening(false);
        if (onError) onError(errorMsg);

        if (errorMsg === 'not-allowed') {
          addToast('Microphone access was denied. Please allow microphone permissions in your browser.', 'error');
        } else if (errorMsg !== 'no-speech') {
          addToast(`Speech recognition error: ${errorMsg}`, 'warning');
        }
      };

      recognition.onresult = (event: any) => {
        let finalChunk = '';
        let interimChunk = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const result = event.results[i];
          if (result.isFinal) {
            finalChunk += result[0].transcript;
          } else {
            interimChunk += result[0].transcript;
          }
        }

        if (finalChunk) {
          setTranscript((prev) => {
            const separator = prev && !prev.endsWith(' ') && !prev.endsWith('\n') ? ' ' : '';
            const updated = prev + separator + finalChunk.trim();
            if (onResult) onResult(updated, true);
            return updated;
          });
        }

        setInterimTranscript(interimChunk);
        if (interimChunk && onResult) {
          onResult(interimChunk, false);
        }
      };

      recognitionRef.current = recognition;
    } catch (e: any) {
      setIsSupported(false);
      setError(e.message);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore cleanup errors
        }
      }
    };
  }, [lang, continuous, interimResults, onResult, onError, addToast]);

  const startListening = useCallback(() => {
    if (!isSupported || !recognitionRef.current) {
      addToast(
        'Web Speech API is not supported in this browser. Please use Chrome, Edge, or a browser with SpeechRecognition support.',
        'warning'
      );
      return;
    }

    try {
      setError(null);
      recognitionRef.current.start();
      addToast('Voice dictation active. Speak clearly into your microphone...', 'info');
    } catch (e: any) {
      // If already started, ignore InvalidStateError
      if (e.name !== 'InvalidStateError') {
        setError(e.message);
      }
    }
  }, [isSupported, addToast]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
        setIsListening(false);
      } catch {
        // ignore
      }
    }
  }, []);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  const resetTranscript = useCallback(() => {
    setTranscript('');
    setInterimTranscript('');
    setError(null);
  }, []);

  const fullTranscript = transcript + (interimTranscript ? ` ${interimTranscript}` : '');

  return {
    isListening,
    transcript,
    interimTranscript,
    fullTranscript,
    isSupported,
    error,
    startListening,
    stopListening,
    toggleListening,
    resetTranscript,
    setTranscript,
  };
};

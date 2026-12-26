import { useCallback, useEffect, useRef, useState } from 'react';

// The Web Speech API is not in TypeScript's DOM lib, so the parts this hook
// touches are declared here rather than pulling in a dependency.
interface SpeechRecognitionAlternative {
  transcript: string;
}

interface SpeechRecognitionResult {
  readonly length: number;
  readonly isFinal: boolean;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionResultList {
  readonly length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionEventLike extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEventLike extends Event {
  readonly error: string;
}

interface SpeechRecognitionLike extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

function getConstructor(): SpeechRecognitionConstructor | undefined {
  if (typeof window === 'undefined') return undefined;
  return window.SpeechRecognition ?? window.webkitSpeechRecognition;
}

const messages: Record<string, string> = {
  'not-allowed':
    'Your browser blocked the microphone. Allow access in the address bar, then try again.',
  'service-not-allowed':
    'Your browser blocked the microphone. Allow access in the address bar, then try again.',
  'no-speech': 'Nothing came through. Try speaking a little closer to the mic.',
  'audio-capture': 'No microphone was found on this device.',
  network: 'Speech recognition needs a connection and could not reach it.',
  aborted: '',
};

export interface UseSpeechRecognitionOptions {
  /** Called with each finished phrase, so callers can append it to a field. */
  onPhrase?: (phrase: string) => void;
  lang?: string;
}

export function useSpeechRecognition({
  onPhrase,
  lang,
}: UseSpeechRecognitionOptions = {}) {
  const [supported] = useState(() => getConstructor() !== undefined);
  const [listening, setListening] = useState(false);
  const [partial, setPartial] = useState('');
  const [error, setError] = useState('');
  const recognition = useRef<SpeechRecognitionLike | null>(null);
  // Kept in a ref so restarting recognition never needs a fresh instance.
  const phraseHandler = useRef(onPhrase);
  phraseHandler.current = onPhrase;

  useEffect(() => {
    const Recognition = getConstructor();
    if (!Recognition) return;

    const instance = new Recognition();
    instance.lang = lang ?? navigator.language ?? 'en-US';
    // Short bursts rather than a continuous stream: a parent describing a
    // symptom pauses often, and continuous mode keeps the mic hot through it.
    instance.continuous = false;
    instance.interimResults = true;
    instance.maxAlternatives = 1;

    instance.onresult = (event) => {
      let finished = '';
      let pending = '';
      for (
        let index = event.resultIndex;
        index < event.results.length;
        index++
      ) {
        const result = event.results[index];
        const text = result[0]?.transcript ?? '';
        if (result.isFinal) finished += text;
        else pending += text;
      }
      setPartial(pending);
      const trimmed = finished.trim();
      if (trimmed) {
        phraseHandler.current?.(trimmed);
        setPartial('');
      }
    };

    instance.onerror = (event) => {
      const message = messages[event.error];
      setError(message ?? 'The microphone stopped unexpectedly.');
      setListening(false);
      setPartial('');
    };

    instance.onend = () => {
      setListening(false);
      setPartial('');
    };

    recognition.current = instance;
    return () => {
      instance.onresult = null;
      instance.onerror = null;
      instance.onend = null;
      instance.abort();
      recognition.current = null;
    };
  }, [lang]);

  const start = useCallback(() => {
    if (!recognition.current) return;
    setError('');
    try {
      recognition.current.start();
      setListening(true);
    } catch {
      // start() throws if recognition is already running; treat it as live.
      setListening(true);
    }
  }, []);

  const stop = useCallback(() => {
    recognition.current?.stop();
    setListening(false);
    setPartial('');
  }, []);

  const toggle = useCallback(() => {
    if (listening) stop();
    else start();
  }, [listening, start, stop]);

  return { supported, listening, partial, error, start, stop, toggle };
}

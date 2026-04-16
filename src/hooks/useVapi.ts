import { useEffect, useState, useRef, useCallback } from 'react';

interface VapiCallState {
  isCallActive: boolean;
  isCallLoading: boolean;
  error: string | null;
  callDuration: number;
  callTranscript: string[];
  volume: number;
  lastResponse: string | null;
}

interface VapiConfig {
  publicKey: string;
  assistantId?: string;
  phoneNumber?: string;
  name?: string;
}

export const useVapi = (config: VapiConfig) => {
  const [state, setState] = useState<VapiCallState>({
    isCallActive: false,
    isCallLoading: false,
    error: null,
    callDuration: 0,
    callTranscript: [],
    volume: 0,
    lastResponse: null,
  });

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
  const speechRecognitionRef = useRef<any>(null);
  const durationIntervalRef = useRef<ReturnType<typeof setInterval>>();
  const sessionIdRef = useRef<string>(`session-${Date.now()}`);

  // Initialize Web Audio API and Speech Recognition
  useEffect(() => {
    const initializeAudio = async () => {
      try {
        // Request microphone permission
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
        streamRef.current = stream;

        // Create audio context
        /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
        const audioContext = new ((window as any).AudioContext || (window as any).webkitAudioContext)();
        audioContextRef.current = audioContext;

        // Setup speech recognition
        /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
        const SpeechRecognition =
          (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (SpeechRecognition) {
          const recognition = new SpeechRecognition();
          recognition.continuous = false;
          recognition.interimResults = true;
          recognition.language = 'en-US';
          speechRecognitionRef.current = recognition;
          console.log('✅ Speech Recognition initialized');
        }

        // Setup media recorder
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;
        console.log('✅ Audio system initialized - Vapi Local Ready');
      } catch (err) {
        /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
        const errorMsg =
          (err as any).name === 'NotAllowedError' ? 'Microphone permission denied' : (err as any).message;
        setState((prev) => ({ ...prev, error: errorMsg }));
        console.error('❌ Audio initialization failed:', errorMsg);
      }
    };

    initializeAudio();

    return () => {
      // Cleanup
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
    };
  }, []);

  // Process transcript with backend
  const processAudioWithBackend = useCallback(async (transcript: string) => {
    try {
      console.log('📡 Sending to backend:', transcript);
      setState((prev) => ({ ...prev, isCallLoading: true }));

      const response = await fetch('http://localhost:3001/api/vapi/process-audio', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          sessionId: sessionIdRef.current,
          transcript,
        }),
      });

      if (!response.ok) {
        throw new Error(`Backend error: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('✅ Backend response:', data);

      if (data.response) {
        // Update state with response
        setState((prev) => ({
          ...prev,
          lastResponse: data.response,
          isCallLoading: false,
        }));

        // Convert text response to speech using Web Speech API
        synthesizeSpeech(data.response);
      }
    } catch (err) {
      setState((prev) => ({
        ...prev,
        error: `Processing error: ${(err as any).message}`,
        isCallLoading: false,
      }));
      console.error('❌ Backend processing error:', err);
    }
  }, []);

  // Convert text response to speech
  const synthesizeSpeech = (text: string) => {
    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      utterance.onstart = () => {
        console.log('🔊 Playing response...');
      };

      utterance.onend = () => {
        console.log('✅ Response playback complete');
        setState((prev) => ({ ...prev, isCallActive: false }));
      };

      /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
      utterance.onerror = (event: any) => {
        console.error('❌ Speech synthesis error:', event.error);
      };

      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.error('❌ Text-to-speech error:', err);
    }
  };

  // Start web call (using local audio)
  const startWebCall = useCallback(async () => {
    if (!mediaRecorderRef.current) {
      setState((prev) => ({ ...prev, error: 'Audio system not ready' }));
      return;
    }

    try {
      setState((prev) => ({
        ...prev,
        isCallLoading: true,
        error: null,
        callDuration: 0,
        callTranscript: [],
        lastResponse: null,
      }));

      console.log('🎤 Starting voice call with local Vapi...');

      // Start timer
      durationIntervalRef.current = setInterval(() => {
        setState((prev) => ({ ...prev, callDuration: prev.callDuration + 1 }));
      }, 1000);

      // Start recording
      mediaRecorderRef.current.start();
      setState((prev) => ({ ...prev, isCallActive: true, isCallLoading: false }));
      console.log('🔴 Recording started - listening for speech');

      // Start speech recognition
      if (speechRecognitionRef.current) {
        let finalTranscript = '';
        let interimTranscript = '';

        speechRecognitionRef.current.onstart = () => {
          console.log('🎧 Listening...');
        };

        /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
        speechRecognitionRef.current.onresult = (event: any) => {
          interimTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += transcript + ' ';
            } else {
              interimTranscript += transcript;
            }
          }

          // Update transcript display
          const displayTranscript = finalTranscript + interimTranscript;
          setState((prev) => ({
            ...prev,
            callTranscript: displayTranscript.trim() ? [displayTranscript.trim()] : [],
          }));
        };

        /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
        speechRecognitionRef.current.onerror = (event: any) => {
          console.error('❌ Speech recognition error:', event.error);
        };

        speechRecognitionRef.current.onend = async () => {
          console.log('🟢 Speech recognition ended, processing...');
          mediaRecorderRef.current?.stop();

          if (finalTranscript.trim()) {
            // Send to backend for processing
            await processAudioWithBackend(finalTranscript.trim());
          } else {
            setState((prev) => ({
              ...prev,
              error: 'No speech detected. Please try again.',
              isCallActive: false,
            }));
          }
        };

        speechRecognitionRef.current.start();
      }
    } catch (err) {
      /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
      setState((prev) => ({
        ...prev,
        error: (err as any).message,
        isCallLoading: false,
        isCallActive: false,
      }));
      console.error('❌ Error starting call:', err);
    }
  }, [processAudioWithBackend]);

  // End call
  const endCall = useCallback(async () => {
    try {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }

      if (speechRecognitionRef.current) {
        speechRecognitionRef.current.stop();
      }

      // Stop speech synthesis if playing
      window.speechSynthesis.cancel();

      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }

      setState((prev) => ({ ...prev, isCallActive: false, isCallLoading: false }));
      console.log('⏹️ Call ended');
    } catch (err) {
      /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
      setState((prev) => ({ ...prev, error: (err as any).message }));
      console.error('❌ Error ending call:', err);
    }
  }, []);

  // Start phone call (not supported in local implementation)
  const startPhoneCall = useCallback(async (phoneNumber: string) => {
    setState((prev) => ({
      ...prev,
      error: 'Phone calls require Vapi SDK. Web calls are available with local audio.',
    }));
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  // Clear transcript
  const clearTranscript = useCallback(() => {
    setState((prev) => ({ ...prev, callTranscript: [] }));
  }, []);

  return {
    ...state,
    startPhoneCall,
    startWebCall,
    endCall,
    clearError,
    clearTranscript,
  };
};

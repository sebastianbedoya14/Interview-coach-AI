
import { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { arrayBufferToBase64, base64ToArrayBuffer, convertFloat32ToInt16, createAudioContext } from '../utils/audioUtils';

export interface InterviewConfig {
  industry?: string;
  role?: string;
  difficulty?: string;
  durationMinutes?: number;
}

export interface TranscriptItem {
  speaker: 'user' | 'ai';
  text: string;
  timestamp: number;
}

interface UseLiveSessionProps {
  onSessionEnd?: (blob: Blob, transcript: TranscriptItem[]) => void;
}

interface UseLiveSessionReturn {
  isConnected: boolean;
  isSpeaking: boolean;
  isUserSpeaking: boolean;
  volume: number;
  connect: (config?: InterviewConfig) => Promise<void>;
  disconnect: () => void;
  error: string | null;
}

export const useLiveSession = ({ onSessionEnd }: UseLiveSessionProps = {}): UseLiveSessionReturn => {
  const [isConnected, setIsConnected] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isUserSpeaking, setIsUserSpeaking] = useState(false);
  const [volume, setVolume] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Refs for audio management
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const sessionRef = useRef<any>(null); 
  
  // Playback scheduling
  const nextStartTimeRef = useRef<number>(0);
  const scheduledSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  // Recording Refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recorderDestinationRef = useRef<MediaStreamAudioDestinationNode | null>(null);

  // Transcription Refs
  const transcriptRef = useRef<TranscriptItem[]>([]);
  const currentInputTranscription = useRef('');
  const currentOutputTranscription = useRef('');

  // Cleanup function
  const cleanup = useCallback(() => {
    console.log('Cleaning up Live Session...');
    
    // Stop Recorder first
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
        // The 'stop' event listener will handle the blob creation.
        // We do NOT set mediaRecorderRef.current to null here immediately because onstop needs it contextually,
        // but we can clear it after a delay or let the next connect reset it.
    }
    
    // Close session
    if (sessionRef.current) {
        sessionRef.current.then((session: any) => {
            if (session && typeof session.close === 'function') {
                session.close();
            }
        }).catch((e: any) => console.error("Error closing session:", e));
        sessionRef.current = null;
    }

    // Stop input
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (sourceRef.current) {
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    if (inputAudioContextRef.current) {
      inputAudioContextRef.current.close();
      inputAudioContextRef.current = null;
    }

    // Stop output
    scheduledSourcesRef.current.forEach(source => {
      try { source.stop(); } catch (e) {}
    });
    scheduledSourcesRef.current.clear();
    
    if (outputAudioContextRef.current) {
      outputAudioContextRef.current.close();
      outputAudioContextRef.current = null;
    }

    setIsConnected(false);
    setIsSpeaking(false);
    setVolume(0);
  }, []);

  const connect = useCallback(async (config?: InterviewConfig) => {
    try {
      setError(null);
      transcriptRef.current = []; // Reset transcript
      currentInputTranscription.current = '';
      currentOutputTranscription.current = '';

      if (!process.env.API_KEY) {
        throw new Error("API Key is missing");
      }

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

      // 1. Setup Audio Contexts
      inputAudioContextRef.current = createAudioContext(16000);
      outputAudioContextRef.current = createAudioContext(24000);

      // 2. Get Microphone Stream
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      // --- Recording Setup ---
      const outputCtx = outputAudioContextRef.current;
      const recorderDestination = outputCtx.createMediaStreamDestination();
      recorderDestinationRef.current = recorderDestination;

      const micSource = outputCtx.createMediaStreamSource(stream);
      micSource.connect(recorderDestination);

      recordedChunksRef.current = [];
      let mimeType = 'audio/webm';
      if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
        mimeType = 'audio/webm;codecs=opus';
      } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
        mimeType = 'audio/mp4';
      }
      
      const recorder = new MediaRecorder(recorderDestination.stream, { mimeType });
      
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: mimeType });
        if (onSessionEnd) {
            // Pass both blob and transcript
            onSessionEnd(blob, transcriptRef.current);
        }
      };
      
      recorder.start();
      mediaRecorderRef.current = recorder;
      // -----------------------

      // 3. Construct System Instruction
      let systemInstructionText = "You are an expert, empathetic job interview coach. Conduct a practice interview in English.";
      if (config) {
        if (config.role) systemInstructionText += ` The user is applying for a ${config.role} position.`;
        if (config.industry) systemInstructionText += ` The industry is ${config.industry}.`;
        if (config.difficulty) systemInstructionText += ` Calibrate your questions for a ${config.difficulty} level candidate.`;
        if (config.durationMinutes) systemInstructionText += ` The session is scheduled for approximately ${config.durationMinutes} minutes, so pace the interview accordingly.`;
      }
      systemInstructionText += " Be professional but encouraging. Keep responses concise to allow the user to speak more.";

      // 4. Connect to Live API
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
            },
            // Use the string format as per docs, or { parts: [{ text: ... }] } if required by a specific client version.
            // Using string here to match the prompt's examples.
            systemInstruction: { parts: [{ text: systemInstructionText }] },
            // FIX: Pass empty objects to enable transcription. Do not include 'model'.
            inputAudioTranscription: { },
            outputAudioTranscription: { },
        },
        callbacks: {
          onopen: async () => {
            console.log('Gemini Live Session Opened');
            setIsConnected(true);
            
            // Setup Input Processing
            if (!inputAudioContextRef.current || !mediaStreamRef.current) return;
            
            const inputCtx = inputAudioContextRef.current;
            const source = inputCtx.createMediaStreamSource(mediaStreamRef.current);
            sourceRef.current = source;

            const processor = inputCtx.createScriptProcessor(4096, 1, 1);
            processorRef.current = processor;

            processor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              
              // Volume Calc
              let sum = 0;
              for(let i=0; i<inputData.length; i++) {
                  sum += inputData[i] * inputData[i];
              }
              const rms = Math.sqrt(sum / inputData.length);
              setVolume(v => Math.max(0.1, rms * 5)); 
              setIsUserSpeaking(rms > 0.02);

              // Convert to PCM 16kHz
              const pcm16 = convertFloat32ToInt16(inputData);
              const base64Data = arrayBufferToBase64(pcm16.buffer);

              sessionPromise.then(session => {
                  session.sendRealtimeInput({
                      media: {
                          mimeType: 'audio/pcm;rate=16000',
                          data: base64Data
                      }
                  });
              });
            };

            source.connect(processor);
            processor.connect(inputCtx.destination);
          },
          onmessage: async (msg: LiveServerMessage) => {
            // Handle Transcription
            if (msg.serverContent?.outputTranscription) {
                currentOutputTranscription.current += msg.serverContent.outputTranscription.text;
            } else if (msg.serverContent?.inputTranscription) {
                currentInputTranscription.current += msg.serverContent.inputTranscription.text;
            }

            if (msg.serverContent?.turnComplete) {
                // Commit transcriptions
                if (currentInputTranscription.current.trim()) {
                    transcriptRef.current.push({
                        speaker: 'user',
                        text: currentInputTranscription.current.trim(),
                        timestamp: Date.now()
                    });
                    currentInputTranscription.current = '';
                }
                if (currentOutputTranscription.current.trim()) {
                    transcriptRef.current.push({
                        speaker: 'ai',
                        text: currentOutputTranscription.current.trim(),
                        timestamp: Date.now()
                    });
                    currentOutputTranscription.current = '';
                }
            }

            // Handle Audio Output
            const outputCtx = outputAudioContextRef.current;
            if (!outputCtx) return;

            const base64Audio = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio) {
              setIsSpeaking(true);
              const audioData = base64ToArrayBuffer(base64Audio);
              
              const int16Data = new Int16Array(audioData);
              const float32Data = new Float32Array(int16Data.length);
              for (let i = 0; i < int16Data.length; i++) {
                float32Data[i] = int16Data[i] / 32768.0;
              }

              const audioBuffer = outputCtx.createBuffer(1, float32Data.length, 24000);
              audioBuffer.getChannelData(0).set(float32Data);

              const source = outputCtx.createBufferSource();
              source.buffer = audioBuffer;
              
              source.connect(outputCtx.destination);
              if (recorderDestinationRef.current) {
                  source.connect(recorderDestinationRef.current);
              }
              
              const currentTime = outputCtx.currentTime;
              if (nextStartTimeRef.current < currentTime) {
                nextStartTimeRef.current = currentTime;
              }
              
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              
              scheduledSourcesRef.current.add(source);

              source.onended = () => {
                scheduledSourcesRef.current.delete(source);
                if (scheduledSourcesRef.current.size === 0) {
                  setIsSpeaking(false);
                }
              };
            }

            if (msg.serverContent?.interrupted) {
              console.log('Model interrupted');
              scheduledSourcesRef.current.forEach(s => {
                  try { s.stop(); } catch (e) {}
              });
              scheduledSourcesRef.current.clear();
              nextStartTimeRef.current = 0;
              setIsSpeaking(false);
            }
          },
          onclose: () => {
            console.log('Session closed');
            // We don't auto-cleanup here to avoid state update loops during unmount
          },
          onerror: (err) => {
            console.error('Session error', err);
            setError('Connection error occurred.');
          }
        }
      });
      
      sessionRef.current = sessionPromise;

    } catch (e: any) {
      console.error(e);
      setError(e.message || "Failed to connect");
      cleanup();
    }
  }, [cleanup, onSessionEnd]);

  useEffect(() => {
    return () => cleanup();
  }, [cleanup]);

  return {
    isConnected,
    isSpeaking,
    isUserSpeaking,
    volume,
    connect,
    disconnect: cleanup,
    error
  };
};

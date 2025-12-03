import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Mic, Square, Play, Pause, RotateCcw, Volume2, AlertCircle, Check } from "lucide-react";

interface AudioRecorderProps {
  onRecordingComplete: (audioBlob: Blob, duration: number) => void;
  maxDuration?: number;
  className?: string;
}

type RecorderState = "idle" | "checking" | "ready" | "recording" | "paused" | "completed" | "error";

export function AudioRecorder({ 
  onRecordingComplete, 
  maxDuration = 180,
  className 
}: AudioRecorderProps) {
  const [state, setState] = useState<RecorderState>("idle");
  const [duration, setDuration] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationRef = useRef<number | null>(null);

  const cleanup = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    if (audioContextRef.current?.state !== 'closed') {
      audioContextRef.current?.close();
    }
    if (audioUrl) URL.revokeObjectURL(audioUrl);
  }, [audioUrl]);

  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  const checkMicrophone = async () => {
    setState("checking");
    setError(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Set up audio analysis
      audioContextRef.current = new AudioContext();
      analyserRef.current = audioContextRef.current.createAnalyser();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      source.connect(analyserRef.current);
      analyserRef.current.fftSize = 256;

      // Test recording briefly
      const testRecorder = new MediaRecorder(stream);
      testRecorder.start();
      
      setTimeout(() => {
        testRecorder.stop();
        stream.getTracks().forEach(track => track.stop());
        setState("ready");
      }, 500);

    } catch (err) {
      console.error("Microphone error:", err);
      setError("Could not access microphone. Please check your browser permissions.");
      setState("error");
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: { 
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true 
        } 
      });

      // Set up real-time audio level visualization
      audioContextRef.current = new AudioContext();
      analyserRef.current = audioContextRef.current.createAnalyser();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      source.connect(analyserRef.current);
      analyserRef.current.fftSize = 256;

      const updateAudioLevel = () => {
        if (!analyserRef.current) return;
        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(dataArray);
        const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
        setAudioLevel(average / 255);
        animationRef.current = requestAnimationFrame(updateAudioLevel);
      };
      updateAudioLevel();

      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        onRecordingComplete(audioBlob, duration);
        stream.getTracks().forEach(track => track.stop());
        if (animationRef.current) cancelAnimationFrame(animationRef.current);
      };

      mediaRecorderRef.current.start(100);
      setState("recording");
      setDuration(0);

      timerRef.current = setInterval(() => {
        setDuration(d => {
          if (d >= maxDuration) {
            stopRecording();
            return d;
          }
          return d + 1;
        });
      }, 1000);

    } catch (err) {
      console.error("Recording error:", err);
      setError("Failed to start recording. Please try again.");
      setState("error");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && state === "recording") {
      mediaRecorderRef.current.stop();
      if (timerRef.current) clearInterval(timerRef.current);
      setState("completed");
    }
  };

  const resetRecording = () => {
    cleanup();
    setDuration(0);
    setAudioUrl(null);
    audioChunksRef.current = [];
    setState("ready");
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardContent className="p-6">
        {/* Mic Check Guidance */}
        {state === "idle" && (
          <div className="text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
              <Mic className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Ready to Record?</h3>
              <p className="text-sm text-muted-foreground mt-1">
                First, let's check that your microphone is working properly.
              </p>
            </div>
            <Button onClick={checkMicrophone} data-testid="button-check-mic">
              <Volume2 className="w-4 h-4 mr-2" />
              Check Microphone
            </Button>
          </div>
        )}

        {state === "checking" && (
          <div className="text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center animate-pulse">
              <Mic className="w-8 h-8 text-primary" />
            </div>
            <p className="text-sm text-muted-foreground">Checking microphone...</p>
          </div>
        )}

        {state === "ready" && (
          <div className="text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/10 flex items-center justify-center">
              <Check className="w-8 h-8 text-emerald-500" />
            </div>
            <div>
              <h3 className="font-semibold text-lg text-emerald-600 dark:text-emerald-400">Microphone Ready!</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Click the button below to start recording your read-aloud.
              </p>
            </div>
            <Button 
              onClick={startRecording} 
              size="lg"
              className="w-full max-w-xs"
              data-testid="button-start-recording"
            >
              <Mic className="w-5 h-5 mr-2" />
              Start Recording
            </Button>
          </div>
        )}

        {state === "recording" && (
          <div className="text-center space-y-6">
            {/* Recording visualization */}
            <div className="relative">
              <div 
                className="w-24 h-24 mx-auto rounded-full bg-red-500 flex items-center justify-center animate-pulse"
                style={{
                  transform: `scale(${1 + audioLevel * 0.3})`,
                  transition: 'transform 0.1s ease-out'
                }}
              >
                <Mic className="w-10 h-10 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 animate-ping" />
            </div>

            {/* Audio level bars */}
            <div className="flex items-center justify-center gap-1 h-12">
              {[...Array(20)].map((_, i) => (
                <div
                  key={i}
                  className="w-1.5 bg-primary rounded-full transition-all duration-100"
                  style={{
                    height: `${Math.max(8, Math.random() * audioLevel * 100)}%`,
                    opacity: audioLevel > 0.1 ? 1 : 0.3
                  }}
                />
              ))}
            </div>

            <div>
              <p className="text-3xl font-mono font-bold text-red-500">{formatTime(duration)}</p>
              <p className="text-sm text-muted-foreground mt-1">
                Recording... ({formatTime(maxDuration - duration)} remaining)
              </p>
            </div>

            <Button 
              onClick={stopRecording} 
              variant="destructive" 
              size="lg"
              data-testid="button-stop-recording"
            >
              <Square className="w-5 h-5 mr-2" />
              Stop Recording
            </Button>
          </div>
        )}

        {state === "completed" && audioUrl && (
          <div className="text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/10 flex items-center justify-center">
              <Check className="w-8 h-8 text-emerald-500" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Recording Complete!</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Duration: {formatTime(duration)}
              </p>
            </div>

            <audio 
              controls 
              src={audioUrl} 
              className="w-full max-w-sm mx-auto"
              data-testid="audio-playback"
            />

            <Button 
              onClick={resetRecording} 
              variant="outline"
              data-testid="button-re-record"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Record Again
            </Button>
          </div>
        )}

        {state === "error" && (
          <div className="text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-red-500/10 flex items-center justify-center">
              <AlertCircle className="w-8 h-8 text-red-500" />
            </div>
            <div>
              <h3 className="font-semibold text-lg text-red-600 dark:text-red-400">Error</h3>
              <p className="text-sm text-muted-foreground mt-1">{error}</p>
            </div>
            <Button onClick={checkMicrophone} variant="outline" data-testid="button-retry-mic">
              Try Again
            </Button>
          </div>
        )}

        {/* Audio Quality Tips */}
        {(state === "idle" || state === "ready") && (
          <div className="mt-6 p-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border-l-4 border-blue-500">
            <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-2">Tips for Best Audio Quality</h4>
            <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
              <li>Find a quiet environment with minimal background noise</li>
              <li>Position your microphone 6-12 inches from your mouth</li>
              <li>Speak clearly and at a natural pace</li>
              <li>Avoid tapping or bumping your device while recording</li>
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

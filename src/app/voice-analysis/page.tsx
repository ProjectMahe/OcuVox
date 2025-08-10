"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Mic, AlertCircle, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAppState } from "@/context/StateContext";
import { voicePatternRiskAssessment, type VoicePatternRiskAssessmentOutput } from "@/ai/flows/voice-pattern-risk-assessment";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Waveform } from "@/components/Waveform";

export default function VoiceAnalysisPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<VoicePatternRiskAssessmentOutput | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [hasMicPermission, setHasMicPermission] = useState<boolean | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const router = useRouter();
  const { toast } = useToast();
  const { setVoiceResult } = useAppState();

  useEffect(() => {
    const getMicPermission = async () => {
      try {
        await navigator.mediaDevices.getUserMedia({ audio: true });
        setHasMicPermission(true);
      } catch (error) {
        console.error('Error accessing microphone:', error);
        setHasMicPermission(false);
        toast({
          variant: 'destructive',
          title: 'Microphone Access Denied',
          description: 'Please enable microphone permissions in your browser settings.',
        });
      }
    };
    getMicPermission();
  }, [toast]);

  const startRecording = async () => {
    setError(null);
    setAnalysisResult(null);
    if (!hasMicPermission) {
       toast({
          variant: "destructive",
          title: "Microphone Required",
          description: "Please grant microphone access to start recording.",
        });
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = async () => {
        setIsLoading(true);
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Audio = reader.result as string;
          try {
            const result = await voicePatternRiskAssessment({ audioDataUri: base64Audio });
            setAnalysisResult(result);
            setVoiceResult(result);
            toast({
              title: "Analysis Complete",
              description: "Voice pattern data has been successfully analyzed.",
            });
          } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
            setError(errorMessage);
            toast({
              variant: "destructive",
              title: "Analysis Failed",
              description: errorMessage,
            });
          } finally {
            setIsLoading(false);
          }
        };
        // Stop all media tracks to turn off the mic indicator
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (err) {
       const errorMessage = err instanceof Error ? err.message : "Could not start recording.";
       setError(errorMessage);
       toast({ variant: "destructive", title: "Recording Error", description: errorMessage });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleRecordButton = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };
  
  const getRiskColor = (level?: string) => {
    if (!level) return 'text-primary';
    switch (level.toLowerCase()) {
      case 'low': return 'text-green-500';
      case 'medium': return 'text-yellow-500';
      case 'high': return 'text-red-500';
      default: return 'text-primary';
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-primary font-headline">Voice Pattern Analysis</h1>
        <p className="text-lg text-foreground/80 mt-2">Let's analyze your voice for health insights.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 items-start">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Step 1: Record Voice Sample</CardTitle>
            <CardDescription>Record a short audio clip for analysis by holding the button.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-40 flex items-center justify-center bg-muted rounded-lg border-2 border-dashed mb-6">
              <Waveform isAnimating={isRecording || isLoading} />
            </div>
             { hasMicPermission === false && (
                <Alert variant="destructive" className="mb-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Microphone Access Required</AlertTitle>
                  <AlertDescription>
                    Please allow microphone access to use this feature.
                  </AlertDescription>
                </Alert>
              )}
            <Button onClick={handleRecordButton} disabled={isLoading || hasMicPermission === false} className="w-full" size="lg">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Analyzing...
                </>
              ) : isRecording ? (
                <>
                  <Square className="mr-2 h-5 w-5" />
                  Stop Recording
                </>
              ) : (
                <>
                  <Mic className="mr-2 h-5 w-5" />
                  Start Recording
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <Card className="shadow-lg min-h-full">
          <CardHeader>
            <CardTitle>Step 2: Analysis Results</CardTitle>
            <CardDescription>Your voice analysis will appear here.</CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {analysisResult ? (
              <div className="space-y-6">
                <div className="text-center">
                  <p className="text-lg text-muted-foreground">Risk Level</p>
                  <p className={`text-6xl font-bold capitalize ${getRiskColor(analysisResult.riskLevel)}`}>
                    {analysisResult.riskLevel}
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2">Feedback:</h3>
                  <p className="text-foreground/90 bg-primary/5 p-4 rounded-md">{analysisResult.feedback}</p>
                </div>
                <Button onClick={() => router.push('/results')} className="w-full" size="lg">
                  View Combined Results
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </div>
            ) : (
              <div className="text-center text-muted-foreground h-48 flex items-center justify-center">
                <p>Awaiting analysis...</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Mic, Upload, AlertCircle } from "lucide-react";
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

  const router = useRouter();
  const { toast } = useToast();
  const { setVoiceResult } = useAppState();

  const handleAnalyze = async () => {
    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);
    setIsRecording(true);

    // Simulate recording for a few seconds
    setTimeout(async () => {
      try {
        // A placeholder for a real audio data URI
        const audioDataUri = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";

        const result = await voicePatternRiskAssessment({ audioDataUri });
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
        setIsRecording(false);
      }
    }, 3000);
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
            <CardTitle>Step 1: Provide Voice Sample</CardTitle>
            <CardDescription>Record a short audio clip for analysis.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-40 flex items-center justify-center bg-muted rounded-lg border-2 border-dashed mb-6">
              <Waveform isAnimating={isRecording} />
            </div>
            <div className="flex gap-4">
              <Button onClick={handleAnalyze} disabled={isLoading} className="w-full" size="lg">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Mic className="mr-2 h-5 w-5" />
                    Start Recording & Analyze
                  </>
                )}
              </Button>
              <Button variant="outline" disabled={isLoading} className="w-full" size="lg">
                <Upload className="mr-2 h-5 w-5" />
                Upload File (Simulated)
              </Button>
            </div>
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

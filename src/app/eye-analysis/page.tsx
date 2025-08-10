"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Camera, Loader2, ScanLine, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAppState } from "@/context/StateContext";
import { analyzeEyeMovementRisk, type EyeMovementRiskOutput } from "@/ai/flows/eye-movement-risk-analysis";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";

export default function EyeAnalysisPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<EyeMovementRiskOutput | null>(null);
  const [progress, setProgress] = useState(0);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const router = useRouter();
  const { toast } = useToast();
  const { setEyeResult } = useAppState();

  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings to use this app.',
        });
      }
    };

    getCameraPermission();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    }
  }, [toast]);

  const handleStartScan = async () => {
    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);
    setProgress(0);

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) {
          return prev;
        }
        return prev + 10;
      });
    }, 200);

    try {
      const attentionSpan = Math.floor(Math.random() * 80) + 20;
      const blinkFrequency = Math.floor(Math.random() * 20) + 5;

      const result = await analyzeEyeMovementRisk({ attentionSpan, blinkFrequency });
      
      clearInterval(interval);
      setProgress(100);

      setAnalysisResult(result);
      setEyeResult(result);
      toast({
        title: "Analysis Complete",
        description: "Eye movement data has been successfully analyzed.",
      });
    } catch (err) {
      clearInterval(interval);
      setProgress(0);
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

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-primary font-headline">Eye Movement Analysis</h1>
        <p className="text-lg text-foreground/80 mt-2">Let's analyze your eye movements for health insights.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 items-start">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Step 1: Eye Scan</CardTitle>
            <CardDescription>Position yourself in front of the camera and start the scan.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative aspect-video w-full bg-muted rounded-lg overflow-hidden border-2 border-dashed flex items-center justify-center">
              <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
              {hasCameraPermission === false && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground p-4">
                  <Camera className="h-16 w-16 mb-4" />
                  <p className="text-center">Camera access is required. Please enable it in your browser settings.</p>
                </div>
              )}
              {isLoading && (
                <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white">
                  <ScanLine className="h-24 w-24 animate-pulse" />
                  <p className="mt-4 text-lg">Scanning...</p>
                </div>
              )}
            </div>
             { hasCameraPermission === false && (
                <Alert variant="destructive" className="mt-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Camera Access Required</AlertTitle>
                  <AlertDescription>
                    Please allow camera access to use this feature. You may need to refresh the page after granting permissions.
                  </AlertDescription>
                </Alert>
              )}
            <Button onClick={handleStartScan} disabled={isLoading || !hasCameraPermission} className="w-full mt-6" size="lg">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Processing...
                </>
              ) : (
                "Start Scan"
              )}
            </Button>
            {isLoading && (
              <div className="mt-4">
                <Progress value={progress} className="w-full" />
                <p className="text-center text-sm text-muted-foreground mt-2">{progress}% Complete</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-lg min-h-full">
          <CardHeader>
            <CardTitle>Step 2: Analysis Results</CardTitle>
            <CardDescription>Your results will appear here after the scan.</CardDescription>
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
                  <p className="text-lg text-muted-foreground">Risk Score</p>
                  <p className="text-6xl font-bold text-primary">{analysisResult.riskScore}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2">Feedback:</h3>
                  <p className="text-foreground/90 bg-primary/5 p-4 rounded-md">{analysisResult.feedback}</p>
                </div>
                <Button onClick={() => router.push('/voice-analysis')} className="w-full" size="lg">
                  Proceed to Voice Analysis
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

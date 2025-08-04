"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAppState } from "@/context/StateContext";
import { calculateCombinedHealthRisk, type CombinedHealthRiskOutput } from "@/ai/flows/combined-health-risk";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, Eye, Loader2, Mic, RefreshCw, Activity, ShieldCheck, HeartPulse } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { RiskGauge } from "@/components/RiskGauge";

export default function ResultsPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [combinedResult, setCombinedResult] = useState<CombinedHealthRiskOutput | null>(null);

  const { eyeResult, voiceResult, clearResults } = useAppState();
  const router = useRouter();
  const { toast } = useToast();

  const riskLevelToScore: { [key: string]: number } = { low: 25, medium: 50, high: 75 };

  useEffect(() => {
    if (!eyeResult || !voiceResult) {
      setIsLoading(false);
      return;
    }

    const runCombinedAnalysis = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const voiceRiskScore = riskLevelToScore[voiceResult.riskLevel.toLowerCase()] || 50;
        const result = await calculateCombinedHealthRisk({
          eyeMovementRisk: eyeResult.riskScore,
          voiceAnalysisRisk: voiceRiskScore,
        });
        setCombinedResult(result);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
        setError(errorMessage);
        toast({
          variant: "destructive",
          title: "Combined Analysis Failed",
          description: errorMessage,
        });
      } finally {
        setIsLoading(false);
      }
    };

    runCombinedAnalysis();
  }, [eyeResult, voiceResult, toast]);

  const handleStartOver = () => {
    clearResults();
    router.push('/');
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)]">
        <Loader2 className="h-16 w-16 animate-spin text-primary mb-4" />
        <h2 className="text-2xl font-semibold">Calculating Combined Risk...</h2>
        <p className="text-muted-foreground">This may take a moment.</p>
      </div>
    );
  }

  if (!eyeResult || !voiceResult) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <AlertCircle className="h-16 w-16 text-destructive mx-auto mb-4" />
        <h1 className="text-3xl font-bold mb-4">Incomplete Data</h1>
        <p className="text-lg text-muted-foreground mb-8">
          You need to complete both the eye and voice analyses before viewing combined results.
        </p>
        <div className="flex gap-4 justify-center">
          <Button asChild>
            <Link href="/eye-analysis">Go to Eye Analysis</Link>
          </Button>
          <Button asChild>
            <Link href="/voice-analysis">Go to Voice Analysis</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-primary font-headline">Your Health Analysis Summary</h1>
        <p className="text-lg text-foreground/80 mt-2">A holistic view of your well-being based on our analysis.</p>
      </div>

      {error && (
        <Alert variant="destructive" className="mb-8">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {combinedResult && (
        <Card className="mb-8 shadow-lg bg-gradient-to-br from-primary/5 to-accent/5">
          <CardHeader>
            <CardTitle className="text-2xl text-center">Overall Health Risk</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col md:flex-row items-center gap-8">
            <div className="w-full md:w-1/3 flex justify-center">
               <RiskGauge value={combinedResult.overallRisk} />
            </div>
            <div className="w-full md:w-2/3">
              <h3 className="text-xl font-semibold mb-2 flex items-center gap-2"><HeartPulse className="text-primary"/>Recommendations</h3>
              <p className="text-lg bg-background p-4 rounded-lg">{combinedResult.recommendations}</p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid md:grid-cols-2 gap-8 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2"><Eye/>Eye Analysis</CardTitle>
            <span className="font-bold text-2xl text-primary">{eyeResult.riskScore}</span>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">{eyeResult.feedback}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2"><Mic/>Voice Analysis</CardTitle>
            <span className="font-bold text-2xl text-primary capitalize">{voiceResult.riskLevel}</span>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">{voiceResult.feedback}</p>
          </CardContent>
        </Card>
      </div>
      
      <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><ShieldCheck/>General Health Tips</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc list-inside space-y-2 text-foreground/80">
              <li>Maintain a balanced diet and stay hydrated.</li>
              <li>Engage in regular physical activity, aiming for at least 30 minutes most days.</li>
              <li>Ensure you get 7-9 hours of quality sleep per night.</li>
              <li>Practice stress-management techniques like mindfulness or meditation.</li>
            </ul>
          </CardContent>
      </Card>

      <div className="text-center">
        <Button size="lg" onClick={handleStartOver}>
          <RefreshCw className="mr-2 h-5 w-5" />
          Start Over
        </Button>
      </div>
    </div>
  );
}

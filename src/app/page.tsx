import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, Mic, ClipboardList } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)]">
      <div className="container mx-auto px-4 py-12 sm:py-16 md:py-24">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-extrabold tracking-tight text-primary sm:text-5xl md:text-6xl font-headline">
            Welcome to OcuVox Analyzer
          </h1>
          <p className="mt-4 max-w-3xl mx-auto text-lg text-foreground/80">
            Your personal AI-powered health assistant. Analyze eye movements and voice patterns to gain insights into your well-being.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3 max-w-5xl mx-auto">
          <Card className="hover:shadow-primary/20 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-2 flex flex-col">
            <CardHeader className="items-center text-center">
              <div className="p-4 bg-primary/10 rounded-full mb-4">
                <Eye className="h-10 w-10 text-primary" />
              </div>
              <CardTitle className="text-2xl font-bold">Eye Movement Analysis</CardTitle>
              <CardDescription>
                Simulate an eye scan to analyze attention span and focus patterns.
              </CardDescription>
            </CardHeader>
            <CardFooter className="mt-auto justify-center">
              <Button asChild size="lg" className="w-full">
                <Link href="/eye-analysis">Start Eye Scan</Link>
              </Button>
            </CardFooter>
          </Card>

          <Card className="hover:shadow-primary/20 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-2 flex flex-col">
            <CardHeader className="items-center text-center">
              <div className="p-4 bg-primary/10 rounded-full mb-4">
                <Mic className="h-10 w-10 text-primary" />
              </div>
              <CardTitle className="text-2xl font-bold">Voice Pattern Analysis</CardTitle>
              <CardDescription>
                Analyze your voice to detect patterns related to your health.
              </CardDescription>
            </CardHeader>
            <CardFooter className="mt-auto justify-center">
              <Button asChild size="lg" className="w-full">
                <Link href="/voice-analysis">Start Voice Analysis</Link>
              </Button>
            </CardFooter>
          </Card>

          <Card className="hover:shadow-primary/20 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-2 flex flex-col">
            <CardHeader className="items-center text-center">
              <div className="p-4 bg-primary/10 rounded-full mb-4">
                <ClipboardList className="h-10 w-10 text-primary" />
              </div>
              <CardTitle className="text-2xl font-bold">View Combined Results</CardTitle>
              <CardDescription>
                Get a comprehensive overview of your health from all analyses.
              </CardDescription>
            </CardHeader>
            <CardFooter className="mt-auto justify-center">
              <Button asChild size="lg" className="w-full">
                <Link href="/results">View Results</Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}

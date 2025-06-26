
"use client";

import { signIn, getSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Chrome } from "lucide-react";

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Check if user is already logged in
    getSession().then((session) => {
      if (session) {
        router.push("/");
      }
    });
  }, [router]);

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      await signIn("google", { callbackUrl: "/" });
    } catch (error) {
      console.error("Login error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-orange-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 text-6xl">🏐</div>
          <CardTitle className="text-2xl font-bold bg-ocean-gradient bg-clip-text text-transparent">
            Beach Tennis App
          </CardTitle>
          <CardDescription>
            Entre para ver jogos, classificação e conectar com a comunidade
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            onClick={handleGoogleSignIn}
            disabled={isLoading}
            className="w-full"
            size="lg"
          >
            <Chrome className="mr-2 h-5 w-5" />
            {isLoading ? "Entrando..." : "Entrar com Google"}
          </Button>
          
          <div className="mt-6 text-center text-sm text-muted-foreground">
            <p>Aplicativo especializado em Beach Tennis</p>
            <p className="mt-1">🌊 Resultados • 📊 Classificação • 👥 Comunidade</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

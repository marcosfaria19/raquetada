"use client";

import { Loader2 } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { getSession, signIn } from "next-auth/react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { FaGoogle } from "react-icons/fa";

export default function LoginPageVersion2() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    getSession().then((session) => {
      if (session) router.push("/");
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
    <div className="min-h-screen relative flex flex-col items-center justify-center p-6 overflow-hidden bg-gradient-to-br from-indigo-700 to-purple-900 dark:from-gray-900 dark:to-black">
      {/* Fundo com imagem abstrata desfocada e overlay de gradiente */}
      <div className="absolute inset-0 z-0">
        {/* Imagem para telas maiores (oculta em 'sm' e acima) */}
        <Image
          src="/assets/beach2.png"
          alt="Imagem de Fundo"
          fill
          priority
          className="object-cover object-center sm:hidden" // Oculta em 'sm' e acima
        />

        {/* Imagem para telas pequenas (visível apenas em 'sm' e acima) */}
        <Image
          src="/assets/beach.png"
          alt="Imagem de Fundo para Telas Pequenas"
          fill
          priority
          className="object-cover object-center hidden sm:block" // Oculta por padrão, visível em 'sm' e acima
        />

        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/60 to-purple-900/60 dark:from-black/70 dark:to-gray-950/70"></div>
      </div>

      {/* Conteúdo do Login - Centralizado e com forte tipografia */}
      <div className="relative z-10 text-center text-white max-w-lg mx-auto">
        <div className="mb-8 mt-12 md:mt-0">
          <Image
            src="/assets/brasao.png"
            alt="1º Raquetada Faria Logo"
            width={180}
            height={180}
            priority
            className="mx-auto drop-shadow-md"
          />
        </div>

        <h1 className="text-5xl md:text-5xl font-extrabold tracking-tight mb-4 leading-tight">
          1ª Raquetada Faria
        </h1>
        <p className="text-lg md:text-xl text-gray-200 mb-8 max-w-sm mx-auto">
          Confira seus jogos e classificações!
        </p>

        <Button
          onClick={handleGoogleSignIn}
          disabled={isLoading}
          className="w-full max-w-xs py-4 md:py-5 rounded-full bg-gradient-to-r from-orange-400 to-pink-500 text-white hover:from-orange-500 hover:to-pink-600 transition-all shadow-xl hover:shadow-orange-300/50 dark:hover:shadow-orange-900/40 font-bold text-xl flex items-center justify-center mx-auto"
        >
          {isLoading ? (
            <Loader2 className="h-6 w-6 mr-3 animate-spin" />
          ) : (
            <FaGoogle className="h-6 w-6 mr-3" />
          )}
          <span>{isLoading ? "Entrando..." : "Entrar com Google"}</span>
        </Button>
      </div>
    </div>
  );
}

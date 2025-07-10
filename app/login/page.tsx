"use client";

import { Chrome, Loader2 } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { getSession, signIn } from "next-auth/react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { FaGoogle } from "react-icons/fa";


export default function LoginPage() {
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
		<div className="min-h-screen bg-gradient-to-br from-sky-50 to-amber-50 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
			<div className="absolute inset-0 overflow-hidden pointer-events-none">
				<div className="absolute -top-[50%] -left-[20%] w-[70%] aspect-square rounded-full bg-gradient-to-r from-amber-100/50 to-sky-100/50 dark:from-slate-700/30 dark:to-slate-800/30"></div>
				<div className="absolute -bottom-[40%] -right-[20%] w-[60%] aspect-square rounded-full bg-gradient-to-r from-sky-100/40 to-amber-100/40 dark:from-slate-800/30 dark:to-slate-700/30"></div>
			</div>

			<Card className="w-full max-w-md border-0 shadow-xl backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 overflow-hidden">
				<div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-sky-400 via-amber-400 to-sky-400"></div>

				<CardHeader className="text-center pt-10">
					<div className="mx-auto mb-4 relative">
						<div className="absolute inset-0 bg-gradient-to-br from-sky-300 to-amber-300 blur-lg rounded-full opacity-50"></div>
						<Image
							src="https://i.imgur.com/Oen8k7v.png"
							alt="1º Raquetada Faria"
							width={140}
							height={140}
							priority
							className="relative z-10 mx-auto"
						/>
					</div>

					<CardTitle className="text-3xl font-bold text-primary  tracking-tight">
						1º Raquetada Faria
					</CardTitle>
					<CardDescription className="text-slate-600 dark:text-slate-400 mt-2">
						Entre para acompanhar os jogos e classificações
					</CardDescription>
				</CardHeader>

				<CardContent className="pb-8">
					<Button
						onClick={handleGoogleSignIn}
						disabled={isLoading}
						className="w-full py-6 rounded-xl bg-gradient-to-r from-sky-500 to-amber-500 hover:from-sky-600 hover:to-amber-600 transition-all shadow-lg hover:shadow-sky-200/50 dark:hover:shadow-sky-900/30"
					>
						{isLoading ? (
							<Loader2 className="h-5 w-5 mr-2 animate-spin text-white" />
						) : (
							<FaGoogle className="h-5 w-5 mr-2 text-white" />
						)}
						<span className="text-white font-medium tracking-wide">
							{isLoading ? "Entrando..." : "Entrar com Google"}
						</span>
					</Button>
				</CardContent>
			</Card>
		</div>
	);
}

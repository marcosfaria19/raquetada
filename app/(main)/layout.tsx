import type React from "react";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";

export default function MainLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<div className="flex flex-col min-h-screen">
			<Header />
			<main className="flex-grow container mx-auto max-w-6xl py-8">
				{children}
			</main>
			<Footer />
		</div>
	);
}

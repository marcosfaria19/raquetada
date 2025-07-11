import Link from "next/link";

export function Footer() {
	return (
		<footer className="w-full border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 py-4 mt-8">
			<div className="container mx-auto max-w-6xl text-center text-sm text-muted-foreground">
				<p>
					Desenvolvido por{" "}
					<Link
						href="https://www.linkedin.com/in/marcosfaria19/"
						target="_blank"
						rel="noopener noreferrer"
						className="text-primary hover:underline"
					>
						Marcos Faria
					</Link>
				</p>
				<p className="mt-1">
					&copy; {new Date().getFullYear()} Raquetada Faria. Todos os direitos
					reservados.
				</p>
			</div>
		</footer>
	);
}

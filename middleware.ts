import { withAuth } from "next-auth/middleware";

export default withAuth(function middleware(req) {}, {
  callbacks: {
    authorized: ({ token, req }) => {
      // Permitir acesso a rotas públicas (como /login)
      if (req.nextUrl.pathname.startsWith("/login")) {
        return true;
      }

      // Requer autenticação para todas as outras rotas protegidas pelo matcher
      return !!token;
    },
  },
});

export const config = {
  matcher: [
    // Exclui api/auth, _next/static, _next/image, favicon.ico, login, assets
    "/((?!api/auth|_next/static|_next/image|favicon.ico|login|assets).*)",
  ],
};

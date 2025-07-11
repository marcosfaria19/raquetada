// app/api/auth/[...nextauth]/route.ts

import { PrismaAdapter } from "@next-auth/prisma-adapter";
import type { Prisma } from "@prisma/client";
import NextAuth, { type Session, type User } from "next-auth";
import type { AdapterUser } from "next-auth/adapters";
import type { JWT } from "next-auth/jwt";
import GoogleProvider from "next-auth/providers/google";
import { prisma } from "@/lib/db";

const handler = NextAuth({
	adapter: {
		...PrismaAdapter(prisma),
		async createUser(user: User & { email?: string }) {
			// 1. Tentar encontrar por email primeiro
			if (user.email) {
				const existingUserByEmail = await prisma.user.findUnique({
					where: { email: user.email },
				});

				if (existingUserByEmail) {
					return prisma.user.update({
						where: { id: existingUserByEmail.id },
						data: {
							name: user.name || existingUserByEmail.name,
							image: user.image || existingUserByEmail.image,
							emailVerified: new Date(),
						},
					});
				}
			}

			// 2. Buscar por correspondência de nome
			if (user.name) {
				// Normalizar nomes para comparação
				const searchName = user.name.toLowerCase().trim();

				const existingUserByName = await prisma.user.findFirst({
					where: {
						OR: [
							{
								name: {
									contains: searchName,
									mode: "insensitive",
								},
							},
							{
								name: {
									contains: searchName.split(" ")[0], // Primeiro nome
									mode: "insensitive",
								},
							},
						],
					},
				});

				// 3. Atualizar usuário existente se encontrado
				if (existingUserByName) {
					return prisma.user.update({
						where: { id: existingUserByName.id },
						data: {
							email: user.email, // Adiciona email do Google
							name: user.name, // Atualiza nome completo
							image: user.image,
							emailVerified: new Date(),
						},
					});
				}
			}

			// 4. Criar novo usuário se nenhuma correspondência for encontrada
			const data: Prisma.UserCreateInput = {
				name: user.name ?? undefined,
				email: user.email ?? "", // always provide a string
				image: user.image ?? undefined,
				emailVerified: new Date(),
				role: "player",
				skill: 3,
			};
			return prisma.user.create({ data });
		},
		async linkAccount(
			account: Prisma.AccountCreateInput & {
				userId: string;
			},
		) {
			const existingAccount = await prisma.account.findUnique({
				where: {
					provider_providerAccountId: {
						provider: account.provider,
						providerAccountId: account.providerAccountId,
					},
				},
			});

			if (existingAccount) {
				return existingAccount;
			}

			return prisma.account.create({
				data: {
					userId: account.userId,
					type: account.type,
					provider: account.provider,
					providerAccountId: account.providerAccountId,
					refresh_token: account.refresh_token,
					access_token: account.access_token,
					expires_at: account.expires_at,
					token_type: account.token_type,
					scope: account.scope,
					id_token: account.id_token,
					session_state: account.session_state,
				},
			});
		},
		// CORREÇÃO CRÍTICA: Sobrescrever getUserByAccount
		async getUserByAccount(providerAccountId: {
			provider: string;
			providerAccountId: string;
		}) {
			const account = await prisma.account.findUnique({
				where: {
					provider_providerAccountId: {
						provider: providerAccountId.provider,
						providerAccountId: providerAccountId.providerAccountId,
					},
				},
				select: { user: true },
			});
			return (account?.user as AdapterUser) ?? null;
		},
	},
	providers: [
		GoogleProvider({
			clientId: process.env.GOOGLE_CLIENT_ID ?? "",
			clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
			allowDangerousEmailAccountLinking: true,
		}),
	],
	callbacks: {
		async signIn() {
			return true;
		},
		async session({ session, token }: { session: Session; token: JWT }) {
			// Buscar por ID em vez de email
			if (token.id) {
				const dbUser = await prisma.user.findUnique({
					where: { id: token.id as string },
				});

				if (dbUser) {
					session.user.id = dbUser.id;
					session.user.role = dbUser.role;
					session.user.skill = dbUser.skill;
					session.user.name = dbUser.name || session.user.name;
					session.user.email = dbUser.email || session.user.email;
					session.user.image = dbUser.image || session.user.image;
				}
			}
			return session;
		},
		async jwt({ token, user }: { token: JWT; user?: User }) {
			if (user) {
				token.id = user.id;
				token.role = user.role;
				token.skill = user.skill;
			}
			return token;
		},
	},
	session: {
		strategy: "jwt",
	},
	pages: {
		signIn: "/login",
		error: "/login",
	},
	debug: process.env.NODE_ENV === "development",
});

export { handler as GET, handler as POST };

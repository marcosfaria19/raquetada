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
			console.log(
				"NextAuth: Tentando criar/atualizar usuário:",
				user.email || user.name,
			);
			try {
				// 1. Tentar encontrar por email primeiro
				if (user.email) {
					const existingUserByEmail = await prisma.user.findUnique({
						where: { email: user.email },
					});

					if (existingUserByEmail) {
						console.log(
							"NextAuth: Usuário existente por email. Atualizando...",
						);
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
					console.log("NextAuth: Buscando por nome:", searchName);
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
						console.log("NextAuth: Usuário existente por nome. Atualizando...");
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
				console.log("NextAuth: Criando novo usuário...");
				const data: Prisma.UserCreateInput = {
					name: user.name ?? undefined,
					email: user.email ?? "", // always provide a string
					image: user.image ?? undefined,
					emailVerified: new Date(),
					role: "player",
					skill: 3,
				};
				return prisma.user.create({ data });
			} catch (error) {
				console.error("NextAuth: Erro no createUser:", error);
				throw error; // Re-throw para não engolir o erro
			}
		},
		async linkAccount(
			account: Prisma.AccountCreateInput & {
				userId: string;
			},
		) {
			console.log(
				"NextAuth: Tentando linkar conta para o usuário:",
				account.userId,
			);
			try {
				const existingAccount = await prisma.account.findUnique({
					where: {
						provider_providerAccountId: {
							provider: account.provider,
							providerAccountId: account.providerAccountId,
						},
					},
				});

				if (existingAccount) {
					console.log("NextAuth: Conta já linkada.");
					return existingAccount;
				}

				console.log("NextAuth: Linkando nova conta...");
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
			} catch (error) {
				console.error("NextAuth: Erro no linkAccount:", error);
				throw error;
			}
		},
		async getUserByAccount(providerAccountId: {
			provider: string;
			providerAccountId: string;
		}) {
			console.log(
				"NextAuth: Buscando usuário pela conta do provedor:",
				providerAccountId,
			);
			try {
				const account = await prisma.account.findUnique({
					where: {
						provider_providerAccountId: {
							provider: providerAccountId.provider,
							providerAccountId: providerAccountId.providerAccountId,
						},
					},
					select: { user: true },
				});
				console.log(
					"NextAuth: Usuário encontrado pela conta?",
					!!account?.user,
				);
				return (account?.user as AdapterUser) ?? null;
			} catch (error) {
				console.error("NextAuth: Erro no getUserByAccount:", error);
				throw error;
			}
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
			console.log("NextAuth Callback: signIn chamado.");

			return true;
		},
		async session({ session, token }: { session: Session; token: JWT }) {
			console.log("NextAuth Callback: session chamado. Token ID:", token.id);
			try {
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
			} catch (error) {
				console.error("NextAuth Callback: Erro na session:", error);
				throw error; // Re-throw para ver o erro no log
			}
		},
		async jwt({ token, user }: { token: JWT; user?: User }) {
			console.log("NextAuth Callback: jwt chamado. User:", user?.id);
			try {
				if (user) {
					token.id = user.id;
					token.role = user.role;
					token.skill = user.skill;
				}
				return token;
			} catch (error) {
				console.error("NextAuth Callback: Erro no jwt:", error);
				throw error;
			}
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

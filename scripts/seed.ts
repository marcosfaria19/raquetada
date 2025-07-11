import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const players = [
	{
		name: "Alessandra",
		email: null,
		skill: 2,
		role: "player",
	},
	{ name: "Ana", email: null, skill: 2, role: "player" },
	{ name: "Carlos", email: null, skill: 5, role: "player" },
	{ name: "Cris", email: null, skill: 3, role: "player" },
	{ name: "Eli", email: null, skill: 5, role: "player" },
	{ name: "Junior", email: null, skill: 3, role: "player" },
	{
		name: "Juliana",
		email: null,
		skill: 3,
		role: "player",
	},
	{ name: "Lucas", email: null, skill: 2, role: "player" },
	{ name: "Samira", email: null, skill: 4, role: "player" },
	{ name: "Marcos", email: null, skill: 4, role: "player" },
];

const games = [
	{
		player1: "Cris",
		player2: "Eli",
		player3: "Ana",
		player4: "Marcos",
		date: new Date("2025-07-12T11:00:00Z"), // 08:00 GMT-3
	},
	{
		player1: "Eli",
		player2: "Samira",
		player3: "Alessandra",
		player4: "Carlos",
		date: new Date("2025-07-12T11:20:00Z"), // 08:20 GMT-3
	},
	{
		player1: "Ana",
		player2: "Junior",
		player3: "Juliana",
		player4: "Lucas",
		date: new Date("2025-07-12T11:40:00Z"), // 08:40 GMT-3
	},
	{
		player1: "Eli",
		player2: "Juliana",
		player3: "Cris",
		player4: "Marcos",
		date: new Date("2025-07-12T12:00:00Z"), // 09:00 GMT-3
	},
	{
		player1: "Junior",
		player2: "Samira",
		player3: "Alessandra",
		player4: "Lucas",
		date: new Date("2025-07-12T12:20:00Z"), // 09:20 GMT-3
	},
	{
		player1: "Ana",
		player2: "Eli",
		player3: "Carlos",
		player4: "Cris",
		date: new Date("2025-07-12T12:40:00Z"), // 09:40 GMT-3
	},
	{
		player1: "Samira",
		player2: "Marcos",
		player3: "Junior",
		player4: "Juliana",
		date: new Date("2025-07-12T13:00:00Z"), // 10:00 GMT-3
	},
	{
		player1: "Alessandra",
		player2: "Eli",
		player3: "Ana",
		player4: "Carlos",
		date: new Date("2025-07-12T13:20:00Z"), // 10:20 GMT-3
	},
	{
		player1: "Alessandra",
		player2: "Marcos",
		player3: "Cris",
		player4: "Lucas",
		date: new Date("2025-07-12T13:40:00Z"), // 10:40 GMT-3
	},
	{
		player1: "Carlos",
		player2: "Samira",
		player3: "Ana",
		player4: "Lucas",
		date: new Date("2025-07-12T14:00:00Z"), // 11:00 GMT-3
	},
	{
		player1: "Juliana",
		player2: "Marcos",
		player3: "Cris",
		player4: "Junior",
		date: new Date("2025-07-12T14:20:00Z"), // 11:20 GMT-3
	},
	{
		player1: "Alessandra",
		player2: "Junior",
		player3: "Lucas",
		player4: "Samira",
		date: new Date("2025-07-12T14:40:00Z"), // 11:40 GMT-3
	},
	{
		player1: "Cris",
		player2: "Marcos",
		player3: "Carlos",
		player4: "Juliana",
		date: new Date("2025-07-12T15:00:00Z"), // 12:00 GMT-3
	},
];

async function main() {
	console.log("🌊 Iniciando seed do Beach Tennis App...");

	// Limpar dados existentes
	await prisma.reaction.deleteMany();
	await prisma.comment.deleteMany();
	await prisma.game.deleteMany();
	await prisma.account.deleteMany();
	await prisma.session.deleteMany();
	await prisma.user.deleteMany();

	console.log("🗑️ Dados antigos removidos");

	// Criar jogadores
	const createdUsers = [];
	for (const player of players) {
		const user = await prisma.user.create({
			data: {
				name: player.name,
				skill: player.skill,
				role: player.role,
				image: `https://i.pinimg.com/736x/c0/83/d6/c083d6d61b22ae891964f0f8f94e523d.jpg}`,
				emailVerified: new Date(),
			},
		});
		createdUsers.push(user);
		console.log(`👤 Jogador criado: ${user.name} (Habilidade: ${user.skill})`);
	}

	// Criar jogos
	let gameCount = 0;
	for (const game of games) {
		gameCount++;

		const player1 = createdUsers.find((u) => u.name === game.player1);
		const player2 = createdUsers.find((u) => u.name === game.player2);
		const player3 = createdUsers.find((u) => u.name === game.player3);
		const player4 = createdUsers.find((u) => u.name === game.player4);

		if (!player1 || !player2 || !player3 || !player4) {
			console.error(
				`❌ Erro: Jogadores não encontrados para o jogo ${gameCount}`,
			);
			continue;
		}

		await prisma.game.create({
			data: {
				scheduledDate: game.date,
				player1Id: player1.id,
				player2Id: player2.id,
				player3Id: player3.id,
				player4Id: player4.id,
				team1Score: 0,
				team2Score: 0,
				status: "scheduled",
			},
		});

		console.log(
			`🏐 Jogo ${gameCount} criado: ${player1.name} & ${player2.name} vs ${player3.name} & ${player4.name}`,
		);
	}

	console.log("✅ Seed concluído com sucesso!");
	console.log(
		`📊 Resumo: ${createdUsers.length} jogadores, ${games.length} jogos criados`,
	);
}

main()
	.catch((e) => {
		console.error("❌ Erro durante o seed:", e);
		process.exit(1);
	})
	.finally(async () => {
		await prisma.$disconnect();
	});

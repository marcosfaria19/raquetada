import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const players = [
  {
    name: "Alessandra",
    email: "alessandra@beachtennis.com",
    skill: 2,
    role: "player",
  },
  { name: "Ana", email: "ana@beachtennis.com", skill: 2, role: "player" },
  { name: "Carlos", email: "carlos@beachtennis.com", skill: 5, role: "player" },
  { name: "Cris", email: "cris@beachtennis.com", skill: 3, role: "player" },
  { name: "Eli", email: "eli@beachtennis.com", skill: 5, role: "admin" },
  { name: "Jr", email: "jr@beachtennis.com", skill: 3, role: "player" },
  {
    name: "Juliana",
    email: "juliana@beachtennis.com",
    skill: 3,
    role: "player",
  },
  { name: "Lucas", email: "lucas@beachtennis.com", skill: 2, role: "player" },
  { name: "Samira", email: "samira@beachtennis.com", skill: 4, role: "player" },
  { name: "Vi", email: "marcos.faria19@gmail.com", skill: 4, role: "player" },
];

const games = [
  {
    player1: "Cris",
    player2: "Eli",
    player3: "Ana",
    player4: "Vi",
    date: new Date("2025-06-24T18:00:00Z"),
  },
  {
    player1: "Eli",
    player2: "Samira",
    player3: "Alessandra",
    player4: "Carlos",
    date: new Date("2025-06-24T19:30:00Z"),
  },
  {
    player1: "Ana",
    player2: "Jr",
    player3: "Juliana",
    player4: "Lucas",
    date: new Date("2025-06-25T18:00:00Z"),
  },
  {
    player1: "Eli",
    player2: "Juliana",
    player3: "Cris",
    player4: "Vi",
    date: new Date("2025-06-25T19:30:00Z"),
  },
  {
    player1: "Jr",
    player2: "Samira",
    player3: "Alessandra",
    player4: "Lucas",
    date: new Date("2025-06-26T18:00:00Z"),
  },
  {
    player1: "Ana",
    player2: "Eli",
    player3: "Carlos",
    player4: "Cris",
    date: new Date("2025-06-26T19:30:00Z"),
  },
  {
    player1: "Samira",
    player2: "Vi",
    player3: "Jr",
    player4: "Juliana",
    date: new Date("2025-06-27T18:00:00Z"),
  },
  {
    player1: "Alessandra",
    player2: "Eli",
    player3: "Ana",
    player4: "Carlos",
    date: new Date("2025-06-27T19:30:00Z"),
  },
  {
    player1: "Alessandra",
    player2: "Vi",
    player3: "Cris",
    player4: "Lucas",
    date: new Date("2025-06-28T18:00:00Z"),
  },
  {
    player1: "Carlos",
    player2: "Samira",
    player3: "Ana",
    player4: "Lucas",
    date: new Date("2025-06-28T19:30:00Z"),
  },
  {
    player1: "Juliana",
    player2: "Vi",
    player3: "Cris",
    player4: "Jr",
    date: new Date("2025-06-29T18:00:00Z"),
  },
  {
    player1: "Alessandra",
    player2: "Jr",
    player3: "Lucas",
    player4: "Samira",
    date: new Date("2025-06-29T19:30:00Z"),
  },
  {
    player1: "Ana",
    player2: "Eli",
    player3: "Carlos",
    player4: "Juliana",
    date: new Date("2025-06-30T18:00:00Z"),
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
        email: player.email,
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
        `❌ Erro: Jogadores não encontrados para o jogo ${gameCount}`
      );
      continue;
    }

    const createdGame = await prisma.game.create({
      data: {
        scheduledDate: game.date,
        player1Id: player1.id,
        player2Id: player2.id,
        player3Id: player3.id,
        player4Id: player4.id,
        status: "scheduled",
      },
    });

    console.log(
      `🏐 Jogo ${gameCount} criado: ${player1.name} & ${player2.name} vs ${player3.name} & ${player4.name}`
    );
  }

  // Adicionar alguns resultados para demonstração
  const finishedGames = await prisma.game.findMany({
    take: 3,
    orderBy: { scheduledDate: "asc" },
  });

  for (let i = 0; i < finishedGames.length; i++) {
    const game = finishedGames[i];
    const sets = [
      { team1: 6, team2: 4 },
      { team1: 7, team2: 6, tiebreak: true },
    ];

    await prisma.game.update({
      where: { id: game.id },
      data: {
        status: "finished",
        team1Score: 2,
        team2Score: 0,
        sets: sets,
      },
    });

    console.log(`🏆 Resultado adicionado ao jogo ${i + 1}`);
  }

  // Adicionar alguns comentários e reações
  const sampleComments = [
    "Que jogo incrível! 🔥",
    "Parabéns pela vitória! 👏",
    "Set emocionante até o final!",
    "Esperando o próximo jogo!",
    "Dupla muito equilibrada 💪",
  ];

  const reactionEmojis = ["👏", "🔥", "⚡", "🏆", "💪"];

  for (const game of finishedGames) {
    // Adicionar comentários aleatórios
    const randomUsers = createdUsers
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);

    for (let i = 0; i < randomUsers.length; i++) {
      await prisma.comment.create({
        data: {
          content: sampleComments[i % sampleComments.length],
          gameId: game.id,
          userId: randomUsers[i].id,
        },
      });
    }

    // Adicionar reações aleatórias
    const reactingUsers = createdUsers
      .sort(() => 0.5 - Math.random())
      .slice(0, 5);

    for (let i = 0; i < reactingUsers.length; i++) {
      await prisma.reaction.create({
        data: {
          emoji: reactionEmojis[i % reactionEmojis.length],
          gameId: game.id,
          userId: reactingUsers[i].id,
        },
      });
    }
  }

  console.log("💬 Comentários e reações adicionados");
  console.log("✅ Seed concluído com sucesso!");
  console.log(
    `📊 Resumo: ${createdUsers.length} jogadores, ${games.length} jogos criados`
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

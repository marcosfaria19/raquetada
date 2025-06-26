
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getServerSession();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get user profile
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get all finished games where user participated
    const finishedGames = await prisma.game.findMany({
      where: {
        status: "finished",
        OR: [
          { player1Id: user.id },
          { player2Id: user.id },
          { player3Id: user.id },
          { player4Id: user.id },
        ],
      },
      include: {
        player1: true,
        player2: true,
        player3: true,
        player4: true,
      },
      orderBy: {
        scheduledDate: "desc",
      },
    });

    // Calculate stats
    let gamesPlayed = finishedGames.length;
    let wins = 0;
    let losses = 0;
    let setsWon = 0;
    let setsLost = 0;

    // Build game history
    const gameHistory = finishedGames.map(game => {
      const isTeam1 = game.player1Id === user.id || game.player2Id === user.id;
      const isWinner = isTeam1 ? game.team1Score > game.team2Score : game.team2Score > game.team1Score;
      
      if (isWinner) wins++;
      else losses++;

      // Calculate sets for this user
      if (game.sets && Array.isArray(game.sets)) {
        const sets = game.sets as Array<{ team1: number; team2: number }>;
        sets.forEach(set => {
          if (isTeam1) {
            if (set.team1 > set.team2) setsWon++;
            else setsLost++;
          } else {
            if (set.team2 > set.team1) setsWon++;
            else setsLost++;
          }
        });
      }

      // Get partner and opponents
      let partner = "";
      let opponents: string[] = [];

      if (isTeam1) {
        partner = game.player1Id === user.id ? (game.player2.name || "") : (game.player1.name || "");
        opponents = [game.player3.name || "", game.player4.name || ""];
      } else {
        partner = game.player3Id === user.id ? (game.player4.name || "") : (game.player3.name || "");
        opponents = [game.player1.name || "", game.player2.name || ""];
      }

      return {
        id: game.id,
        scheduledDate: game.scheduledDate,
        status: game.status,
        isWinner,
        partner,
        opponents,
        score: `${game.team1Score} x ${game.team2Score}`,
      };
    });

    // Calculate ranking among all players
    const allUsers = await prisma.user.findMany();
    const playerStats: Record<string, { wins: number; gamesPlayed: number; winRate: number }> = {};

    // Calculate stats for all players
    for (const player of allUsers) {
      const playerGames = await prisma.game.findMany({
        where: {
          status: "finished",
          OR: [
            { player1Id: player.id },
            { player2Id: player.id },
            { player3Id: player.id },
            { player4Id: player.id },
          ],
        },
      });

      let playerWins = 0;
      let playerGamesPlayed = playerGames.length;

      playerGames.forEach(game => {
        const isTeam1 = game.player1Id === player.id || game.player2Id === player.id;
        const isWinner = isTeam1 ? game.team1Score > game.team2Score : game.team2Score > game.team1Score;
        if (isWinner) playerWins++;
      });

      playerStats[player.id] = {
        wins: playerWins,
        gamesPlayed: playerGamesPlayed,
        winRate: playerGamesPlayed > 0 ? (playerWins / playerGamesPlayed) * 100 : 0,
      };
    }

    // Sort by win rate and games played to get ranking
    const sortedPlayers = Object.entries(playerStats)
      .filter(([_, stats]) => stats.gamesPlayed > 0)
      .sort(([, a], [, b]) => {
        if (b.winRate !== a.winRate) {
          return b.winRate - a.winRate;
        }
        return b.gamesPlayed - a.gamesPlayed;
      });

    const ranking = sortedPlayers.findIndex(([playerId]) => playerId === user.id) + 1;

    const stats = {
      gamesPlayed,
      wins,
      losses,
      winRate: gamesPlayed > 0 ? (wins / gamesPlayed) * 100 : 0,
      setsWon,
      setsLost,
      setWinRate: (setsWon + setsLost) > 0 ? (setsWon / (setsWon + setsLost)) * 100 : 0,
      ranking: ranking || 0,
    };

    return NextResponse.json({
      profile: {
        id: user.id,
        name: user.name || "",
        email: user.email,
        image: user.image,
        role: user.role,
        skill: user.skill,
        createdAt: user.createdAt,
      },
      stats,
      gameHistory,
    });
  } catch (error) {
    console.error("Error fetching profile:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}


import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { PlayerStats } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get all users
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        image: true,
      },
    });

    // Get all finished games
    const finishedGames = await prisma.game.findMany({
      where: {
        status: "finished",
      },
      include: {
        player1: true,
        player2: true,
        player3: true,
        player4: true,
      },
    });

    // Calculate stats for each player
    const playerStats: Record<string, PlayerStats> = {};

    // Initialize stats for all players
    users.forEach(user => {
      playerStats[user.id] = {
        playerId: user.name || user.id,
        gamesPlayed: 0,
        wins: 0,
        losses: 0,
        winRate: 0,
        setsWon: 0,
        setsLost: 0,
        setWinRate: 0,
        ranking: 0,
      };
    });

    // Calculate stats from finished games
    finishedGames.forEach(game => {
      const team1Players = [game.player1Id, game.player2Id];
      const team2Players = [game.player3Id, game.player4Id];
      
      const team1Won = game.team1Score > game.team2Score;
      
      // Update games played for all players
      [...team1Players, ...team2Players].forEach(playerId => {
        if (playerStats[playerId]) {
          playerStats[playerId].gamesPlayed++;
        }
      });

      // Update wins/losses
      if (team1Won) {
        team1Players.forEach(playerId => {
          if (playerStats[playerId]) {
            playerStats[playerId].wins++;
          }
        });
        team2Players.forEach(playerId => {
          if (playerStats[playerId]) {
            playerStats[playerId].losses++;
          }
        });
      } else {
        team2Players.forEach(playerId => {
          if (playerStats[playerId]) {
            playerStats[playerId].wins++;
          }
        });
        team1Players.forEach(playerId => {
          if (playerStats[playerId]) {
            playerStats[playerId].losses++;
          }
        });
      }

      // Calculate sets won/lost if sets data exists
      if (game.sets && Array.isArray(game.sets)) {
        const sets = game.sets as Array<{ team1: number; team2: number }>;
        
        sets.forEach(set => {
          if (set.team1 > set.team2) {
            // Team 1 won this set
            team1Players.forEach(playerId => {
              if (playerStats[playerId]) {
                playerStats[playerId].setsWon++;
              }
            });
            team2Players.forEach(playerId => {
              if (playerStats[playerId]) {
                playerStats[playerId].setsLost++;
              }
            });
          } else {
            // Team 2 won this set
            team2Players.forEach(playerId => {
              if (playerStats[playerId]) {
                playerStats[playerId].setsWon++;
              }
            });
            team1Players.forEach(playerId => {
              if (playerStats[playerId]) {
                playerStats[playerId].setsLost++;
              }
            });
          }
        });
      }
    });

    // Calculate percentages and sort by win rate and games played
    const ranking = Object.values(playerStats)
      .map(stats => ({
        ...stats,
        winRate: stats.gamesPlayed > 0 ? (stats.wins / stats.gamesPlayed) * 100 : 0,
        setWinRate: (stats.setsWon + stats.setsLost) > 0 ? (stats.setsWon / (stats.setsWon + stats.setsLost)) * 100 : 0,
      }))
      .filter(stats => stats.gamesPlayed > 0) // Only show players who played games
      .sort((a, b) => {
        // Sort by win rate first, then by games played as tiebreaker
        if (b.winRate !== a.winRate) {
          return b.winRate - a.winRate;
        }
        return b.gamesPlayed - a.gamesPlayed;
      })
      .map((stats, index) => ({
        ...stats,
        ranking: index + 1,
      }));

    return NextResponse.json(ranking);
  } catch (error) {
    console.error("Error calculating ranking:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

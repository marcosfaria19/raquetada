
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";

export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get user and check if admin
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { sets, winner } = await request.json();

    // Validate input
    if (!sets || !Array.isArray(sets) || sets.length === 0) {
      return NextResponse.json(
        { error: "Sets data is required" },
        { status: 400 }
      );
    }

    if (!winner || (winner !== "team1" && winner !== "team2")) {
      return NextResponse.json(
        { error: "Winner must be team1 or team2" },
        { status: 400 }
      );
    }

    // Verify game exists and is not finished
    const game = await prisma.game.findUnique({
      where: { id: params.id },
    });

    if (!game) {
      return NextResponse.json({ error: "Game not found" }, { status: 404 });
    }

    if (game.status === "finished") {
      return NextResponse.json(
        { error: "Game is already finished" },
        { status: 400 }
      );
    }

    // Calculate team scores
    let team1Score = 0;
    let team2Score = 0;

    sets.forEach((set: { team1: number; team2: number }) => {
      if (set.team1 > set.team2) {
        team1Score++;
      } else if (set.team2 > set.team1) {
        team2Score++;
      }
    });

    // Update game with result
    const updatedGame = await prisma.game.update({
      where: { id: params.id },
      data: {
        status: "finished",
        team1Score,
        team2Score,
        sets: sets,
      },
      include: {
        player1: true,
        player2: true,
        player3: true,
        player4: true,
      },
    });

    return NextResponse.json(updatedGame);
  } catch (error) {
    console.error("Error saving game result:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

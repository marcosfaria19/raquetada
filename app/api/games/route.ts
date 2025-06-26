
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const playerFilter = searchParams.get("player");

    let whereClause = {};
    
    if (playerFilter && playerFilter !== "all") {
      whereClause = {
        OR: [
          { player1: { name: { contains: playerFilter, mode: "insensitive" } } },
          { player2: { name: { contains: playerFilter, mode: "insensitive" } } },
          { player3: { name: { contains: playerFilter, mode: "insensitive" } } },
          { player4: { name: { contains: playerFilter, mode: "insensitive" } } },
        ],
      };
    }

    const games = await prisma.game.findMany({
      where: whereClause,
      include: {
        player1: true,
        player2: true,
        player3: true,
        player4: true,
        comments: {
          include: {
            user: true,
          },
          orderBy: {
            createdAt: "desc",
          },
        },
        reactions: {
          include: {
            user: true,
          },
        },
      },
      orderBy: {
        scheduledDate: "asc",
      },
    });

    return NextResponse.json(games);
  } catch (error) {
    console.error("Error fetching games:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}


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

    const { emoji } = await request.json();

    const allowedEmojis = ["👏", "🔥", "⚡", "🏆", "💪"];
    if (!emoji || !allowedEmojis.includes(emoji)) {
      return NextResponse.json(
        { error: "Invalid emoji" },
        { status: 400 }
      );
    }

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Verify game exists
    const game = await prisma.game.findUnique({
      where: { id: params.id },
    });

    if (!game) {
      return NextResponse.json({ error: "Game not found" }, { status: 404 });
    }

    // Check if user already reacted with this emoji
    const existingReaction = await prisma.reaction.findUnique({
      where: {
        gameId_userId_emoji: {
          gameId: params.id,
          userId: user.id,
          emoji: emoji,
        },
      },
    });

    if (existingReaction) {
      // Remove the reaction (toggle off)
      await prisma.reaction.delete({
        where: {
          id: existingReaction.id,
        },
      });
      return NextResponse.json({ message: "Reaction removed" });
    } else {
      // Add the reaction
      const reaction = await prisma.reaction.create({
        data: {
          emoji: emoji,
          gameId: params.id,
          userId: user.id,
        },
        include: {
          user: true,
        },
      });
      return NextResponse.json(reaction);
    }
  } catch (error) {
    console.error("Error creating reaction:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

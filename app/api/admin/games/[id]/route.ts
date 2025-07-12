import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

interface Context {
	params: {
		id: string; // The game ID from the URL
	};
}

// UPDATE GAME BY ID (excluding result submission, which is handled by /result route)
export async function PUT(req: Request, context: Context) {
	try {
		const session = await getServerSession();
		if (!session?.user?.email) {
			return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
		}

		const user = await prisma.user.findUnique({
			where: { email: session.user.email },
		});

		if (!user || user.role !== "admin") {
			return NextResponse.json({ error: "Forbidden" }, { status: 403 });
		}

		const { id } = context.params;
		const body = await req.json();
		const { player1Id, player2Id, player3Id, player4Id, scheduledDate } = body;

		// Basic validation
		if (
			!player1Id ||
			!player2Id ||
			!player3Id ||
			!player4Id ||
			!scheduledDate
		) {
			return NextResponse.json(
				{ error: "Missing required fields." },
				{ status: 400 },
			);
		}

		// Validate that players are unique
		const playerIds = [player1Id, player2Id, player3Id, player4Id];
		const uniquePlayerIds = new Set(playerIds);
		if (uniquePlayerIds.size !== 4) {
			return NextResponse.json(
				{ error: "All four players must be unique." },
				{ status: 400 },
			);
		}

		const parsedDate = new Date(scheduledDate);
		if (Number.isNaN(parsedDate.getTime())) {
			return NextResponse.json(
				{ error: "Invalid date format." },
				{ status: 400 },
			);
		}

		const updatedGame = await prisma.game.update({
			where: { id },
			data: {
				player1Id,
				player2Id,
				player3Id,
				player4Id,
				scheduledDate: parsedDate,
			},
		});

		return NextResponse.json(updatedGame);
	} catch (error) {
		console.error(`Error updating game ${context.params.id}:`, error);
		if (error instanceof Error && (error as any).code === "P2025") {
			// Prisma error for record not found
			return NextResponse.json({ error: "Game not found." }, { status: 404 });
		}
		return NextResponse.json(
			{ error: "Internal Server Error" },
			{ status: 500 },
		);
	}
}

// DELETE GAME BY ID
export async function DELETE(req: Request, context: Context) {
	try {
		const session = await getServerSession();
		if (!session?.user?.email) {
			return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
		}

		const user = await prisma.user.findUnique({
			where: { email: session.user.email },
		});

		if (!user || user.role !== "admin") {
			return NextResponse.json({ error: "Forbidden" }, { status: 403 });
		}

		const { id } = context.params;

		await prisma.game.delete({
			where: { id },
		});

		return NextResponse.json(
			{ message: "Game deleted successfully." },
			{ status: 200 },
		);
	} catch (error) {
		console.error(`Error deleting game ${context.params.id}:`, error);
		if (error instanceof Error && (error as any).code === "P2025") {
			// Prisma error for record not found
			return NextResponse.json({ error: "Game not found." }, { status: 404 });
		}
		return NextResponse.json(
			{ error: "Internal Server Error" },
			{ status: 500 },
		);
	}
}

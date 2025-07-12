import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

// GET ALL ADMIN GAMES
export async function GET() {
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

		const games = await prisma.game.findMany({
			include: {
				player1: true,
				player2: true,
				player3: true,
				player4: true,
			},
			orderBy: {
				scheduledDate: "asc",
			},
		});

		return NextResponse.json(games);
	} catch (error) {
		console.error("Error fetching admin games:", error);
		return NextResponse.json(
			{ error: "Internal Server Error" },
			{ status: 500 },
		);
	}
}

// CREATE NEW GAME
export async function POST(req: Request) {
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

		// Convert scheduledDate string to Date object
		const parsedDate = new Date(scheduledDate);
		if (Number.isNaN(parsedDate.getTime())) {
			return NextResponse.json(
				{ error: "Invalid date format." },
				{ status: 400 },
			);
		}

		const newGame = await prisma.game.create({
			data: {
				player1Id,
				player2Id,
				player3Id,
				player4Id,
				scheduledDate: parsedDate,
				// Default scores and status are handled by Prisma schema defaults
			},
		});

		return NextResponse.json(newGame, { status: 201 });
	} catch (error) {
		console.error("Error creating new game:", error);
		return NextResponse.json(
			{ error: "Internal Server Error" },
			{ status: 500 },
		);
	}
}

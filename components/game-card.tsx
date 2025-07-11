"use client";

import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CalendarDays, MessageCircle, Trophy } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Game } from "@/lib/types";

interface GameCardProps {
  game: Game;
}

export function GameCard({ game }: GameCardProps) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "scheduled":
        return <Badge variant="secondary">Agendado</Badge>;
      case "in_progress":
        return <Badge variant="secondary">Em Andamento</Badge>;
      case "finished":
        return (
          <Badge className="bg-success hover:bg-success/80 text-success-foreground">
            Finalizado
          </Badge>
        );
      default:
        return <Badge variant="outline">Agendado</Badge>;
    }
  };

  const getWinnerTeam = () => {
    if (game.status !== "finished" || !game.sets) return null;
    return game.team1Score > game.team2Score ? "team1" : "team2";
  };

  const winnerTeam = getWinnerTeam();

  const reactionCounts =
    game.reactions?.reduce((acc, reaction) => {
      acc[reaction.emoji] = (acc[reaction.emoji] || 0) + 1;
      return acc;
    }, {} as Record<string, number>) || {};

  const formatDateWithTime = (date: Date) => {
    return format(new Date(date), "dd/MM HH:mm", { locale: ptBR });
  };

  return (
    <Link href={`/game/${game.id}`}>
      <Card className="cursor-pointer shadow-lg hover:shadow-xl hover:bg-muted hover:scale-[102%] transition-all duration-200 rounded-2xl border border-muted bg-muted/50 p-4">
        <CardContent className="p-0">
          {/* Header with icon, date/time and status badge */}
          <div className="flex items-center justify-between p-4 border-b border-muted">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <CalendarDays className="h-4 w-4" />
              {/* Added CalendarDays icon */}
              <span className="font-medium">
                {formatDateWithTime(game.scheduledDate)}
              </span>
            </div>
            {getStatusBadge(game.status)}
          </div>

          {/* Teams */}
          <div>
            {/* Team 1 */}
            <div
              className={`flex items-center justify-between py-3 px-4 rounded-md ${
                // Added rounded-md
                winnerTeam === "team1" && game.status === "finished"
                  ? "bg-background" // Winner background based on --background
                  : "bg-muted/50" // Loser or default background based on --muted
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Avatar className="h-12 w-12 border-2 border-transparent">
                    <AvatarImage
                      src={game.player1.image || ""}
                      alt={game.player1.name}
                    />
                    <AvatarFallback>
                      {game.player1.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  {/* Player 2 of Team 1 */}
                  <Avatar className="h-12 w-12 border-2 border-transparent absolute left-6 top-0">
                    <AvatarImage
                      src={game.player2.image || ""}
                      alt={game.player2.name}
                    />
                    <AvatarFallback>
                      {game.player2.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                </div>
                <div className="flex flex-col ml-8">
                  <span className="font-medium text-foreground">
                    {/* Changed to text-foreground */}
                    {game.player1.name.split(" ")[0]}
                  </span>
                  <span className="text-sm text-foreground">
                    {/* Changed to text-foreground */}
                    {game.player2.name.split(" ")[0]}
                  </span>
                </div>
                {game.status === "finished" && winnerTeam === "team1" && (
                  <Trophy className="h-5 w-5 text-yellow-500 ml-2 fill-current" />
                )}
              </div>
              {game.status === "finished" && (
                <div className="text-xl font-bold text-foreground">
                  {game.team1Score}
                </div>
              )}
            </div>

            {/* Team 2 */}
            <div
              className={`flex items-center justify-between py-3 px-4 border-t border-muted rounded-md ${
                // Added rounded-md
                winnerTeam === "team2" && game.status === "finished"
                  ? "bg-background" // Winner background based on --background
                  : "bg-muted/50" // Loser or default background based on --muted
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Avatar className="h-12 w-12 border-2 border-transparent">
                    <AvatarImage
                      src={game.player3.image || ""}
                      alt={game.player3.name}
                    />
                    <AvatarFallback>
                      {game.player3.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  {/* Player 4 of Team 2 */}
                  <Avatar className="h-12 w-12 border-2 border-transparent absolute left-6 top-0">
                    <AvatarImage
                      src={game.player4.image || ""}
                      alt={game.player4.name}
                    />
                    <AvatarFallback>
                      {game.player4.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                </div>
                <div className="flex flex-col ml-8">
                  <span className="font-medium text-foreground">
                    {/* Changed to text-foreground */}
                    {game.player3.name.split(" ")[0]}
                  </span>
                  <span className="text-sm text-foreground">
                    {/* Changed to text-foreground */}
                    {game.player4.name.split(" ")[0]}
                  </span>
                </div>
                {game.status === "finished" && winnerTeam === "team2" && (
                  <Trophy className="h-5 w-5 text-yellow-500 ml-2 fill-current" />
                )}
              </div>
              {game.status === "finished" && (
                <div className="text-xl font-bold text-foreground">
                  {game.team2Score}
                </div>
              )}
            </div>
          </div>

          {/* Footer with reactions/comments - Always rendered to maintain consistent height */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-muted text-sm text-muted-foreground">
            {game.reactions?.length > 0 && (
              <div className="flex items-center gap-2">
                {Object.entries(reactionCounts).map(([emoji, count]) => (
                  <span key={emoji}>
                    {emoji} {count}
                  </span>
                ))}
              </div>
            )}
            {game.comments?.length > 0 && (
              <div className="flex items-center gap-1">
                <MessageCircle className="h-4 w-4" />
                <span>{game.comments.length}</span>
              </div>
            )}
            {/* Placeholder to ensure consistent height even if no reactions/comments */}
            {!game.reactions?.length && !game.comments?.length && (
              <div className="h-4 w-full"></div>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

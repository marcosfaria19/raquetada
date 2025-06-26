
"use client";

import { Game } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Calendar, 
  Clock, 
  Users, 
  Trophy, 
  MessageCircle, 
  Heart,
  Zap,
  Flame,
  Dumbbell
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import Link from "next/link";

interface GameCardProps {
  game: Game;
}

export function GameCard({ game }: GameCardProps) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "scheduled":
        return <Badge variant="outline">Agendado</Badge>;
      case "in_progress":
        return <Badge variant="secondary">Em Andamento</Badge>;
      case "finished":
        return <Badge variant="success">Finalizado</Badge>;
      default:
        return <Badge variant="outline">Agendado</Badge>;
    }
  };

  const getWinnerTeam = () => {
    if (game.status !== "finished" || !game.sets) return null;
    return game.team1Score > game.team2Score ? "team1" : "team2";
  };

  const winnerTeam = getWinnerTeam();

  const reactionCounts = game.reactions?.reduce((acc, reaction) => {
    acc[reaction.emoji] = (acc[reaction.emoji] || 0) + 1;
    return acc;
  }, {} as Record<string, number>) || {};

  const formatDate = (date: Date) => {
    return format(new Date(date), "dd/MM", { locale: ptBR });
  };

  const formatTime = (date: Date) => {
    return format(new Date(date), "HH:mm", { locale: ptBR });
  };

  return (
    <Link href={`/game/${game.id}`}>
      <Card className="game-card cursor-pointer">
        <CardContent className="p-4">
          {/* Header with date and status */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>{formatDate(game.scheduledDate)}</span>
              <Clock className="h-4 w-4 ml-2" />
              <span>{formatTime(game.scheduledDate)}</span>
            </div>
            {getStatusBadge(game.status)}
          </div>

          {/* Teams */}
          <div className="space-y-3">
            {/* Team 1 */}
            <div className={`flex items-center space-x-3 p-3 rounded-lg transition-colors ${
              winnerTeam === "team1" 
                ? "bg-success/10 border border-success/20" 
                : "bg-muted/50"
            }`}>
              <div className="flex items-center space-x-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={game.player1.image || ""} />
                  <AvatarFallback className="text-xs">
                    {game.player1.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <span className="font-medium text-sm">{game.player1.name}</span>
              </div>
              <Users className="h-4 w-4 text-muted-foreground" />
              <div className="flex items-center space-x-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={game.player2.image || ""} />
                  <AvatarFallback className="text-xs">
                    {game.player2.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <span className="font-medium text-sm">{game.player2.name}</span>
              </div>
              {winnerTeam === "team1" && (
                <Trophy className="h-5 w-5 text-success ml-auto" />
              )}
              {game.status === "finished" && (
                <span className="ml-auto font-bold text-lg">{game.team1Score}</span>
              )}
            </div>

            {/* VS Divider */}
            <div className="text-center">
              <span className="text-lg font-bold text-muted-foreground">VS</span>
            </div>

            {/* Team 2 */}
            <div className={`flex items-center space-x-3 p-3 rounded-lg transition-colors ${
              winnerTeam === "team2" 
                ? "bg-success/10 border border-success/20" 
                : "bg-muted/50"
            }`}>
              <div className="flex items-center space-x-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={game.player3.image || ""} />
                  <AvatarFallback className="text-xs">
                    {game.player3.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <span className="font-medium text-sm">{game.player3.name}</span>
              </div>
              <Users className="h-4 w-4 text-muted-foreground" />
              <div className="flex items-center space-x-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={game.player4.image || ""} />
                  <AvatarFallback className="text-xs">
                    {game.player4.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <span className="font-medium text-sm">{game.player4.name}</span>
              </div>
              {winnerTeam === "team2" && (
                <Trophy className="h-5 w-5 text-success ml-auto" />
              )}
              {game.status === "finished" && (
                <span className="ml-auto font-bold text-lg">{game.team2Score}</span>
              )}
            </div>
          </div>

          {/* Footer with reactions and comments */}
          {(game.reactions?.length > 0 || game.comments?.length > 0) && (
            <div className="flex items-center justify-between mt-4 pt-3 border-t">
              <div className="flex items-center space-x-2">
                {Object.entries(reactionCounts).map(([emoji, count]) => (
                  <span key={emoji} className="text-sm">
                    {emoji} {count}
                  </span>
                ))}
              </div>
              {game.comments?.length > 0 && (
                <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                  <MessageCircle className="h-4 w-4" />
                  <span>{game.comments.length}</span>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}

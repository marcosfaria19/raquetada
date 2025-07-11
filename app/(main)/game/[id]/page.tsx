"use client";

import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MessageCircle,
  Send,
  Trophy,
  Users,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import type { Game } from "@/lib/types";

export default function GameDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const [game, setGame] = useState<Game | null>(null);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  const gameId = params.id as string;

  const fetchGame = useCallback(async () => {
    try {
      const response = await fetch(`/api/games/${gameId}`);
      if (response.ok) {
        const data = await response.json();
        setGame(data);
      } else {
        toast({
          title: "Erro",
          description: "Jogo não encontrado",
          variant: "destructive",
        });
        router.push("/");
      }
    } catch (error) {
      console.error("Error fetching game:", error);
      toast({
        title: "Erro",
        description: "Erro ao carregar jogo",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [gameId, toast, router]);

  useEffect(() => {
    if (gameId) {
      fetchGame();
    }
  }, [gameId, fetchGame]);

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setSubmittingComment(true);
    try {
      const response = await fetch(`/api/games/${gameId}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: commentText.trim(),
        }),
      });

      if (response.ok) {
        setCommentText("");
        fetchGame(); // Refresh to get new comment
        toast({
          title: "Sucesso",
          description: "Comentário adicionado!",
        });
      } else {
        throw new Error("Failed to submit comment");
      }
    } catch (error) {
      console.error("Error submitting comment:", error);
      toast({
        title: "Erro",
        description: "Erro ao enviar comentário",
        variant: "destructive",
      });
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleReaction = async (emoji: string) => {
    try {
      const response = await fetch(`/api/games/${gameId}/reactions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ emoji }),
      });

      if (response.ok) {
        fetchGame(); // Refresh to get updated reactions
      }
    } catch (error) {
      console.error("Error submitting reaction:", error);
      toast({
        title: "Erro",
        description: "Erro ao reagir",
        variant: "destructive",
      });
    }
  };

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
    if (!game || game.status !== "finished" || !game.sets) return null;
    return game.team1Score > game.team2Score ? "team1" : "team2";
  };

  // Updated reaction emojis to match the GameCard
  const reactionEmojis = ["👏", "🪦", "📦", "🏆", "🎣"];

  const reactionCounts =
    game?.reactions?.reduce((acc, reaction) => {
      acc[reaction.emoji] = (acc[reaction.emoji] || 0) + 1;
      return acc;
    }, {} as Record<string, number>) || {};

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto max-w-4xl px-4 py-8">
          <Card className="loading-skeleton h-96" />
        </div>
      </div>
    );
  }

  if (!game) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto max-w-4xl px-4 py-8">
          <Card>
            <CardContent className="text-center py-12">
              <div className="text-6xl mb-4">🏐</div>
              <h3 className="text-lg font-semibold mb-2">
                Jogo não encontrado
              </h3>
              <Button onClick={() => router.push("/")} variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar para Jogos
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const winnerTeam = getWinnerTeam();

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto max-w-4xl px-2 sm:px-4 py-8">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => router.push("/")}
          className="mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Voltar para Jogos
        </Button>

        {/* Game Header */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex flex-col items-start sm:flex-row sm:items-center sm:justify-between">
              {/* Data e Hora */}
              <div className="flex flex-wrap items-center space-x-2 mb-2 sm:mb-0 sm:space-x-4">
                <Calendar className="h-4 w-4 text-muted-foreground sm:h-5 sm:w-5" />
                <span className="font-medium text-sm sm:text-base">
                  {format(new Date(game.scheduledDate), "dd'/'MM", {
                    locale: ptBR,
                  })}
                </span>
                <Clock className="h-4 w-4 text-muted-foreground sm:h-5 sm:w-5 sm:ml-4" />
                <span className="font-medium text-sm sm:text-base">
                  {format(new Date(game.scheduledDate), "HH:mm", {
                    locale: ptBR,
                  })}
                </span>
              </div>
              {/* Status Badge */}
              <div className="mt-2 sm:mt-0">{getStatusBadge(game.status)}</div>
            </div>
          </CardHeader>
        </Card>

        {/* Teams and Score */}
        <Card className="mb-6">
          <CardContent className="p-4 sm:p-6">
            <div className="space-y-6">
              {/* Team 1 */}
              <div
                className={`flex flex-row items-center justify-between p-4 rounded-lg transition-colors ${
                  winnerTeam === "team1" && game.status === "finished"
                    ? "bg-success/10 border border-success/20"
                    : "bg-muted/50"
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
                    {/* Player 2 of Team 1 - Overlapped */}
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
                    <span className="font-medium text-foreground text-base sm:text-lg">
                      {game.player1.name.split(" ")[0]}
                    </span>
                    <span className="text-sm text-foreground">
                      {game.player2.name.split(" ")[0]}
                    </span>
                  </div>
                  {game.status === "finished" && winnerTeam === "team1" && (
                    <Trophy className="h-5 w-5 text-yellow-500 ml-2 fill-current" />
                  )}
                </div>
                {game.status === "finished" && (
                  <div className="text-xl sm:text-2xl font-bold text-foreground mt-2 sm:mt-0">
                    {game.team1Score}
                  </div>
                )}
              </div>

              {/* VS */}
              <div className="text-center">
                <span className="text-xl sm:text-2xl font-bold text-muted-foreground">
                  VS
                </span>
              </div>

              {/* Team 2 */}
              <div
                className={`flex flex-row items-center justify-between p-4 rounded-lg transition-colors ${
                  winnerTeam === "team2" && game.status === "finished"
                    ? "bg-success/10 border border-success/20"
                    : "bg-muted/50"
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
                    {/* Player 4 of Team 2 - Overlapped */}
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
                    <span className="font-medium text-foreground text-base sm:text-lg">
                      {game.player3.name.split(" ")[0]}
                    </span>
                    <span className="text-sm text-foreground">
                      {game.player4.name.split(" ")[0]}
                    </span>
                  </div>
                  {game.status === "finished" && winnerTeam === "team2" && (
                    <Trophy className="h-5 w-5 text-yellow-500 ml-4 fill-current" />
                  )}
                </div>
                {game.status === "finished" && (
                  <div className="text-xl sm:text-2xl font-bold text-foreground mt-2 sm:mt-0">
                    {game.team2Score}
                  </div>
                )}
              </div>

              {/* Sets Detail */}
              {game.status === "finished" &&
                game.sets &&
                Array.isArray(game.sets) && (
                  <div className="mt-6 p-3 sm:p-4 bg-muted/30 rounded-lg">
                    <h4 className="font-semibold mb-3 text-base sm:text-lg">
                      Detalhes dos Sets
                    </h4>
                    <div className="space-y-2">
                      {(
                        game.sets as Array<{
                          team1: number;
                          team2: number;
                          tiebreak?: boolean;
                        }>
                      ).map((set, index) => (
                        <div
                          key={`set-${index}-${set.team1}-${set.team2}`}
                          className="flex items-center justify-between text-sm"
                        >
                          <span className="text-muted-foreground">
                            Set {index + 1}
                          </span>
                          <div className="flex items-center space-x-2">
                            <span
                              className={`font-medium ${
                                set.team1 > set.team2 ? "text-success" : ""
                              }`}
                            >
                              {set.team1}
                            </span>
                            <span className="text-muted-foreground">x</span>
                            <span
                              className={`font-medium ${
                                set.team2 > set.team1 ? "text-success" : ""
                              }`}
                            >
                              {set.team2}
                            </span>
                            {set.tiebreak && (
                              <Badge variant="outline" className="text-xs">
                                Tiebreak
                              </Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
            </div>
          </CardContent>
        </Card>

        {/* Reactions */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-base sm:text-lg">Reações</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-1 sm:gap-2 mb-4">
              {reactionEmojis.map((emoji) => (
                <Button
                  key={emoji}
                  variant="outline"
                  size="sm"
                  onClick={() => handleReaction(emoji)}
                  className="flex items-center space-x-1 text-sm sm:text-base"
                >
                  <span className="text-base sm:text-lg">{emoji}</span>
                  <span className="text-xs sm:text-sm">
                    {reactionCounts[emoji] || 0}
                  </span>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Comments */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
              <MessageCircle className="h-4 w-4 sm:h-5 " />
              <span>Comentários ({game.comments?.length || 0})</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Comment Form */}
            <form onSubmit={handleSubmitComment} className="mb-6">
              <div className="flex space-x-2">
                <Input
                  placeholder="Adicione um comentário..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  disabled={submittingComment}
                  className="text-sm sm:text-base"
                />
                <Button
                  type="submit"
                  disabled={submittingComment || !commentText.trim()}
                  size="sm"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </form>

            {/* Comments List */}
            <div className="space-y-4">
              {game.comments?.map((comment) => (
                <div key={comment.id} className="flex space-x-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={comment.user.image || ""} />
                    <AvatarFallback className="text-xs">
                      {comment.user.name?.charAt(0) || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-0.5 sm:space-y-0 sm:space-x-2 mb-1">
                      <span className="font-medium text-xs sm:text-sm">
                        {comment.user.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(comment.createdAt), "dd/MM HH:mm")}
                      </span>
                    </div>
                    <p className="text-sm">{comment.content}</p>
                  </div>
                </div>
              ))}

              {(!game.comments || game.comments.length === 0) && (
                <div className="text-center py-6 text-muted-foreground">
                  <MessageCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Seja o primeiro a comentar!</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

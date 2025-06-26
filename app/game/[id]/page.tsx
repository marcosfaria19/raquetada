
"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Header } from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  Trophy, 
  Users, 
  MessageCircle,
  Send
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Game, Comment } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

export default function GameDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const { toast } = useToast();
  const [game, setGame] = useState<Game | null>(null);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  const gameId = params.id as string;

  useEffect(() => {
    if (gameId) {
      fetchGame();
    }
  }, [gameId]);

  const fetchGame = async () => {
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
  };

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

  const reactionEmojis = ["👏", "🔥", "⚡", "🏆", "💪"];

  const reactionCounts = game?.reactions?.reduce((acc, reaction) => {
    acc[reaction.emoji] = (acc[reaction.emoji] || 0) + 1;
    return acc;
  }, {} as Record<string, number>) || {};

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto max-w-4xl px-4 py-8">
          <Card className="loading-skeleton h-96" />
        </div>
      </div>
    );
  }

  if (!game) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto max-w-4xl px-4 py-8">
          <Card>
            <CardContent className="text-center py-12">
              <div className="text-6xl mb-4">🏐</div>
              <h3 className="text-lg font-semibold mb-2">Jogo não encontrado</h3>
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
      <Header />
      
      <main className="container mx-auto max-w-4xl px-4 py-8">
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
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Calendar className="h-5 w-5 text-muted-foreground" />
                <span className="font-medium">
                  {format(new Date(game.scheduledDate), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                </span>
                <Clock className="h-5 w-5 text-muted-foreground ml-4" />
                <span className="font-medium">
                  {format(new Date(game.scheduledDate), "HH:mm", { locale: ptBR })}
                </span>
              </div>
              {getStatusBadge(game.status)}
            </div>
          </CardHeader>
        </Card>

        {/* Teams and Score */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="space-y-6">
              {/* Team 1 */}
              <div className={`flex items-center justify-between p-4 rounded-lg transition-colors ${
                winnerTeam === "team1" 
                  ? "bg-success/10 border border-success/20" 
                  : "bg-muted/50"
              }`}>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-3">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={game.player1.image || ""} />
                      <AvatarFallback>
                        {game.player1.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-semibold">{game.player1.name}</span>
                  </div>
                  <Users className="h-5 w-5 text-muted-foreground" />
                  <div className="flex items-center space-x-3">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={game.player2.image || ""} />
                      <AvatarFallback>
                        {game.player2.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-semibold">{game.player2.name}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {winnerTeam === "team1" && (
                    <Trophy className="h-6 w-6 text-success" />
                  )}
                  {game.status === "finished" && (
                    <span className="text-2xl font-bold">{game.team1Score}</span>
                  )}
                </div>
              </div>

              {/* VS */}
              <div className="text-center">
                <span className="text-2xl font-bold text-muted-foreground">VS</span>
              </div>

              {/* Team 2 */}
              <div className={`flex items-center justify-between p-4 rounded-lg transition-colors ${
                winnerTeam === "team2" 
                  ? "bg-success/10 border border-success/20" 
                  : "bg-muted/50"
              }`}>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-3">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={game.player3.image || ""} />
                      <AvatarFallback>
                        {game.player3.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-semibold">{game.player3.name}</span>
                  </div>
                  <Users className="h-5 w-5 text-muted-foreground" />
                  <div className="flex items-center space-x-3">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={game.player4.image || ""} />
                      <AvatarFallback>
                        {game.player4.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-semibold">{game.player4.name}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {winnerTeam === "team2" && (
                    <Trophy className="h-6 w-6 text-success" />
                  )}
                  {game.status === "finished" && (
                    <span className="text-2xl font-bold">{game.team2Score}</span>
                  )}
                </div>
              </div>

              {/* Sets Detail */}
              {game.status === "finished" && game.sets && Array.isArray(game.sets) && (
                <div className="mt-6 p-4 bg-muted/30 rounded-lg">
                  <h4 className="font-semibold mb-3">Detalhes dos Sets</h4>
                  <div className="space-y-2">
                    {(game.sets as Array<{ team1: number; team2: number; tiebreak?: boolean }>).map((set, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Set {index + 1}</span>
                        <div className="flex items-center space-x-2">
                          <span className={`font-medium ${set.team1 > set.team2 ? 'text-success' : ''}`}>
                            {set.team1}
                          </span>
                          <span className="text-muted-foreground">x</span>
                          <span className={`font-medium ${set.team2 > set.team1 ? 'text-success' : ''}`}>
                            {set.team2}
                          </span>
                          {set.tiebreak && (
                            <Badge variant="outline" className="text-xs">Tiebreak</Badge>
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
            <CardTitle className="text-lg">Reações</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2 mb-4">
              {reactionEmojis.map((emoji) => (
                <Button
                  key={emoji}
                  variant="outline"
                  size="sm"
                  onClick={() => handleReaction(emoji)}
                  className="flex items-center space-x-1"
                >
                  <span className="text-lg">{emoji}</span>
                  <span className="text-sm">{reactionCounts[emoji] || 0}</span>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Comments */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MessageCircle className="h-5 w-5" />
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
                />
                <Button type="submit" disabled={submittingComment || !commentText.trim()}>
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
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="font-medium text-sm">{comment.user.name}</span>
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
                  <p>Seja o primeiro a comentar!</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

"use client";

import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Save,
  Settings,
  Trophy,
  Users,
  Plus,
  Minus,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useState } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

import { useToast } from "@/hooks/use-toast";
import type { Game, GameSet } from "@/lib/types";

export default function AdminPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { toast } = useToast();
  const [games, setGames] = useState<Game[]>([]);
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [sets, setSets] = useState<GameSet[]>([{ team1: 0, team2: 0 }]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const isAdmin = session?.user?.role === "admin";

  const fetchScheduledGames = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/games");
      if (response.ok) {
        const data = await response.json();
        setGames(data);
      }
    } catch (error) {
      console.error("Error fetching games:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAdmin && !loading) {
      router.push("/");
      return;
    }
    fetchScheduledGames();
  }, [isAdmin, loading, router, fetchScheduledGames]);

  const handleSelectGame = (game: Game) => {
    setSelectedGame(game);
    setSets([{ team1: 0, team2: 0 }]);
    setModalOpen(true);
  };

  const handleSetChange = (
    index: number,
    team: "team1" | "team2",
    value: string
  ) => {
    const numValue = Math.min(Math.max(Number.parseInt(value) || 0, 0), 7); // Limit 0-7
    const newSets = [...sets];
    newSets[index] = { ...newSets[index], [team]: numValue };
    setSets(newSets);
  };

  const addSet = () => {
    if (sets.length < 3) {
      // Maximum 3 sets
      setSets([...sets, { team1: 0, team2: 0 }]);
    }
  };

  const removeSet = (index: number) => {
    if (sets.length > 1) {
      setSets(sets.filter((_, i) => i !== index));
    }
  };

  const calculateWinner = () => {
    let team1Sets = 0;
    let team2Sets = 0;

    sets.forEach((set) => {
      if (set.team1 > set.team2) team1Sets++;
      else if (set.team2 > set.team1) team2Sets++;
    });

    return team1Sets > team2Sets
      ? "team1"
      : team2Sets > team1Sets
      ? "team2"
      : null;
  };

  const handleSubmitResult = async () => {
    if (!selectedGame) return;

    const winner = calculateWinner();
    if (!winner) {
      toast({
        title: "Erro",
        description: "Não é possível determinar o vencedor. Verifique os sets.",
        variant: "destructive",
      });
      return;
    }

    // Validate sets
    const validSets = sets.filter((set) => set.team1 > 0 || set.team2 > 0);
    if (validSets.length === 0) {
      toast({
        title: "Erro",
        description: "Insira pelo menos um set válido.",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(
        `/api/admin/games/${selectedGame.id}/result`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            sets: validSets,
            winner,
          }),
        }
      );

      if (response.ok) {
        toast({
          title: "Sucesso",
          description: "Resultado salvo com sucesso!",
        });
        setModalOpen(false);
        setSelectedGame(null);
        setSets([{ team1: 0, team2: 0 }]);
        fetchScheduledGames();
      } else {
        throw new Error("Failed to save result");
      }
    } catch (error) {
      console.error("Error saving result:", error);
      toast({
        title: "Erro",
        description: "Erro ao salvar resultado",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedGame(null);
    setSets([{ team1: 0, team2: 0 }]);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto max-w-4xl px-4 py-8">
          <Card className="loading-skeleton h-64" />
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto max-w-4xl px-4 py-8">
          <Card>
            <CardContent className="text-center py-12">
              <div className="text-6xl mb-4">🚫</div>
              <h3 className="text-lg font-semibold mb-2">Acesso Negado</h3>
              <p className="text-muted-foreground mb-4">
                Você não tem permissão para acessar esta página.
              </p>
              <Button onClick={() => router.push("/")} variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar para Home
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto max-w-4xl px-4 py-8 md:py-12">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center space-x-3 mb-2">
            <Settings className="h-8 w-8 text-primary" />
            <h1 className="text-2xl md:text-3xl font-bold">
              Painel Administrativo
            </h1>
          </div>
          <p className="text-muted-foreground">
            Selecione um jogo para inserir o resultado.
          </p>
        </div>

        {/* Games List - Now full width and mobile optimized */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5" />
              Jogos Pendentes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {games
                .filter((g) => g.status === "scheduled")
                .map((game) => (
                  <Button
                    key={game.id}
                    variant="ghost"
                    className="w-full p-4 h-auto text-left border border-border hover:bg-muted/50 hover:border-primary/50 transition-colors"
                    onClick={() => handleSelectGame(game)}
                  >
                    <div className="w-full space-y-3">
                      {/* Date and Status */}
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                          <div className="flex items-center space-x-1">
                            <Calendar className="h-4 w-4" />
                            <span>
                              {format(new Date(game.scheduledDate), "dd/MM", {
                                locale: ptBR,
                              })}
                            </span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Clock className="h-4 w-4" />
                            <span>
                              {format(new Date(game.scheduledDate), "HH:mm", {
                                locale: ptBR,
                              })}
                            </span>
                          </div>
                        </div>
                        <Badge variant="outline" className="w-fit">
                          Agendado
                        </Badge>
                      </div>

                      {/* Teams */}
                      <div className="space-y-2">
                        {/* Team 1 */}
                        <div className="flex items-center justify-center space-x-3">
                          <div className="flex items-center space-x-2">
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={game.player1.image || ""} />
                              <AvatarFallback className="text-xs">
                                {game.player1.name.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <span className="font-medium text-sm">
                              {game.player1.name.split(" ")[0]}
                            </span>
                          </div>
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <div className="flex items-center space-x-2">
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={game.player2.image || ""} />
                              <AvatarFallback className="text-xs">
                                {game.player2.name.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <span className="font-medium text-sm">
                              {game.player2.name.split(" ")[0]}
                            </span>
                          </div>
                        </div>

                        {/* VS */}
                        <div className="text-center">
                          <span className="text-xs text-muted-foreground font-semibold">
                            VS
                          </span>
                        </div>

                        {/* Team 2 */}
                        <div className="flex items-center justify-center space-x-3">
                          <div className="flex items-center space-x-2">
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={game.player3.image || ""} />
                              <AvatarFallback className="text-xs">
                                {game.player3.name.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <span className="font-medium text-sm">
                              {game.player3.name.split(" ")[0]}
                            </span>
                          </div>
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <div className="flex items-center space-x-2">
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={game.player4.image || ""} />
                              <AvatarFallback className="text-xs">
                                {game.player4.name.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <span className="font-medium text-sm">
                              {game.player4.name.split(" ")[0]}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Button>
                ))}

              {games.filter((g) => g.status === "scheduled").length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  <Trophy className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-medium mb-2">
                    Todos os jogos foram finalizados!
                  </p>
                  <p className="text-sm">
                    Não há jogos pendentes para inserir resultados.
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Sets Input Modal */}
        <Dialog open={modalOpen} onOpenChange={setModalOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-center">
                Inserir Resultado
              </DialogTitle>
            </DialogHeader>

            {selectedGame && (
              <div className="space-y-6">
                {/* Game Info */}
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <div className="text-sm text-muted-foreground mb-3">
                    {format(
                      new Date(selectedGame.scheduledDate),
                      "dd/MM/yyyy HH:mm",
                      { locale: ptBR }
                    )}
                  </div>
                  <div className="space-y-2">
                    <div className="font-semibold">
                      {selectedGame.player1.name.split(" ")[0]} &{" "}
                      {selectedGame.player2.name.split(" ")[0]}
                    </div>
                    <div className="text-sm text-muted-foreground">vs</div>
                    <div className="font-semibold">
                      {selectedGame.player3.name.split(" ")[0]} &{" "}
                      {selectedGame.player4.name.split(" ")[0]}
                    </div>
                  </div>
                </div>

                {/* Sets Input */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold">Sets (máx. 3)</h4>
                    <span className="text-sm text-muted-foreground">
                      Pontos: 0-7
                    </span>
                  </div>

                  {sets.map((set, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">
                          Set {index + 1}
                        </span>
                        {sets.length > 1 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeSet(index)}
                            className="h-8 w-8 p-0"
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      <div className="flex items-center space-x-3">
                        <Input
                          type="number"
                          min="0"
                          max="7"
                          value={set.team1}
                          onChange={(e) =>
                            handleSetChange(index, "team1", e.target.value)
                          }
                          className="text-center text-lg font-semibold"
                          placeholder="0"
                        />
                        <span className="text-muted-foreground font-bold">
                          ×
                        </span>
                        <Input
                          type="number"
                          min="0"
                          max="7"
                          value={set.team2}
                          onChange={(e) =>
                            handleSetChange(index, "team2", e.target.value)
                          }
                          className="text-center text-lg font-semibold"
                          placeholder="0"
                        />
                      </div>
                    </div>
                  ))}

                  {sets.length < 3 && (
                    <Button
                      variant="outline"
                      onClick={addSet}
                      className="w-full bg-transparent"
                      size="sm"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Adicionar Set
                    </Button>
                  )}
                </div>

                {/* Winner Preview */}
                {calculateWinner() && (
                  <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-center">
                    <div className="flex items-center justify-center space-x-2 text-green-700">
                      <Trophy className="h-4 w-4" />
                      <span className="font-semibold text-sm">Vencedor:</span>
                      <span className="text-sm">
                        {calculateWinner() === "team1"
                          ? `${selectedGame.player1.name.split(" ")[0]} & ${
                              selectedGame.player2.name.split(" ")[0]
                            }`
                          : `${selectedGame.player3.name.split(" ")[0]} & ${
                              selectedGame.player4.name.split(" ")[0]
                            }`}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            <DialogFooter className="flex-col sm:flex-row gap-2">
              <Button
                variant="outline"
                onClick={handleCloseModal}
                className="w-full sm:w-auto bg-transparent"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSubmitResult}
                disabled={submitting || !calculateWinner()}
                className="w-full sm:w-auto"
              >
                <Save className="h-4 w-4 mr-2" />
                {submitting ? "Salvando..." : "Salvar Resultado"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}

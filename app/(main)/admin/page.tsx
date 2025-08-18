"use client";

import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Gamepad2,
  Minus,
  MoreVertical,
  Plus,
  Save,
  Settings,
  Trophy,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useState } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { useToast } from "@/hooks/use-toast";
import type { Game, GameSet, Player } from "@/lib/types";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function AdminPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { toast } = useToast();

  const [games, setGames] = useState<Game[]>([]);
  const [allPlayers, setAllPlayers] = useState<Player[]>([]);
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [sets, setSets] = useState<GameSet[]>([{ team1: 0, team2: 0 }]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [modalOpen, setModalOpen] = useState(false); // Modal de input de resultados
  const [newGameModalOpen, setNewGameModalOpen] = useState(false); // Modal de criação/edição de jogo
  const [isEditingGame, setIsEditingGame] = useState(false);
  const [gameToDelete, setGameToDelete] = useState<string | null>(null); // Estado para controlar qual jogo será excluído

  const [newGameData, setNewGameData] = useState({
    player1Id: "",
    player2Id: "",
    player3Id: "",
    player4Id: "",
    scheduledDate: "",
  });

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
      toast({
        title: "Erro",
        description: "Falha ao carregar jogos agendados.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const fetchAllPlayers = useCallback(async () => {
    try {
      const response = await fetch("/api/players");
      if (response.ok) {
        const data = await response.json();
        setAllPlayers(data);
      }
    } catch (error) {
      console.error("Error fetching players:", error);
      toast({
        title: "Erro",
        description: "Falha ao carregar lista de jogadores.",
        variant: "destructive",
      });
    }
  }, [toast]);

  useEffect(() => {
    if (!isAdmin && !loading) {
      router.push("/");
      return;
    }
    fetchScheduledGames();
    fetchAllPlayers();
  }, [isAdmin, loading, router, fetchScheduledGames, fetchAllPlayers]);

  const handleSelectGame = (game: Game) => {
    // Só abre o modal de input de resultados se nenhum outro modal estiver aberto
    if (!newGameModalOpen && !gameToDelete) {
      setSelectedGame(game);
      if (game.sets && game.sets.length > 0) {
        setSets(game.sets as GameSet[]);
      } else {
        setSets([{ team1: 0, team2: 0 }]);
      }
      setModalOpen(true);
    }
  };

  const handleSetChange = (
    index: number,
    team: "team1" | "team2",
    value: string
  ) => {
    const numValue = Math.min(Math.max(Number.parseInt(value) || 0, 0), 7);
    const newSets = [...sets];
    newSets[index] = { ...newSets[index], [team]: numValue };
    setSets(newSets);
  };

  const addSet = () => {
    if (sets.length < 3) {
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

    if (team1Sets === team2Sets && (team1Sets > 0 || team2Sets > 0))
      return null;

    return team1Sets > team2Sets
      ? "team1"
      : team2Sets > team1Sets
      ? "team2"
      : null;
  };

  const handleSubmitResult = async () => {
    if (!selectedGame) return;

    const winner = calculateWinner();
    if (
      !winner &&
      sets.some((s) => s.team1 > 0 || s.team2 > 0) &&
      selectedGame.status === "finished"
    ) {
      toast({
        title: "Erro",
        description: "Não é possível determinar o vencedor. Verifique os sets.",
        variant: "destructive",
      });
      return;
    }

    const validSets = sets.filter((set) => set.team1 > 0 || set.team2 > 0);
    if (validSets.length === 0 && selectedGame.status === "finished") {
      toast({
        title: "Erro",
        description: "Insira pelo menos um set válido para finalizar o jogo.",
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
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to save result");
      }
    } catch (error: unknown) {
      console.error("Error saving result:", error);
      toast({
        title: "Erro",
        description:
          error instanceof Error ? error.message : "Erro ao salvar resultado",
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

  const handleOpenNewGameModal = () => {
    setIsEditingGame(false);
    setNewGameData({
      player1Id: "",
      player2Id: "",
      player3Id: "",
      player4Id: "",
      scheduledDate: "",
    });
    setNewGameModalOpen(true);
  };

  const handleOpenEditGameModal = (game: Game) => {
    setIsEditingGame(true);
    setSelectedGame(game);
    setNewGameData({
      player1Id: game.player1Id,
      player2Id: game.player2Id,
      player3Id: game.player3Id,
      player4Id: game.player4Id,
      scheduledDate: format(new Date(game.scheduledDate), "yyyy-MM-dd'T'HH:mm"),
    });
    setNewGameModalOpen(true);
  };

  const handleNewGameDataChange = (field: string, value: string) => {
    setNewGameData((prev) => ({ ...prev, [field]: value }));
  };

  const handleCreateOrUpdateGame = async () => {
    setSubmitting(true);
    try {
      const method = isEditingGame ? "PUT" : "POST";
      const url = isEditingGame
        ? `/api/admin/games/${selectedGame?.id}`
        : "/api/admin/games";

      const { player1Id, player2Id, player3Id, player4Id, scheduledDate } =
        newGameData;
      if (
        !player1Id ||
        !player2Id ||
        !player3Id ||
        !player4Id ||
        !scheduledDate
      ) {
        toast({
          title: "Erro",
          description: "Por favor, preencha todos os campos.",
          variant: "destructive",
        });
        setSubmitting(false);
        return;
      }

      const allSelectedPlayers = [player1Id, player2Id, player3Id, player4Id];
      const uniquePlayers = new Set(allSelectedPlayers);
      if (uniquePlayers.size !== 4) {
        toast({
          title: "Erro",
          description: "Os 4 jogadores devem ser únicos.",
          variant: "destructive",
        });
        setSubmitting(false);
        return;
      }

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newGameData),
      });

      if (response.ok) {
        toast({
          title: "Sucesso",
          description: `Jogo ${
            isEditingGame ? "atualizado" : "criado"
          } com sucesso!`,
        });
        setNewGameModalOpen(false);
        setSelectedGame(null);
        setNewGameData({
          player1Id: "",
          player2Id: "",
          player3Id: "",
          player4Id: "",
          scheduledDate: "",
        });
        fetchScheduledGames();
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to save game");
      }
    } catch (error: unknown) {
      console.error("Error creating/updating game:", error);
      toast({
        title: "Erro",
        description:
          error instanceof Error
            ? error.message
            : `Erro ao ${isEditingGame ? "atualizar" : "criar"} jogo.`,
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteGame = async () => {
    if (!gameToDelete) return;

    setSubmitting(true);
    try {
      const response = await fetch(`/api/admin/games/${gameToDelete}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast({
          title: "Sucesso",
          description: "Jogo excluído com sucesso!",
        });
        fetchScheduledGames();
        setGameToDelete(null); // Fecha o AlertDialog após a exclusão
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to delete game");
      }
    } catch (error: unknown) {
      console.error("Error deleting game:", error);
      toast({
        title: "Erro",
        description:
          error instanceof Error ? error.message : "Erro ao excluir jogo.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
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
        <div className="mb-8 flex flex-col items-center justify-center text-center sm:flex-row sm:justify-between sm:text-left">
          <div className="flex items-center space-x-3 mb-4 sm:mb-0">
            <Settings className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">
                Jogos e Resultados
              </h1>
            </div>
          </div>
          <Button onClick={handleOpenNewGameModal} className="w-full sm:w-auto">
            <Gamepad2 className="h-4 w-4 mr-2" />
            Adicionar Novo Jogo
          </Button>
        </div>

        {/* Games List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5" />
              Jogos
            </CardTitle>
          </CardHeader>
          <CardContent>
            {games.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Trophy className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium mb-2">
                  Nenhum jogo cadastrado.
                </p>
                <p className="text-sm">
                  Clique em "Adicionar Novo Jogo" para começar.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {games.map((game) => (
                  <div
                    key={game.id}
                    className="p-4 rounded-xl border border-border hover:shadow-md hover:border-primary/40 transition cursor-pointer bg-card relative"
                    onClick={() => handleSelectGame(game)}
                  >
                    {/* Data + Menu */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {format(new Date(game.scheduledDate), "dd/MM", {
                            locale: ptBR,
                          })}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {format(new Date(game.scheduledDate), "HH:mm", {
                            locale: ptBR,
                          })}
                        </div>
                      </div>

                      {/* Dropdown menu */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-primary absolute top-3 right-3"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <MoreVertical className="h-4 w-4" />
                            <span className="sr-only">Abrir menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenEditGameModal(game);
                            }}
                          >
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-red-600 focus:text-red-600"
                            onClick={(e) => {
                              e.stopPropagation();
                              setGameToDelete(game.id);
                            }}
                          >
                            Excluir
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                      {/* AlertDialog para exclusão */}
                      <AlertDialog
                        open={gameToDelete === game.id}
                        onOpenChange={(open) => {
                          if (!open) setGameToDelete(null);
                        }}
                      >
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Esta ação não pode ser desfeita. Isso excluirá
                              permanentemente o jogo e todos os dados
                              relacionados.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel
                              onClick={(e) => {
                                e.stopPropagation();
                                setGameToDelete(null);
                              }}
                            >
                              Cancelar
                            </AlertDialogCancel>
                            <AlertDialogAction
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteGame();
                              }}
                              disabled={submitting}
                            >
                              {submitting ? "Excluindo..." : "Excluir"}
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>

                    {/* Status Badge*/}
                    <div className="mt-2">
                      <Badge
                        variant={
                          game.status === "scheduled"
                            ? "outline"
                            : game.status === "in_progress"
                            ? "default"
                            : "secondary"
                        }
                      >
                        {game.status === "scheduled"
                          ? "Agendado"
                          : game.status === "in_progress"
                          ? "Em Andamento"
                          : "Finalizado"}
                      </Badge>
                    </div>

                    {/* Times + placar */}
                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                      {/* Time 1 */}
                      <div className="flex flex-col sm:flex-row sm:justify-end items-center gap-2">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={game.player1.image || ""} />
                            <AvatarFallback>
                              {game.player1.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium text-sm">
                            {game.player1.name.split(" ")[0]}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={game.player2.image || ""} />
                            <AvatarFallback>
                              {game.player2.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium text-sm">
                            {game.player2.name.split(" ")[0]}
                          </span>
                        </div>
                      </div>

                      {/* VS + placar */}
                      <div className="text-center">
                        <span className="text-xs text-muted-foreground font-semibold">
                          VS
                        </span>
                        {game.status === "finished" && (
                          <div className="mt-2 text-lg font-bold">
                            {game.team1Score} × {game.team2Score}
                          </div>
                        )}
                      </div>

                      {/* Time 2 */}
                      <div className="flex flex-col sm:flex-row sm:justify-start items-center gap-2">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={game.player3.image || ""} />
                            <AvatarFallback>
                              {game.player3.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium text-sm">
                            {game.player3.name.split(" ")[0]}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={game.player4.image || ""} />
                            <AvatarFallback>
                              {game.player4.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium text-sm">
                            {game.player4.name.split(" ")[0]}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Sets */}
                    {game.status === "finished" &&
                      (game.sets?.length ?? 0) > 0 && (
                        <div className="text-center text-sm text-muted-foreground mt-2">
                          Sets:{" "}
                          {(game.sets ?? [])
                            .map((s) => `${s.team1}-${s.team2}`)
                            .join(", ")}
                        </div>
                      )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Sets Input Modal (Existing) */}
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
                    <div
                      key={`set-${index}-${set.team1}-${set.team2}`}
                      className="space-y-2"
                    >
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
                {sets.some((s) => s.team1 > 0 || s.team2 > 0) && (
                  <div
                    className={`p-3 rounded-lg text-center ${
                      calculateWinner()
                        ? "bg-green-50 border border-green-200"
                        : "bg-yellow-50 border border-yellow-200"
                    }`}
                  >
                    <div className="flex items-center justify-center space-x-2 text-green-700">
                      <Trophy className="h-4 w-4" />
                      <span className="font-semibold text-sm">Vencedor:</span>
                      <span className="text-sm">
                        {calculateWinner() === "team1"
                          ? `${selectedGame.player1.name.split(" ")[0]} & ${
                              selectedGame.player2.name.split(" ")[0]
                            }`
                          : calculateWinner() === "team2"
                          ? `${selectedGame.player3.name.split(" ")[0]} & ${
                              selectedGame.player4.name.split(" ")[0]
                            }`
                          : "Ainda não definido"}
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
                disabled={submitting}
                className="w-full sm:w-auto"
              >
                <Save className="h-4 w-4 mr-2" />
                {submitting ? "Salvando..." : "Salvar Resultado"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* New/Edit Game Modal */}
        <Dialog open={newGameModalOpen} onOpenChange={setNewGameModalOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-center">
                {isEditingGame ? "Editar Jogo" : "Adicionar Novo Jogo"}
              </DialogTitle>
            </DialogHeader>

            <div className="grid gap-4 py-4">
              {/* Player 1 */}
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="player1Id" className="text-right">
                  Jogador 1
                </Label>
                <Select
                  value={newGameData.player1Id}
                  onValueChange={(value) =>
                    handleNewGameDataChange("player1Id", value)
                  }
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Selecione o jogador 1" />
                  </SelectTrigger>
                  <SelectContent>
                    {allPlayers.map((player) => (
                      <SelectItem key={player.id} value={player.id}>
                        {player.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Player 2 */}
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="player2Id" className="text-right">
                  Jogador 2
                </Label>
                <Select
                  value={newGameData.player2Id}
                  onValueChange={(value) =>
                    handleNewGameDataChange("player2Id", value)
                  }
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Selecione o jogador 2" />
                  </SelectTrigger>
                  <SelectContent>
                    {allPlayers.map((player) => (
                      <SelectItem key={player.id} value={player.id}>
                        {player.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Player 3 */}
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="player3Id" className="text-right">
                  Jogador 3
                </Label>
                <Select
                  value={newGameData.player3Id}
                  onValueChange={(value) =>
                    handleNewGameDataChange("player3Id", value)
                  }
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Selecione o jogador 3" />
                  </SelectTrigger>
                  <SelectContent>
                    {allPlayers.map((player) => (
                      <SelectItem key={player.id} value={player.id}>
                        {player.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Player 4 */}
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="player4Id" className="text-right">
                  Jogador 4
                </Label>
                <Select
                  value={newGameData.player4Id}
                  onValueChange={(value) =>
                    handleNewGameDataChange("player4Id", value)
                  }
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Selecione o jogador 4" />
                  </SelectTrigger>
                  <SelectContent>
                    {allPlayers.map((player) => (
                      <SelectItem key={player.id} value={player.id}>
                        {player.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Scheduled Date */}
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="scheduledDate" className="text-right">
                  Data e Hora
                </Label>
                <Input
                  id="scheduledDate"
                  type="datetime-local"
                  value={newGameData.scheduledDate}
                  onChange={(e) =>
                    handleNewGameDataChange("scheduledDate", e.target.value)
                  }
                  className="col-span-3"
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setNewGameModalOpen(false)}
                className="w-full sm:w-auto"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleCreateOrUpdateGame}
                disabled={submitting}
                className="w-full sm:w-auto"
              >
                <Save className="h-4 w-4 mr-2" />
                {submitting
                  ? isEditingGame
                    ? "Atualizando..."
                    : "Adicionando..."
                  : isEditingGame
                  ? "Salvar Alterações"
                  : "Adicionar Jogo"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}

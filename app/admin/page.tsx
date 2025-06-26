
"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Settings, 
  Trophy, 
  Save, 
  Calendar, 
  Clock,
  Users,
  ArrowLeft
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Game, GameSet } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

export default function AdminPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { toast } = useToast();
  const [games, setGames] = useState<Game[]>([]);
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [sets, setSets] = useState<GameSet[]>([{ team1: 0, team2: 0 }]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const isAdmin = session?.user?.role === "admin";

  useEffect(() => {
    if (!isAdmin && !loading) {
      router.push("/");
      return;
    }
    fetchScheduledGames();
  }, [isAdmin, loading, router]);

  const fetchScheduledGames = async () => {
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
  };

  const handleSelectGame = (game: Game) => {
    setSelectedGame(game);
    // Reset sets to empty
    setSets([{ team1: 0, team2: 0 }]);
  };

  const handleSetChange = (index: number, team: 'team1' | 'team2', value: string) => {
    const numValue = parseInt(value) || 0;
    const newSets = [...sets];
    newSets[index] = { ...newSets[index], [team]: numValue };
    setSets(newSets);
  };

  const addSet = () => {
    setSets([...sets, { team1: 0, team2: 0 }]);
  };

  const removeSet = (index: number) => {
    if (sets.length > 1) {
      setSets(sets.filter((_, i) => i !== index));
    }
  };

  const calculateWinner = () => {
    let team1Sets = 0;
    let team2Sets = 0;

    sets.forEach(set => {
      if (set.team1 > set.team2) team1Sets++;
      else if (set.team2 > set.team1) team2Sets++;
    });

    return team1Sets > team2Sets ? 'team1' : team2Sets > team1Sets ? 'team2' : null;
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
    const validSets = sets.filter(set => set.team1 > 0 || set.team2 > 0);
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
      const response = await fetch(`/api/admin/games/${selectedGame.id}/result`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sets: validSets,
          winner,
        }),
      });

      if (response.ok) {
        toast({
          title: "Sucesso",
          description: "Resultado salvo com sucesso!",
        });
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

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto max-w-4xl px-4 py-8">
          <Card className="loading-skeleton h-64" />
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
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
      <Header />
      
      <main className="container mx-auto max-w-6xl px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-2">
            <Settings className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Painel Administrativo</h1>
          </div>
          <p className="text-muted-foreground">
            Insira resultados dos jogos e gerencie o torneio.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Games List */}
          <Card>
            <CardHeader>
              <CardTitle>Jogos Pendentes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {games.filter(g => g.status === 'scheduled').map((game) => (
                  <div
                    key={game.id}
                    className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                      selectedGame?.id === game.id 
                        ? 'border-primary bg-primary/5' 
                        : 'border-border hover:bg-muted/50'
                    }`}
                    onClick={() => handleSelectGame(game)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>{format(new Date(game.scheduledDate), "dd/MM", { locale: ptBR })}</span>
                        <Clock className="h-4 w-4 ml-2" />
                        <span>{format(new Date(game.scheduledDate), "HH:mm", { locale: ptBR })}</span>
                      </div>
                      <Badge variant="outline">Agendado</Badge>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2 text-sm">
                        <Avatar className="h-6 w-6">
                          <AvatarImage src={game.player1.image || ""} />
                          <AvatarFallback className="text-xs">
                            {game.player1.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <span>{game.player1.name}</span>
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <Avatar className="h-6 w-6">
                          <AvatarImage src={game.player2.image || ""} />
                          <AvatarFallback className="text-xs">
                            {game.player2.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <span>{game.player2.name}</span>
                      </div>
                      
                      <div className="text-center text-xs text-muted-foreground">VS</div>
                      
                      <div className="flex items-center space-x-2 text-sm">
                        <Avatar className="h-6 w-6">
                          <AvatarImage src={game.player3.image || ""} />
                          <AvatarFallback className="text-xs">
                            {game.player3.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <span>{game.player3.name}</span>
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <Avatar className="h-6 w-6">
                          <AvatarImage src={game.player4.image || ""} />
                          <AvatarFallback className="text-xs">
                            {game.player4.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <span>{game.player4.name}</span>
                      </div>
                    </div>
                  </div>
                ))}

                {games.filter(g => g.status === 'scheduled').length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Trophy className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>Todos os jogos foram finalizados!</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Result Form */}
          <Card>
            <CardHeader>
              <CardTitle>Inserir Resultado</CardTitle>
            </CardHeader>
            <CardContent>
              {selectedGame ? (
                <div className="space-y-6">
                  {/* Selected Game Info */}
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <div className="text-sm text-muted-foreground mb-2">
                      {format(new Date(selectedGame.scheduledDate), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                    </div>
                    <div className="space-y-2">
                      <div className="font-medium">
                        {selectedGame.player1.name} & {selectedGame.player2.name}
                      </div>
                      <div className="text-center text-sm text-muted-foreground">vs</div>
                      <div className="font-medium">
                        {selectedGame.player3.name} & {selectedGame.player4.name}
                      </div>
                    </div>
                  </div>

                  {/* Sets Input */}
                  <div className="space-y-4">
                    <h4 className="font-semibold">Sets</h4>
                    {sets.map((set, index) => (
                      <div key={index} className="flex items-center space-x-4">
                        <span className="text-sm text-muted-foreground w-12">
                          Set {index + 1}:
                        </span>
                        <Input
                          type="number"
                          min="0"
                          max="50"
                          value={set.team1}
                          onChange={(e) => handleSetChange(index, 'team1', e.target.value)}
                          className="w-20 text-center"
                          placeholder="0"
                        />
                        <span className="text-muted-foreground">x</span>
                        <Input
                          type="number"
                          min="0"
                          max="50"
                          value={set.team2}
                          onChange={(e) => handleSetChange(index, 'team2', e.target.value)}
                          className="w-20 text-center"
                          placeholder="0"
                        />
                        {sets.length > 1 && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => removeSet(index)}
                          >
                            Remover
                          </Button>
                        )}
                      </div>
                    ))}
                    
                    <Button variant="outline" onClick={addSet} className="w-full">
                      Adicionar Set
                    </Button>
                  </div>

                  {/* Winner Preview */}
                  {calculateWinner() && (
                    <div className="p-4 bg-success/10 border border-success/20 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <Trophy className="h-5 w-5 text-success" />
                        <span className="font-semibold">Vencedor:</span>
                        <span>
                          {calculateWinner() === 'team1' 
                            ? `${selectedGame.player1.name} & ${selectedGame.player2.name}`
                            : `${selectedGame.player3.name} & ${selectedGame.player4.name}`
                          }
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Submit Button */}
                  <Button 
                    onClick={handleSubmitResult}
                    disabled={submitting || !calculateWinner()}
                    className="w-full"
                    size="lg"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {submitting ? "Salvando..." : "Salvar Resultado"}
                  </Button>
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Trophy className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Selecione um jogo para inserir o resultado</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

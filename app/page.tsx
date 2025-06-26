
"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Header } from "@/components/header";
import { GameCard } from "@/components/game-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Search, Plus, Filter } from "lucide-react";
import { Game, Player } from "@/lib/types";
import Link from "next/link";

export default function HomePage() {
  const { data: session } = useSession();
  const [games, setGames] = useState<Game[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [filteredGames, setFilteredGames] = useState<Game[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPlayer, setSelectedPlayer] = useState("all");
  const [loading, setLoading] = useState(true);

  const isAdmin = session?.user?.role === "admin";

  useEffect(() => {
    fetchGames();
    fetchPlayers();
  }, []);

  useEffect(() => {
    filterGames();
  }, [games, searchTerm, selectedPlayer]);

  const fetchGames = async () => {
    try {
      const response = await fetch("/api/games");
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

  const fetchPlayers = async () => {
    try {
      const response = await fetch("/api/players");
      if (response.ok) {
        const data = await response.json();
        setPlayers(data);
      }
    } catch (error) {
      console.error("Error fetching players:", error);
    }
  };

  const filterGames = () => {
    let filtered = games;

    // Filter by selected player
    if (selectedPlayer !== "all") {
      filtered = filtered.filter(game => 
        game.player1.name.toLowerCase().includes(selectedPlayer.toLowerCase()) ||
        game.player2.name.toLowerCase().includes(selectedPlayer.toLowerCase()) ||
        game.player3.name.toLowerCase().includes(selectedPlayer.toLowerCase()) ||
        game.player4.name.toLowerCase().includes(selectedPlayer.toLowerCase())
      );
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(game =>
        game.player1.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        game.player2.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        game.player3.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        game.player4.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredGames(filtered);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto max-w-6xl px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="loading-skeleton h-64" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto max-w-6xl px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">
            Bem-vindo, {session?.user?.name}! 🏐
          </h1>
          <p className="text-muted-foreground">
            Acompanhe todos os jogos, resultados e classificação do nosso torneio.
          </p>
        </div>

        {/* Filters */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Buscar por jogador..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Select value={selectedPlayer} onValueChange={setSelectedPlayer}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Filtrar jogador" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os jogadores</SelectItem>
              {players.map((player) => (
                <SelectItem key={player.id} value={player.name}>
                  {player.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {isAdmin && (
            <Link href="/admin">
              <Button className="w-full sm:w-auto">
                <Plus className="h-4 w-4 mr-2" />
                Inserir Resultado
              </Button>
            </Link>
          )}
        </div>

        {/* Games Grid */}
        {filteredGames.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <div className="text-6xl mb-4">🏐</div>
              <h3 className="text-lg font-semibold mb-2">Nenhum jogo encontrado</h3>
              <p className="text-muted-foreground">
                {searchTerm || selectedPlayer !== "all" 
                  ? "Tente ajustar os filtros de busca."
                  : "Ainda não há jogos cadastrados."}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGames.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

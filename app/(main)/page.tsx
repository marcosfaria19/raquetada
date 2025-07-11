"use client";

import { AnimatePresence, motion } from "framer-motion"; // Importar motion e AnimatePresence
import { Filter, Plus, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useState } from "react";
import { GameCard } from "@/components/game-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Game, Player } from "@/lib/types";

export default function HomePage() {
  const { data: session } = useSession();
  const [games, setGames] = useState<Game[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [filteredGames, setFilteredGames] = useState<Game[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPlayer, setSelectedPlayer] = useState("all");
  const [loading, setLoading] = useState(true);

  const isAdmin = session?.user?.role === "admin";

  const fetchGames = useCallback(async () => {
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
  }, []);

  const fetchPlayers = useCallback(async () => {
    try {
      const response = await fetch("/api/players");
      if (response.ok) {
        const data = await response.json();
        setPlayers(data);
      }
    } catch (error) {
      console.error("Error fetching players:", error);
    }
  }, []);

  const filterGames = useCallback(() => {
    let filtered = games;

    // Filter by selected player (correspondência exata)
    if (selectedPlayer !== "all") {
      const lowerSelectedPlayer = selectedPlayer.toLowerCase();
      filtered = filtered.filter(
        (game) =>
          game.player1.name.toLowerCase() === lowerSelectedPlayer ||
          game.player2.name.toLowerCase() === lowerSelectedPlayer ||
          game.player3.name.toLowerCase() === lowerSelectedPlayer ||
          game.player4.name.toLowerCase() === lowerSelectedPlayer
      );
    }

    // Filter by search term (correspondência de limite de palavra)
    if (searchTerm) {
      const regex = new RegExp(`\\b${searchTerm.toLowerCase()}`, "i"); // 'i' para case-insensitive
      filtered = filtered.filter(
        (game) =>
          regex.test(game.player1.name) ||
          regex.test(game.player2.name) ||
          regex.test(game.player3.name) ||
          regex.test(game.player4.name)
      );
    }

    setFilteredGames(filtered);
  }, [games, searchTerm, selectedPlayer]);

  useEffect(() => {
    fetchGames();
    fetchPlayers();
  }, [fetchGames, fetchPlayers]);

  useEffect(() => {
    filterGames();
  }, [filterGames]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto max-w-6xl px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card
                key={`loading-skeleton-${Date.now()}-${i}`}
                className="loading-skeleton h-64"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto max-w-6xl px-0 py-8 sm:px-0 md:px-4 lg:px-4">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            Olá, {session?.user?.name?.split(" ")[0]}!{" "}
            <Image src="/assets/bola.png" alt="Bola" width={40} height={40} />
          </h1>
          <p className="text-muted-foreground">
            Acompanhe todos os jogos, resultados e classificação do nosso
            torneio.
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
              <h3 className="text-lg font-semibold mb-2">
                Nenhum jogo encontrado
              </h3>
              <p className="text-muted-foreground">
                {searchTerm || selectedPlayer !== "all"
                  ? "Tente ajustar os filtros de busca."
                  : "Ainda não há jogos cadastrados."}
              </p>
            </CardContent>
          </Card>
        ) : (
          <AnimatePresence>
            {/* Adicione AnimatePresence aqui */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredGames.map((game) => (
                <motion.div
                  key={game.id} // É crucial ter uma key única para o Framer Motion
                  initial={{ opacity: 0, y: 20 }} // Estado inicial (início da animação)
                  animate={{ opacity: 1, y: 0 }} // Estado de animação (fim da animação)
                  exit={{ opacity: 0, y: -20 }} // Estado de saída (quando o componente é removido)
                  transition={{ duration: 0.3 }} // Duração da transição
                >
                  <Link href={`/game/${game.id}`}>
                    <GameCard game={game} />
                  </Link>
                </motion.div>
              ))}
            </div>
          </AnimatePresence>
        )}
      </main>
    </div>
  );
}

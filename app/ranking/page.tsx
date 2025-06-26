
"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Trophy, Medal, Award, TrendingUp, Users } from "lucide-react";
import { PlayerStats } from "@/lib/types";

export default function RankingPage() {
  const [ranking, setRanking] = useState<PlayerStats[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRanking();
  }, []);

  const fetchRanking = async () => {
    try {
      const response = await fetch("/api/ranking");
      if (response.ok) {
        const data = await response.json();
        setRanking(data);
      }
    } catch (error) {
      console.error("Error fetching ranking:", error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (position: number) => {
    switch (position) {
      case 1:
        return <Trophy className="h-6 w-6 text-yellow-500" />;
      case 2:
        return <Medal className="h-6 w-6 text-gray-400" />;
      case 3:
        return <Award className="h-6 w-6 text-amber-600" />;
      default:
        return (
          <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center text-sm font-bold">
            {position}
          </div>
        );
    }
  };

  const getRankBadge = (position: number) => {
    if (position === 1) return <Badge className="bg-yellow-500">1º Lugar</Badge>;
    if (position === 2) return <Badge className="bg-gray-400">2º Lugar</Badge>;
    if (position === 3) return <Badge className="bg-amber-600">3º Lugar</Badge>;
    return <Badge variant="outline">{position}º Lugar</Badge>;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto max-w-4xl px-4 py-8">
          <div className="space-y-4">
            {[...Array(10)].map((_, i) => (
              <Card key={i} className="loading-skeleton h-24" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto max-w-4xl px-4 py-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="text-6xl mb-4">🏆</div>
          <h1 className="text-3xl font-bold mb-2">Classificação Geral</h1>
          <p className="text-muted-foreground">
            Ranking baseado em vitórias, derrotas e aproveitamento
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6 text-center">
              <Users className="h-8 w-8 mx-auto mb-2 text-primary" />
              <div className="text-2xl font-bold">{ranking.length}</div>
              <p className="text-sm text-muted-foreground">Jogadores Ativos</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <TrendingUp className="h-8 w-8 mx-auto mb-2 text-success" />
              <div className="text-2xl font-bold">
                {ranking.reduce((acc, player) => acc + player.gamesPlayed, 0)}
              </div>
              <p className="text-sm text-muted-foreground">Jogos Disputados</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <Trophy className="h-8 w-8 mx-auto mb-2 text-secondary" />
              <div className="text-2xl font-bold">
                {ranking.length > 0 ? Math.round(ranking[0].winRate) : 0}%
              </div>
              <p className="text-sm text-muted-foreground">Melhor Aproveitamento</p>
            </CardContent>
          </Card>
        </div>

        {/* Ranking List */}
        <div className="space-y-4">
          {ranking.map((player, index) => (
            <Card 
              key={player.playerId} 
              className={`transition-all duration-200 hover:shadow-lg ${
                index < 3 ? 'border-primary/20 bg-gradient-to-r from-primary/5 to-transparent' : ''
              }`}
            >
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  {/* Rank */}
                  <div className="flex-shrink-0">
                    {getRankIcon(player.ranking)}
                  </div>

                  {/* Player Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-3 mb-2">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={`https://i.pinimg.com/originals/68/ef/5f/68ef5f4a27df7207bb40019684526a37.jpg`} />
                        <AvatarFallback>
                          {player.playerId.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold text-lg">Jogador #{player.playerId}</h3>
                        {getRankBadge(player.ranking)}
                      </div>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="hidden sm:flex flex-col items-center space-y-1 text-center min-w-[80px]">
                    <div className="text-sm text-muted-foreground">Jogos</div>
                    <div className="font-bold">{player.gamesPlayed}</div>
                  </div>

                  <div className="flex flex-col items-center space-y-1 text-center min-w-[80px]">
                    <div className="text-sm text-muted-foreground">V/D</div>
                    <div className="font-bold text-success">
                      {player.wins}
                      <span className="text-muted-foreground mx-1">/</span>
                      <span className="text-destructive">{player.losses}</span>
                    </div>
                  </div>

                  <div className="flex flex-col items-center space-y-1 text-center min-w-[80px]">
                    <div className="text-sm text-muted-foreground">Aproveit.</div>
                    <div className={`font-bold text-lg ${
                      player.winRate >= 70 ? 'text-success' :
                      player.winRate >= 50 ? 'text-secondary' : 'text-destructive'
                    }`}>
                      {Math.round(player.winRate)}%
                    </div>
                  </div>

                  <div className="hidden md:flex flex-col items-center space-y-1 text-center min-w-[80px]">
                    <div className="text-sm text-muted-foreground">Sets</div>
                    <div className="font-medium">
                      {player.setsWon}
                      <span className="text-muted-foreground mx-1">/</span>
                      {player.setsLost}
                    </div>
                  </div>
                </div>

                {/* Mobile Stats */}
                <div className="sm:hidden mt-4 pt-4 border-t grid grid-cols-2 gap-4 text-center">
                  <div>
                    <div className="text-sm text-muted-foreground">Jogos</div>
                    <div className="font-bold">{player.gamesPlayed}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Sets</div>
                    <div className="font-medium">
                      {player.setsWon}/{player.setsLost}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {ranking.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <div className="text-6xl mb-4">📊</div>
              <h3 className="text-lg font-semibold mb-2">Classificação em construção</h3>
              <p className="text-muted-foreground">
                Aguarde os primeiros resultados para ver o ranking.
              </p>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}

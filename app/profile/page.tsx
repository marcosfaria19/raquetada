
"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Header } from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  User, 
  Trophy, 
  TrendingUp, 
  Calendar, 
  Target,
  Award,
  Users,
  Zap
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  image?: string;
  role: string;
  skill: number;
  createdAt: Date;
}

interface PlayerStats {
  gamesPlayed: number;
  wins: number;
  losses: number;
  winRate: number;
  setsWon: number;
  setsLost: number;
  setWinRate: number;
  ranking: number;
}

interface GameHistory {
  id: string;
  scheduledDate: Date;
  status: string;
  isWinner: boolean;
  partner: string;
  opponents: string[];
  score: string;
}

export default function ProfilePage() {
  const { data: session } = useSession();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<PlayerStats | null>(null);
  const [gameHistory, setGameHistory] = useState<GameHistory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session?.user?.email) {
      fetchProfile();
    }
  }, [session]);

  const fetchProfile = async () => {
    try {
      const response = await fetch("/api/profile");
      if (response.ok) {
        const data = await response.json();
        setProfile(data.profile);
        setStats(data.stats);
        setGameHistory(data.gameHistory);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const getSkillBadge = (skill: number) => {
    if (skill >= 4) return <Badge className="bg-yellow-500">Expert</Badge>;
    if (skill >= 3) return <Badge className="bg-blue-500">Avançado</Badge>;
    if (skill >= 2) return <Badge className="bg-green-500">Intermediário</Badge>;
    return <Badge variant="outline">Iniciante</Badge>;
  };

  const getRoleBadge = (role: string) => {
    return role === "admin" 
      ? <Badge className="bg-purple-500">Administrador</Badge>
      : <Badge variant="outline">Jogador</Badge>;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto max-w-4xl px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="loading-skeleton h-64" />
            <Card className="loading-skeleton h-64" />
            <Card className="loading-skeleton h-64" />
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto max-w-4xl px-4 py-8">
          <Card>
            <CardContent className="text-center py-12">
              <div className="text-6xl mb-4">👤</div>
              <h3 className="text-lg font-semibold mb-2">Perfil não encontrado</h3>
              <p className="text-muted-foreground">
                Erro ao carregar informações do perfil.
              </p>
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
        {/* Profile Header */}
        <Card className="mb-8">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-6">
              <Avatar className="h-24 w-24">
                <AvatarImage src={profile.image || ""} />
                <AvatarFallback className="text-2xl">
                  {profile.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              
              <div className="text-center md:text-left flex-1">
                <h1 className="text-3xl font-bold mb-2">{profile.name}</h1>
                <p className="text-muted-foreground mb-4">{profile.email}</p>
                
                <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                  {getRoleBadge(profile.role)}
                  {getSkillBadge(profile.skill)}
                  <Badge variant="outline">
                    <Calendar className="h-3 w-3 mr-1" />
                    Desde {format(new Date(profile.createdAt), "MMM yyyy", { locale: ptBR })}
                  </Badge>
                </div>
              </div>

              {stats && (
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary mb-1">
                    #{stats.ranking}
                  </div>
                  <p className="text-sm text-muted-foreground">Posição no Ranking</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Stats Overview */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6 text-center">
                <Target className="h-8 w-8 mx-auto mb-2 text-primary" />
                <div className="text-2xl font-bold">{stats.gamesPlayed}</div>
                <p className="text-sm text-muted-foreground">Jogos Disputados</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6 text-center">
                <Trophy className="h-8 w-8 mx-auto mb-2 text-success" />
                <div className="text-2xl font-bold text-success">{stats.wins}</div>
                <p className="text-sm text-muted-foreground">Vitórias</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6 text-center">
                <TrendingUp className="h-8 w-8 mx-auto mb-2 text-secondary" />
                <div className="text-2xl font-bold">{Math.round(stats.winRate)}%</div>
                <p className="text-sm text-muted-foreground">Aproveitamento</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6 text-center">
                <Zap className="h-8 w-8 mx-auto mb-2 text-orange-500" />
                <div className="text-2xl font-bold">{stats.setsWon}</div>
                <p className="text-sm text-muted-foreground">Sets Ganhos</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Game History */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Award className="h-5 w-5" />
              <span>Histórico de Jogos</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {gameHistory.length > 0 ? (
              <div className="space-y-4">
                {gameHistory.map((game) => (
                  <div
                    key={game.id}
                    className={`p-4 rounded-lg border transition-colors ${
                      game.isWinner 
                        ? 'border-success/20 bg-success/5' 
                        : 'border-destructive/20 bg-destructive/5'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">
                          {format(new Date(game.scheduledDate), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                        </span>
                      </div>
                      <Badge variant={game.isWinner ? "success" : "destructive"}>
                        {game.isWinner ? "Vitória" : "Derrota"}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Dupla:</span>
                        <p className="font-medium">{profile.name} & {game.partner}</p>
                      </div>
                      
                      <div>
                        <span className="text-muted-foreground">Adversários:</span>
                        <p className="font-medium">{game.opponents.join(" & ")}</p>
                      </div>
                      
                      <div>
                        <span className="text-muted-foreground">Placar:</span>
                        <p className="font-medium">{game.score}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <Trophy className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Nenhum jogo disputado ainda</p>
                <p className="text-sm mt-2">Seus jogos aparecerão aqui quando forem finalizados</p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

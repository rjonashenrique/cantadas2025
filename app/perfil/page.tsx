"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { useFavorites } from "@/lib/favorites-context"
import Navigation from "@/components/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/hooks/use-toast"
import {
  Heart,
  MessageSquare,
  BookOpen,
  Calendar,
  Settings,
  User,
  Shield,
  Edit2,
  Loader2,
  Moon,
  Sun,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useRealtimeSync } from "@/lib/realtime-sync"
import { RealtimeIndicator } from "@/components/realtime-indicator"
import { useTheme } from "@/lib/theme-context"

export default function PerfilPage() {
  const { user, updateProfile, logout, isLoading: authLoading } = useAuth()
  const { favorites } = useFavorites()
  const { stats: realtimeStats } = useRealtimeSync()
  const { toast } = useToast()
  const router = useRouter()
  const { theme, toggleTheme } = useTheme()

  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    bio: "",
    avatar_url: "",
  })

  const [preferences, setPreferences] = useState({
    notifications: true,
    newsletter: true,
    darkMode: false,
  })

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
        bio: user.bio || "",
        avatar_url: user.avatar_url || "",
      })
      setPreferences({
        notifications: user.preferences?.notifications ?? true,
        newsletter: user.preferences?.newsletter ?? true,
        darkMode: user.preferences?.darkMode ?? false,
      })
    }
  }, [user])

  useEffect(() => {
    setPreferences((prev) => ({ ...prev, darkMode: theme === "dark" }))
  }, [theme])

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login")
    }
  }, [user, authLoading, router])

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Carregando perfil...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  const handleSaveProfile = async () => {
    setIsSaving(true)
    const success = await updateProfile({
      name: formData.name,
      bio: formData.bio,
      avatar_url: formData.avatar_url,
      preferences,
    })

    setIsSaving(false)
    if (success) {
      toast({
        title: "Perfil atualizado!",
        description: "Suas informações foram salvas com sucesso.",
      })
      setIsEditing(false)
    } else {
      toast({
        title: "Erro ao atualizar",
        description: "Não foi possível salvar as alterações.",
        variant: "destructive",
      })
    }
  }

  const handleDarkModeToggle = (checked: boolean) => {
    toggleTheme()
    setPreferences({ ...preferences, darkMode: checked })
  }

  const memberDays = user.created_at
    ? Math.floor((Date.now() - new Date(user.created_at).getTime()) / (1000 * 60 * 60 * 24))
    : 0

  const stats = [
    {
      label: "Cantadas",
      value: realtimeStats.totalCantadas,
      icon: Heart,
      color: "text-pink-600",
    },
    {
      label: "Mensagens",
      value: favorites.filter((f) => f.type === "mensagem").length,
      icon: MessageSquare,
      color: "text-blue-600",
    },
    {
      label: "Dicas",
      value: realtimeStats.totalDicas,
      icon: BookOpen,
      color: "text-purple-600",
    },
    {
      label: "Dias",
      value: memberDays,
      icon: Calendar,
      color: "text-amber-600",
    },
  ]

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  const memberSinceYear = user.created_at ? new Date(user.created_at).getFullYear() : new Date().getFullYear()

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <Navigation />

      <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 pt-4 sm:pt-8">
        <div className="hidden sm:flex justify-end mb-4">
          <RealtimeIndicator />
        </div>

        <div className="mb-4 sm:mb-8">
          <Card className="border-2">
            <CardContent className="pt-4 sm:pt-6 pb-4 sm:pb-6">
              <div className="flex flex-col items-center gap-4 sm:gap-6 sm:flex-row sm:items-start">
                <Avatar className="h-20 w-20 sm:h-24 sm:w-24 border-4 border-primary/20">
                  <AvatarImage src={user.avatar_url || "/placeholder.svg"} alt={user.name} />
                  <AvatarFallback className="text-xl sm:text-2xl bg-gradient-to-br from-primary to-primary/60 text-primary-foreground">
                    {getInitials(user.name)}
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1 text-center sm:text-left w-full">
                  <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-1 sm:mb-2 truncate">{user.name}</h1>
                  <p className="text-sm sm:text-base text-muted-foreground mb-2 sm:mb-4 truncate">{user.email}</p>
                  {user.bio && (
                    <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl line-clamp-2">{user.bio}</p>
                  )}
                  <div className="flex flex-wrap gap-2 mt-3 sm:mt-4 justify-center sm:justify-start">
                    <Badge variant="secondary" className="text-xs">
                      <Heart className="h-3 w-3 mr-1" />
                      Desde {memberSinceYear}
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      <BookOpen className="h-3 w-3 mr-1" />
                      {favorites.length} Favoritos
                    </Badge>
                  </div>
                </div>

                <div className="flex gap-2 w-full sm:w-auto mt-2 sm:mt-0">
                  <Button
                    variant="outline"
                    size="icon"
                    className="bg-transparent"
                    onClick={toggleTheme}
                    title={theme === "dark" ? "Modo Claro" : "Modo Escuro"}
                  >
                    {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 sm:flex-none bg-transparent"
                    onClick={() => setIsEditing(!isEditing)}
                  >
                    <Edit2 className="h-4 w-4 mr-2 sm:mr-0 sm:hidden" />
                    <span className="sm:hidden">{isEditing ? "Cancelar" : "Editar"}</span>
                    <span className="hidden sm:inline">{isEditing ? "Cancelar" : "Editar Perfil"}</span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:gap-4 mb-4 sm:mb-8">
          {stats.map((stat) => (
            <Card key={stat.label} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-2 sm:pt-6 sm:p-6">
                <div className="flex flex-col items-center text-center">
                  <stat.icon className={`h-5 w-5 sm:h-8 sm:w-8 mb-1 sm:mb-2 ${stat.color}`} />
                  <p className="text-lg sm:text-3xl font-bold mb-0 sm:mb-1">{stat.value}</p>
                  <p className="text-[10px] sm:text-sm text-muted-foreground leading-tight">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="perfil" className="space-y-4 sm:space-y-6">
          <TabsList className="grid w-full grid-cols-3 h-auto p-1">
            <TabsTrigger value="perfil" className="text-xs sm:text-sm py-2 sm:py-2.5 px-1 sm:px-4">
              <User className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Perfil</span>
            </TabsTrigger>
            <TabsTrigger value="configuracoes" className="text-xs sm:text-sm py-2 sm:py-2.5 px-1 sm:px-4">
              <Settings className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Config</span>
            </TabsTrigger>
            <TabsTrigger value="privacidade" className="text-xs sm:text-sm py-2 sm:py-2.5 px-1 sm:px-4">
              <Shield className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Privacidade</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="perfil">
            <Card>
              <CardHeader className="pb-3 sm:pb-6">
                <CardTitle className="text-base sm:text-lg">Informações do Perfil</CardTitle>
                <CardDescription className="text-xs sm:text-sm">Atualize suas informações pessoais</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 sm:space-y-6">
                <div className="space-y-3 sm:space-y-4">
                  <div className="space-y-1.5 sm:space-y-2">
                    <Label htmlFor="name" className="text-xs sm:text-sm">
                      Nome Completo
                    </Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      disabled={!isEditing}
                      className="h-10 sm:h-11 text-sm sm:text-base"
                    />
                  </div>

                  <div className="space-y-1.5 sm:space-y-2">
                    <Label htmlFor="email" className="text-xs sm:text-sm">
                      Email
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      disabled
                      className="h-10 sm:h-11 text-sm sm:text-base bg-muted"
                    />
                    <p className="text-xs text-muted-foreground">O email não pode ser alterado</p>
                  </div>

                  <div className="space-y-1.5 sm:space-y-2">
                    <Label htmlFor="bio" className="text-xs sm:text-sm">
                      Biografia
                    </Label>
                    <Textarea
                      id="bio"
                      placeholder="Conte um pouco sobre você..."
                      value={formData.bio}
                      onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                      disabled={!isEditing}
                      rows={3}
                      className="text-sm sm:text-base resize-none"
                    />
                  </div>

                  <div className="space-y-1.5 sm:space-y-2">
                    <Label htmlFor="avatar_url" className="text-xs sm:text-sm">
                      URL da Foto de Perfil
                    </Label>
                    <Input
                      id="avatar_url"
                      placeholder="https://exemplo.com/foto.jpg"
                      value={formData.avatar_url}
                      onChange={(e) => setFormData({ ...formData, avatar_url: e.target.value })}
                      disabled={!isEditing}
                      className="h-10 sm:h-11 text-sm sm:text-base"
                    />
                  </div>
                </div>

                {isEditing && (
                  <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                    <Button onClick={handleSaveProfile} className="flex-1 h-11 sm:h-10" disabled={isSaving}>
                      {isSaving ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Salvando...
                        </>
                      ) : (
                        "Salvar Alterações"
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setIsEditing(false)}
                      className="flex-1 h-11 sm:h-10"
                      disabled={isSaving}
                    >
                      Cancelar
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="configuracoes">
            <Card>
              <CardHeader className="pb-3 sm:pb-6">
                <CardTitle className="text-base sm:text-lg">Preferências</CardTitle>
                <CardDescription className="text-xs sm:text-sm">Personalize sua experiência no app</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 sm:space-y-6">
                <div className="flex items-center justify-between py-2">
                  <div className="space-y-0.5 flex-1 mr-4">
                    <Label htmlFor="notifications" className="text-sm sm:text-base">
                      Notificações
                    </Label>
                    <p className="text-xs sm:text-sm text-muted-foreground">Receba notificações sobre novidades</p>
                  </div>
                  <Switch
                    id="notifications"
                    checked={preferences.notifications}
                    onCheckedChange={(checked) => setPreferences({ ...preferences, notifications: checked })}
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between py-2">
                  <div className="space-y-0.5 flex-1 mr-4">
                    <Label htmlFor="newsletter" className="text-sm sm:text-base">
                      Newsletter
                    </Label>
                    <p className="text-xs sm:text-sm text-muted-foreground">Receba dicas e conteúdos por email</p>
                  </div>
                  <Switch
                    id="newsletter"
                    checked={preferences.newsletter}
                    onCheckedChange={(checked) => setPreferences({ ...preferences, newsletter: checked })}
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between py-2">
                  <div className="space-y-0.5 flex-1 mr-4">
                    <div className="flex items-center gap-2">
                      <Label htmlFor="darkMode" className="text-sm sm:text-base">
                        Modo Escuro
                      </Label>
                      {theme === "dark" ? (
                        <Moon className="h-4 w-4 text-primary" />
                      ) : (
                        <Sun className="h-4 w-4 text-amber-500" />
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      {theme === "dark" ? "Tema escuro ativado" : "Tema claro ativado"}
                    </p>
                  </div>
                  <Switch id="darkMode" checked={theme === "dark"} onCheckedChange={handleDarkModeToggle} />
                </div>

                <Button onClick={handleSaveProfile} className="w-full h-11 sm:h-10" disabled={isSaving}>
                  {isSaving ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    "Salvar Preferências"
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="privacidade">
            <Card>
              <CardHeader className="pb-3 sm:pb-6">
                <CardTitle className="text-base sm:text-lg">Privacidade e Segurança</CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Gerencie suas configurações de privacidade
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 sm:space-y-6">
                <div className="space-y-3 sm:space-y-4">
                  <div className="p-3 sm:p-4 border rounded-lg">
                    <h3 className="font-semibold mb-1 sm:mb-2 text-sm sm:text-base">Alterar Senha</h3>
                    <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
                      Mantenha sua conta segura alterando sua senha regularmente
                    </p>
                    <Button variant="outline" className="w-full h-10 sm:h-10 text-sm bg-transparent">
                      Alterar Senha
                    </Button>
                  </div>

                  <div className="p-3 sm:p-4 border rounded-lg">
                    <h3 className="font-semibold mb-1 sm:mb-2 text-sm sm:text-base">Dados da Conta</h3>
                    <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
                      Baixe uma cópia de todos os seus dados salvos
                    </p>
                    <Button variant="outline" className="w-full h-10 sm:h-10 text-sm bg-transparent">
                      Exportar Dados
                    </Button>
                  </div>

                  <div className="p-3 sm:p-4 border rounded-lg border-destructive/50">
                    <h3 className="font-semibold mb-1 sm:mb-2 text-destructive text-sm sm:text-base">Zona de Perigo</h3>
                    <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
                      Ações irreversíveis que afetam permanentemente sua conta
                    </p>
                    <Button
                      variant="destructive"
                      className="w-full h-10 sm:h-10 text-sm"
                      onClick={() => {
                        if (confirm("Tem certeza que deseja sair?")) {
                          logout()
                          router.push("/")
                        }
                      }}
                    >
                      Sair da Conta
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}

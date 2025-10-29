import React from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { 
  LayoutDashboard, 
  Bus, 
  Brain, 
  BarChart3, 
  Bell, 
  Smartphone,
  Leaf,
  TrendingUp,
  AlertTriangle,
  LogOut,
  Users,
  Zap,
  Building2
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const navigationItems = [
  {
    title: "Dashboard Geral",
    url: createPageUrl("Dashboard"),
    icon: LayoutDashboard,
  },
  {
    title: "App do Passageiro",
    url: createPageUrl("Passageiro"),
    icon: Users,
    badge: "Novo",
  },
  {
    title: "IA Operacional",
    url: createPageUrl("IAOperacional"),
    icon: Zap,
  },
  {
    title: "Gestores Públicos",
    url: createPageUrl("GestoresPublicos"),
    icon: Building2,
    badge: "Executivo",
  },
  {
    title: "Gestão de Frota",
    url: createPageUrl("Frota"),
    icon: Bus,
  },
  {
    title: "Análises",
    url: createPageUrl("Analise"),
    icon: TrendingUp,
  },
  {
    title: "Sustentabilidade",
    url: createPageUrl("Sustentabilidade"),
    icon: Leaf,
  },
  {
    title: "Alertas",
    url: createPageUrl("Alertas"),
    icon: Bell,
  },
];

export default function Layout({ children }) {
  const location = useLocation();
  const [user, setUser] = React.useState(null);

  const { data: alertasAtivos = [] } = useQuery({
    queryKey: ['alertas-ativos'],
    queryFn: async () => {
      try {
        const alertas = await base44.entities.Alerta.filter({ status: "ativo" });
        return alertas || [];
      } catch (error) {
        console.error("Erro ao carregar alertas:", error);
        return [];
      }
    },
    refetchInterval: 30000,
    initialData: []
  });

  React.useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
      } catch (error) {
        console.error("Erro ao carregar usuário:", error);
      }
    };
    loadUser();
  }, []);

  const handleLogout = async () => {
    await base44.auth.logout();
  };

  const alertasCriticos = alertasAtivos.filter(a => a.prioridade === "critica" || a.prioridade === "alta").length;

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50">
        <Sidebar className="border-r border-slate-200/60 bg-white/80 backdrop-blur-xl">
          <SidebarHeader className="border-b border-slate-200/60 p-6 bg-gradient-to-br from-blue-600 to-blue-700">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-white/30 shadow-lg">
                  <Bus className="w-7 h-7 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-blue-600 animate-pulse" />
              </div>
              <div>
                <h2 className="font-bold text-xl text-white tracking-tight">Urbis Tech</h2>
                <p className="text-xs text-blue-100 font-medium">Mobilidade Inteligente</p>
              </div>
            </div>
          </SidebarHeader>
          
          <SidebarContent className="p-3">
            <SidebarGroup>
              <SidebarGroupLabel className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 py-2 mb-1">
                Navegação Principal
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu className="space-y-1">
                  {navigationItems.map((item) => {
                    const isActive = location.pathname === item.url;
                    const showBadge = item.badge || (item.title === "Alertas" && alertasCriticos > 0);
                    
                    return (
                      <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton 
                          asChild 
                          className={`
                            relative group hover:bg-blue-50 transition-all duration-200 rounded-xl mb-1
                            ${isActive ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/30 hover:from-blue-600 hover:to-blue-700' : 'hover:text-blue-700'}
                          `}
                        >
                          <Link to={item.url} className="flex items-center gap-3 px-4 py-3">
                            <item.icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-600 group-hover:text-blue-600'} transition-colors`} />
                            <div className="flex-1 min-w-0">
                              <div className="font-semibold text-sm truncate">{item.title}</div>
                            </div>
                            {showBadge && (
                              <Badge className={`text-xs px-2 py-0.5 ${
                                item.title === "Alertas" && alertasCriticos > 0 
                                  ? "bg-red-500 text-white animate-pulse"
                                  : item.badge === "Novo"
                                  ? "bg-green-500 text-white"
                                  : "bg-purple-500 text-white"
                              }`}>
                                {item.title === "Alertas" && alertasCriticos > 0 ? alertasCriticos : item.badge}
                              </Badge>
                            )}
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup className="mt-6">
              <SidebarGroupLabel className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 py-2 mb-2">
                Status do Sistema
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <div className="px-4 py-3 space-y-3 bg-gradient-to-br from-slate-50 to-blue-50 rounded-xl border border-slate-200/60">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                      <span className="text-sm font-medium text-slate-700">Sistema Online</span>
                    </div>
                    <TrendingUp className="w-4 h-4 text-green-600" />
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">Alertas Ativos</span>
                    <Badge variant="outline" className="bg-white">
                      {alertasAtivos.length}
                    </Badge>
                  </div>
                  {alertasCriticos > 0 && (
                    <div className="flex items-center gap-2 text-xs text-amber-700 bg-amber-50 px-2 py-1.5 rounded-lg border border-amber-200">
                      <AlertTriangle className="w-3 h-3" />
                      <span className="font-medium">{alertasCriticos} prioritários</span>
                    </div>
                  )}
                </div>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter className="border-t border-slate-200/60 p-4 bg-slate-50/50">
            <div className="space-y-3">
              <div className="flex items-center gap-3 px-3 py-2 bg-white rounded-xl border border-slate-200/60 shadow-sm">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-md">
                  <span className="text-white font-bold text-sm">
                    {user?.full_name?.[0]?.toUpperCase() || "U"}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-slate-900 truncate">
                    {user?.full_name || "Usuário"}
                  </p>
                  <p className="text-xs text-slate-500 truncate">{user?.email || ""}</p>
                  {user?.role === "admin" && (
                    <Badge className="mt-1 text-xs bg-blue-100 text-blue-700 border-blue-200">
                      Administrador
                    </Badge>
                  )}
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="w-full justify-start gap-2 text-slate-700 hover:text-red-600 hover:bg-red-50 hover:border-red-200 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sair do Sistema
              </Button>
            </div>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col">
          <header className="bg-white/80 backdrop-blur-xl border-b border-slate-200/60 px-6 py-4 md:hidden sticky top-0 z-10 shadow-sm">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="hover:bg-slate-100 p-2 rounded-lg transition-colors" />
              <div className="flex items-center gap-2">
                <Bus className="w-6 h-6 text-blue-600" />
                <h1 className="text-xl font-bold text-slate-900">Urbis Tech</h1>
              </div>
            </div>
          </header>

          <div className="flex-1 overflow-auto">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { FilePlus, History, Activity, TrendingUp, Clock, CheckCircle2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getRiskColor, getRiskLabel } from "@/lib/scoreCalculators";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function Dashboard() {
  const { data: evaluations = [], isLoading } = useQuery({
    queryKey: ["evaluations"],
    queryFn: () => base44.entities.Evaluation.list("-created_date", 50),
  });

  const completed = evaluations.filter(e => e.status === "concluida");
  const inProgress = evaluations.filter(e => e.status === "em_andamento");
  const recent = evaluations.slice(0, 5);

  const stats = [
    { label: "Total de Avaliações", value: evaluations.length, icon: Activity, color: "text-primary" },
    { label: "Concluídas", value: completed.length, icon: CheckCircle2, color: "text-green-600" },
    { label: "Em Andamento", value: inProgress.length, icon: Clock, color: "text-yellow-600" },
    {
      label: "Alto Risco",
      value: completed.filter(e => e.overall_risk === "alto" || e.overall_risk === "muito_alto").length,
      icon: TrendingUp,
      color: "text-red-600",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">Avaliação Perioperatória — PAPO v36</p>
        </div>
        <Link to="/nova-avaliacao">
          <Button className="gap-2">
            <FilePlus className="w-4 h-4" />
            Nova Avaliação
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="border-0 shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <p className="text-2xl font-bold">{isLoading ? "—" : stat.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent evaluations */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Avaliações Recentes</h2>
          <Link to="/historico" className="text-sm text-primary hover:underline flex items-center gap-1">
            <History className="w-3.5 h-3.5" />
            Ver todas
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1,2,3].map(i => (
              <div key={i} className="h-20 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        ) : recent.length === 0 ? (
          <Card className="border-0 shadow-sm">
            <CardContent className="py-12 text-center">
              <Activity className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">Nenhuma avaliação realizada ainda.</p>
              <Link to="/nova-avaliacao">
                <Button variant="outline" className="mt-4 gap-2" size="sm">
                  <FilePlus className="w-3.5 h-3.5" />
                  Criar Primeira Avaliação
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {recent.map((ev) => {
              const risk = getRiskColor(ev.overall_risk || "baixo");
              return (
                <Link key={ev.id} to={`/resultado?id=${ev.id}`}>
                  <Card className="border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${risk.dot}`} />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{ev.patient_name}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {ev.surgery_type || "Cirurgia não especificada"} · {ev.requesting_service || ""}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${risk.badge}`}>
                          {ev.status === "concluida" ? getRiskLabel(ev.overall_risk) : "Em andamento"}
                        </span>
                        <p className="text-[10px] text-muted-foreground mt-1">
                          {ev.created_date && format(new Date(ev.created_date), "dd/MM/yy", { locale: ptBR })}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getRiskColor, getRiskLabel } from "@/lib/scoreCalculators";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Search, FilePlus, FileText, Trash2 } from "lucide-react";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export default function History() {
  const [search, setSearch] = useState("");
  const queryClient = useQueryClient();

  const { data: evaluations = [], isLoading } = useQuery({
    queryKey: ["evaluations"],
    queryFn: () => base44.entities.Evaluation.list("-created_date", 100),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Evaluation.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["evaluations"] }),
  });

  const filtered = evaluations.filter(ev =>
    (ev.patient_name || "").toLowerCase().includes(search.toLowerCase()) ||
    (ev.surgery_type || "").toLowerCase().includes(search.toLowerCase()) ||
    (ev.requesting_service || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Histórico</h1>
          <p className="text-muted-foreground text-sm mt-1">{evaluations.length} avaliação(ões)</p>
        </div>
        <Link to="/nova-avaliacao">
          <Button className="gap-2" size="sm">
            <FilePlus className="w-4 h-4" />
            Nova
          </Button>
        </Link>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Buscar por paciente, cirurgia ou serviço..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1,2,3,4].map(i => <div key={i} className="h-20 bg-muted animate-pulse rounded-lg" />)}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="py-12 text-center">
            <FileText className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-muted-foreground text-sm">Nenhuma avaliação encontrada.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((ev) => {
            const risk = getRiskColor(ev.overall_risk || "baixo");
            return (
              <Card key={ev.id} className="border-0 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${risk.dot}`} />
                  <Link to={`/resultado?id=${ev.id}`} className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{ev.patient_name}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {ev.surgery_type || "—"} · {ev.requesting_service || ""} · {ev.evaluator_name || ""}
                    </p>
                  </Link>
                  <div className="text-right shrink-0 flex items-center gap-2">
                    <div>
                      <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${risk.badge}`}>
                        {ev.status === "concluida" ? getRiskLabel(ev.overall_risk) : "Em andamento"}
                      </span>
                      <p className="text-[10px] text-muted-foreground mt-1">
                        {ev.created_date && format(new Date(ev.created_date), "dd/MM/yy HH:mm", { locale: ptBR })}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => deleteMutation.mutate(ev.id)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
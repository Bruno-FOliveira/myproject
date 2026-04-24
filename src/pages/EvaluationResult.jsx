import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getRiskColor, getRiskLabel } from "@/lib/scoreCalculators";
import { ArrowLeft, ShieldCheck, ShieldAlert, AlertTriangle, User, Activity, Copy, Check } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

function groupScoresBySystem(scores) {
  const groups = {
    "Cardiovascular": ["RCRI (Lee)", "AUB-HAS2", "EMAPO", "ASA", "VSG-CRI", "Capacidade Funcional", "PREVENT (AHA 2023)"],
    "Pulmonar": ["ARISCAT"],
    "Renal": ["CKD-EPI (TFGe)"],
    "Hepático": ["Child-Pugh"],
    "Neurológico": ["Risco Neurológico"],
    "Hematológico": ["Risco Hematológico"],
    "Tromboembolismo Venoso": ["Caprini"],
    "Sangramento": ["HAS-BLED", "Risco de Sangramento (Paciente)"],
  };
  const all = Object.values(scores).filter(Boolean);
  const result = {};
  Object.entries(groups).forEach(([label, names]) => {
    const items = all.filter(s => names.includes(s.name));
    if (items.length > 0) result[label] = items;
  });
  return result;
}

function getSystemRisk(items) {
  const levels = { baixo: 1, muito_baixo: 0, intermediario: 2, moderado: 2, alto: 3, muito_alto: 4 };
  let max = 0;
  items.forEach(s => { const l = levels[s.riskLevel] || 0; if (l > max) max = l; });
  return ["muito_baixo", "baixo", "intermediario", "alto", "muito_alto"][max] || "baixo";
}

export default function EvaluationResult() {
  const [copied, setCopied] = useState(false);
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  const { data: ev, isLoading } = useQuery({
    queryKey: ["evaluation", id],
    queryFn: async () => {
      const items = await base44.entities.Evaluation.filter({ id });
      return items[0];
    },
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!ev) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">Avaliação não encontrada.</p>
        <Link to="/historico"><Button variant="outline" className="mt-4">Voltar ao Histórico</Button></Link>
      </div>
    );
  }

  const risk = getRiskColor(ev.overall_risk || "baixo");
  const riskLabel = getRiskLabel(ev.overall_risk || "baixo");
  const isLow = ev.overall_risk === "baixo" || ev.overall_risk === "muito_baixo";
  const isHigh = ev.overall_risk === "alto" || ev.overall_risk === "muito_alto";
  const Icon = isLow ? ShieldCheck : isHigh ? ShieldAlert : AlertTriangle;
  const scores = ev.scores || {};
  const grouped = groupScoresBySystem(scores);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/historico">
          <Button variant="ghost" size="icon"><ArrowLeft className="w-4 h-4" /></Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Resultado da Avaliação de Risco</h1>
          <p className="text-sm text-muted-foreground">
            {ev.created_date && format(new Date(ev.created_date), "dd 'de' MMMM 'de' yyyy, HH:mm", { locale: ptBR })}
          </p>
        </div>
      </div>

      {/* Paciente */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-semibold">{ev.patient_name}</p>
              <p className="text-xs text-muted-foreground">
                {ev.patient_age} anos · {ev.patient_sex} · {ev.patient_weight}kg · {ev.patient_height}cm
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
            <div><span className="text-muted-foreground text-xs">Procedimento</span><p className="font-medium">{ev.surgery_type || "—"}</p></div>
            <div><span className="text-muted-foreground text-xs">Urgência</span><p className="font-medium capitalize">{ev.surgery_urgency || "—"}</p></div>
            <div><span className="text-muted-foreground text-xs">Risco Intrínseco</span><p className="font-medium capitalize">{ev.surgery_risk || "—"}</p></div>
          </div>
        </CardContent>
      </Card>

      {/* Risco Global */}
      <Card className={`border-2 ${risk.border} ${risk.bg}`}>
        <CardContent className="p-6 text-center">
          <Icon className={`w-12 h-12 mx-auto mb-3 ${risk.text}`} />
          <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">Risco Global Perioperatório</p>
          <h3 className={`text-2xl font-bold ${risk.text}`}>{riskLabel}</h3>
          {ev.surgery_type && (
            <p className="text-sm text-muted-foreground mt-2">Para: {ev.surgery_type}</p>
          )}
        </CardContent>
      </Card>

      {/* Risco por Sistemas */}
      {Object.keys(grouped).length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold flex items-center gap-2 text-sm">
            <Activity className="w-4 h-4 text-primary" />
            Risco por Sistemas
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Object.entries(grouped).map(([sistema, items]) => {
              const sysRisk = getSystemRisk(items);
              const r = getRiskColor(sysRisk);
              return (
                <div key={sistema} className={`rounded-lg border p-3 ${r.bg} ${r.border}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold text-foreground">{sistema}</span>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${r.badge}`}>
                      {getRiskLabel(sysRisk)}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {items.map((s, i) => (
                      <div key={i} className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">{s.name}</span>
                        <span className="font-mono font-medium">{s.score}{s.unit ? ` ${s.unit}` : ""}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Conclusão */}
      <Card className="border-0 bg-muted/50">
        <CardContent className="p-4">
          <p className="text-sm leading-relaxed">
            <span className="font-semibold">{ev.patient_name}</span> apresenta{" "}
            <span className={`font-bold ${risk.text}`}>risco global {riskLabel.toLowerCase()}</span>,{" "}
            no momento desta avaliação, para a finalidade do procedimento de{" "}
            <span className="font-semibold">{ev.surgery_type || "—"}</span> proposto neste momento.
          </p>
          {Object.keys(grouped).length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {Object.entries(grouped).map(([sistema, items]) => {
                const r = getRiskColor(getSystemRisk(items));
                return (
                  <span key={sistema} className={`text-xs px-2 py-1 rounded-full ${r.badge}`}>
                    {sistema}: {getRiskLabel(getSystemRisk(items))}
                  </span>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Parecer completo */}
      {ev.full_report && (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-sm">Parecer Completo (copiar e colar)</h3>
              <Button
                size="sm"
                variant="outline"
                className="gap-2"
                onClick={() => {
                  navigator.clipboard.writeText(ev.full_report);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2500);
                }}
              >
                {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                {copied ? "Copiado!" : "Copiar"}
              </Button>
            </div>
            <pre className="text-xs bg-muted rounded-lg p-4 overflow-auto max-h-[600px] whitespace-pre-wrap font-mono leading-relaxed border">
              {ev.full_report}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
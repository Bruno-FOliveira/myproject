import { useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getRiskColor, getRiskLabel } from "@/lib/scoreCalculators";
import { generateFullReport } from "@/lib/reportGenerator";
import { getAllSuggestionLabels } from "@/components/evaluation/StepSuggestions";
import { ShieldCheck, ShieldAlert, AlertTriangle, Copy, Check, Activity } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

function groupScoresBySystem(scores) {
  const groups = {
    "Cardiovascular": ["RCRI (Lee)", "AUB-HAS2", "EMAPO", "ASA", "VSG-CRI", "Capacidade Funcional", "PREVENT (AHA 2023)", "Gupta MICA"],
    "Pulmonar": ["ARISCAT", "Gupta Pneumonia", "Gupta Falência Resp."],
    "Renal": ["CKD-EPI (TFGe)"],
    "Hepático": ["Child-Pugh", "MELD", "MELD-Na"],
    "Fibrilação Atrial": ["CHA₂DS₂-VASc", "DOAC Score"],
    "Tromboembolismo Venoso": ["Caprini (2005)"],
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

export default function StepResult({ overallRisk, scores, data, selectedSuggestions = [] }) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const risk = getRiskColor(overallRisk);
  const riskLabel = getRiskLabel(overallRisk);
  const isLow = overallRisk === "baixo" || overallRisk === "muito_baixo";
  const isHigh = overallRisk === "alto" || overallRisk === "muito_alto";
  const Icon = isLow ? ShieldCheck : isHigh ? ShieldAlert : AlertTriangle;

  const grouped = useMemo(() => groupScoresBySystem(scores), [scores]);
  const suggestionLabels = useMemo(() => getAllSuggestionLabels(scores, data), [scores, data]);
  const fullReport = useMemo(() => generateFullReport(data, scores, overallRisk, selectedSuggestions, suggestionLabels), [data, scores, overallRisk, selectedSuggestions, suggestionLabels]);

  const handleCopy = () => {
    navigator.clipboard.writeText(fullReport).then(() => {
      setCopied(true);
      toast({ description: "Parecer copiado!" });
      setTimeout(() => setCopied(false), 2500);
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Resultado da Avaliação de Risco</h2>
        <p className="text-sm text-muted-foreground">Risco global e risco por sistemas para o procedimento proposto.</p>
      </div>

      {/* Risco Global */}
      <Card className={`border-2 ${risk.border} ${risk.bg}`}>
        <CardContent className="p-6 text-center">
          <Icon className={`w-12 h-12 mx-auto mb-3 ${risk.text}`} />
          <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">Risco Global Perioperatório</p>
          <h3 className={`text-2xl font-bold ${risk.text}`}>{riskLabel}</h3>
          {data.surgery_type && (
            <p className="text-sm text-muted-foreground mt-2">Para: {data.surgery_type}</p>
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
                      <div key={i}>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">{s.name}</span>
                          <span className="font-mono font-medium">{s.score}{s.unit ? ` ${s.unit}` : ""}</span>
                        </div>
                        {s.subScores && (
                          <div className="flex gap-2 pl-2 mt-0.5">
                            <span className="text-[10px] text-muted-foreground">ASCVD: {s.subScores.ascvd}%</span>
                            <span className="text-[10px] text-muted-foreground">IC: {s.subScores.hf}%</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Conclusão resumida */}
      <Card className="border-0 bg-muted/50">
        <CardContent className="p-4">
          <p className="text-sm leading-relaxed">
            <span className="font-semibold">{data.patient_name || "Paciente"}</span> apresenta{" "}
            <span className={`font-bold ${risk.text}`}>risco global {riskLabel.toLowerCase()}</span>,{" "}
            no momento desta avaliação, para a finalidade do procedimento de{" "}
            <span className="font-semibold">{data.surgery_type || "procedimento não informado"}</span> proposto.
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

      {/* Sugestões selecionadas */}
      {selectedSuggestions.length > 0 && (
        <div className="space-y-2">
          <h3 className="font-semibold text-sm">Sugestões clínicas selecionadas</h3>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 space-y-1.5">
            {selectedSuggestions.map((id, i) => (
              <div key={id} className="flex items-start gap-2 text-xs text-blue-900">
                <span className="font-bold shrink-0">{i + 1}.</span>
                <span>{suggestionLabels[id] || id}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Parecer para copiar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Parecer completo (copiar e colar)</h3>
          <Button size="sm" variant="outline" onClick={handleCopy} className="gap-2">
            {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
            {copied ? "Copiado!" : "Copiar"}
          </Button>
        </div>
        <pre className="text-xs bg-muted rounded-lg p-4 overflow-auto max-h-96 whitespace-pre-wrap font-mono leading-relaxed border">
          {fullReport}
        </pre>
      </div>
    </div>
  );
}
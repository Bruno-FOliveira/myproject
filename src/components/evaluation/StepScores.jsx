import { Card, CardContent } from "@/components/ui/card";
import { getRiskColor, getRiskLabel } from "@/lib/scoreCalculators";
import { Heart, Wind, Droplets, Shield, Activity, Brain, Dna, Droplet, FileText } from "lucide-react";

const categoryIcons = {
  "Geral": Activity,
  "Cardiovascular": Heart,
  "Pulmonar": Wind,
  "Renal": Droplets,
  "Hepático": Activity,
  "Neurológico": Brain,
  "Hematológico": Dna,
  "Tromboembolismo Venoso": Shield,
  "Sangramento": Droplet,
  "Fibrilação Atrial": Heart,
};

const categories = {
  "Geral": ["ASA", "Capacidade Funcional"],
  "Cardiovascular": ["RCRI (Lee)", "AUB-HAS2", "EMAPO", "VSG-CRI", "PREVENT (AHA 2023)", "Gupta MICA"],
  "Pulmonar": ["ARISCAT", "Gupta Pneumonia", "Gupta Falência Resp."],
  "Renal": ["CKD-EPI (TFGe)"],
  "Hepático": ["Child-Pugh", "MELD", "MELD-Na"],
  "Tromboembolismo Venoso": ["Caprini (2005)"],
  "Sangramento": ["Risco de Sangramento (Paciente)", "HAS-BLED"],
  "Fibrilação Atrial": ["CHA₂DS₂-VASc", "DOAC Score"],
};

// Descritivos separados
const descriptiveCategories = ["Avaliação Neurológica", "Avaliação Hematológica"];

export default function StepScores({ scores }) {
  const allScores = Object.values(scores).filter(Boolean);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Scores Calculados</h2>
        <p className="text-sm text-muted-foreground">Resultados automáticos baseados nos dados preenchidos.</p>
      </div>

      {Object.entries(categories).map(([category, scoreNames]) => {
        const categoryScores = scoreNames
          .map(name => allScores.find(s => s && s.name === name))
          .filter(Boolean);
        if (categoryScores.length === 0) return null;
        const Icon = categoryIcons[category] || Activity;

        return (
          <div key={category}>
            <div className="flex items-center gap-2 mb-3">
              <Icon className="w-4 h-4 text-muted-foreground" />
              <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{category}</h3>
            </div>
            <div className="space-y-2">
              {categoryScores.map((s, idx) => {
                if (s.incomplete) {
                  return (
                    <Card key={idx} className="border border-yellow-200 bg-yellow-50">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-semibold text-sm">{s.name}</h4>
                              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-800">Incompleto</span>
                            </div>
                            <p className="text-sm text-foreground/80">{s.interpretation}</p>
                            <p className="text-xs text-muted-foreground mt-1">{s.details}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                }
                const risk = getRiskColor(s.riskLevel);
                return (
                  <Card key={idx} className={`border ${risk.border} ${risk.bg}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h4 className="font-semibold text-sm">{s.name}</h4>
                            <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${risk.badge}`}>
                              {getRiskLabel(s.riskLevel)}
                            </span>
                            {s.withLipids === false && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-yellow-100 text-yellow-700">sem colesterol</span>
                            )}
                          </div>
                          <p className="text-sm text-foreground/80">{s.interpretation}</p>
                          {s.subScores && (
                            <div className="flex gap-3 mt-2 flex-wrap">
                              <span className="text-xs bg-white/60 border border-current/20 rounded px-2 py-0.5 font-medium">
                                ASCVD: <strong>{s.subScores.ascvd}%</strong>
                              </span>
                              <span className="text-xs bg-white/60 border border-current/20 rounded px-2 py-0.5 font-medium">
                                IC: <strong>{s.subScores.hf}%</strong>
                              </span>
                            </div>
                          )}
                          <p className="text-xs text-muted-foreground mt-1.5">{s.details}</p>
                        </div>
                        <div className={`text-2xl font-bold ${risk.text} shrink-0`}>
                          {s.score}{s.unit ? <span className="text-xs ml-0.5">{s.unit.replace("% (10 anos)", "%")}</span> : ""}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Seções descritivas: Neurológico e Hematológico */}
      {descriptiveCategories.map(name => {
        const s = allScores.find(sc => sc && sc.name === name);
        if (!s) return null;
        const Icon = name === "Avaliação Neurológica" ? Brain : Dna;
        const color = name === "Avaliação Neurológica" ? "text-indigo-500" : "text-orange-500";
        const borderColor = name === "Avaliação Neurológica" ? "border-indigo-200 bg-indigo-50" : "border-orange-200 bg-orange-50";
        return (
          <div key={name}>
            <div className="flex items-center gap-2 mb-3">
              <Icon className={`w-4 h-4 ${color}`} />
              <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{name}</h3>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground border">Avaliação descritiva</span>
            </div>
            <Card className={`border ${borderColor}`}>
              <CardContent className="p-4">
                <div className="flex items-start gap-2 mb-2">
                  <FileText className={`w-4 h-4 ${color} shrink-0 mt-0.5`} />
                  <p className="text-sm leading-relaxed text-foreground">{s.interpretation}</p>
                </div>
                {s.details && <p className="text-xs text-muted-foreground pl-6">{s.details}</p>}
              </CardContent>
            </Card>
          </div>
        );
      })}

      {allScores.length === 0 && (
        <p className="text-muted-foreground text-sm text-center py-8">
          Os scores serão calculados automaticamente com base nos dados preenchidos.
        </p>
      )}
    </div>
  );
}
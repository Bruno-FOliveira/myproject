import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { AlertTriangle, Info, Heart, Wind, Brain, Droplet, ChevronDown, ChevronUp } from "lucide-react";

// ── Helpers ──────────────────────────────────────────────────────────────────
function RiskBadge({ level }) {
  const map = {
    baixo: "bg-green-100 text-green-800",
    intermediario: "bg-yellow-100 text-yellow-800",
    alto: "bg-orange-100 text-orange-800",
    muito_alto: "bg-red-100 text-red-800",
    moderado: "bg-yellow-100 text-yellow-800",
  };
  const label = {
    baixo: "Baixo", intermediario: "Intermediário", alto: "Alto",
    muito_alto: "Muito Alto", moderado: "Moderado",
  };
  return (
    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${map[level] || map.baixo}`}>
      {label[level] || level}
    </span>
  );
}

function Section({ icon: Icon, title, color = "text-primary", children, defaultOpen = true }) { // eslint-disable-line
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-3 bg-muted/40 hover:bg-muted/60 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Icon className={`w-4 h-4 ${color}`} />
          <span className="text-sm font-semibold">{title}</span>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
      </button>
      {open && <div className="px-4 py-3 space-y-3">{children}</div>}
    </div>
  );
}

function SuggestionItem({ id, label, detail, selected, onToggle }) {
  return (
    <label className="flex items-start gap-3 cursor-pointer p-2 rounded hover:bg-muted/30 transition-colors">
      <Checkbox
        checked={selected}
        onCheckedChange={onToggle}
        className="mt-0.5 shrink-0"
      />
      <div>
        <p className="text-sm font-medium leading-snug">{label}</p>
        {detail && <p className="text-xs text-muted-foreground mt-0.5">{detail}</p>}
      </div>
    </label>
  );
}

// ── Geração de sugestões a partir dos scores ─────────────────────────────────
function buildSuggestions(scores, data) {
  const c = data.comorbidities || {};
  const labs = data.lab_values || {};
  const suggestions = { cardiovascular: [], pulmonar: [], hepatico: [], hematologico: [], neurologico: [], anticoagulacao: [], geral: [] };

  // Fluxo cardiovascular (ACC/AHA)
  const rcri = scores.rcri;
  const mets = scores.mets;
  const guptaMica = scores.guptaMica;
  const prevent = scores.prevent;
  const cha2dsvasc = scores.cha2dsvasc;
  const urgency = data.surgery_urgency;
  const isUrgent = urgency === "urgencia" || urgency === "emergencia";

  if (rcri || guptaMica) {
    const rcriScore = rcri?.score || 0;
    const micaRisk = guptaMica?.score || 0;
    const isLowCardiac = rcriScore <= 1 && micaRisk < 1;
    const isHighCardiac = rcriScore >= 3 || micaRisk >= 5;
    const metsValue = data.functional_capacity_met || 0;

    if (isLowCardiac) {
      suggestions.cardiovascular.push({
        id: "cv_low_proceed",
        label: "Risco cardiovascular < 1%: cirurgia pode prosseguir sem testes adicionais (paciente assintomático)",
        detail: `RCRI ${rcriScore} ponto(s)${guptaMica ? `, Gupta MICA ${micaRisk}%` : ""}. Conforme diretriz ACC/AHA 2014.`
      });
    } else if (isHighCardiac && !isUrgent) {
      if (metsValue >= 4) {
        suggestions.cardiovascular.push({
          id: "cv_high_goodmets",
          label: "Alto risco cardiovascular com capacidade funcional ≥ 4 METs: pode prosseguir sem testes adicionais se assintomático",
          detail: "Capacidade funcional preservada afasta necessidade de investigação adicional na maioria dos casos."
        });
      } else if (metsValue > 0 && metsValue < 4) {
        suggestions.cardiovascular.push({
          id: "cv_high_poormet_stress",
          label: "Alto risco cardiovascular com capacidade funcional < 4 METs: considerar teste de estresse não invasivo se resultado impactará o manejo",
          detail: "Opções: cintilografia de perfusão miocárdica, ecocardiograma de estresse ou RM cardíaca de estresse."
        });
        suggestions.cardiovascular.push({
          id: "cv_high_poormet_cardio",
          label: "Solicitar avaliação cardiológica pré-operatória",
          detail: "Paciente de alto risco com capacidade funcional reduzida. Cardiopatia não investigada pode contraindicar cirurgia eletiva."
        });
      } else {
        suggestions.cardiovascular.push({
          id: "cv_high_unkmet",
          label: "Capacidade funcional desconhecida: testes adicionais podem impactar tomada de decisão",
          detail: "Determinar METs antes de decidir sobre investigação cardiovascular adicional."
        });
      }
    } else if (!isLowCardiac && !isUrgent) {
      suggestions.cardiovascular.push({
        id: "cv_mod_mets",
        label: "Risco cardiovascular intermediário: avaliar capacidade funcional para guiar necessidade de testes",
        detail: "Capacidade funcional ≥ 4 METs: cirurgia sem testes adicionais. < 4 METs: considerar investigação."
      });
    }

    if (isUrgent && isHighCardiac) {
      suggestions.cardiovascular.push({
        id: "cv_urgent_monitor",
        label: "Cirurgia de urgência/emergência com alto risco cardíaco: monitorização perioperatória intensiva",
        detail: "Não retardar cirurgia urgente. Otimizar estratificação de risco no pré-operatório imediato."
      });
    }
  }

  // NT-proBNP / BNP
  if (rcri?.score >= 2 || data.surgery_risk === "alto") {
    if (!labs.bnp && !labs.ntprobnp) {
      suggestions.cardiovascular.push({
        id: "cv_bnp",
        label: "Considerar dosagem de BNP ou NT-proBNP",
        detail: "Em pacientes com RCRI ≥ 2 ou cirurgia de alto risco, BNP/NT-proBNP elevados identificam maior risco de MACE pós-operatório."
      });
    }
    if (labs.ntprobnp > 300 || labs.bnp > 92) {
      suggestions.cardiovascular.push({
        id: "cv_bnp_elevated",
        label: "BNP/NT-proBNP elevados: monitorização cardíaca pós-operatória por 48-72h",
        detail: `NT-proBNP ${labs.ntprobnp || "—"} pg/mL / BNP ${labs.bnp || "—"} pg/mL. Considerar troponina de alta sensibilidade no pós-operatório (1, 24 e 48h).`
      });
    }
  }

  // PREVENT
  if (prevent) {
    if (prevent.riskLevel === "alto" || prevent.riskLevel === "muito_alto") {
      suggestions.cardiovascular.push({
        id: "cv_prevent_statin",
        label: `PREVENT AHA 2023: risco cardiovascular em 10 anos ${prevent.score}% — considerar estatina de alta intensidade`,
        detail: "Meta: redução ≥ 50% LDL-C. Se não atingida com estatina máxima: ezetimiba e/ou inibidores PCSK9."
      });
    } else if (prevent.riskLevel === "intermediario") {
      suggestions.cardiovascular.push({
        id: "cv_prevent_mod_statin",
        label: `PREVENT AHA 2023: risco cardiovascular ${prevent.score}% — considerar estatina de intensidade moderada`,
        detail: "Meta LDL-C < 100 mg/dL e redução ≥ 30%."
      });
    }
  }

  // CHA2DS2-VASc / HAS-BLED
  if (c.fa) {
    if (cha2dsvasc) {
      const score = cha2dsvasc.score;
      const isFemale = data.patient_sex === "feminino";
      const anticoagThreshold = isFemale ? 3 : 2;
      if (score >= anticoagThreshold) {
        suggestions.anticoagulacao.push({
          id: "ac_cha2_anticoag",
          label: `CHA₂DS₂-VASc ${score}: anticoagulação oral indicada em FA não valvar`,
          detail: `Preferir DOAC a varfarina (menor risco hemorrágico, não inferior em eficácia). Avaliar contraindicações.`
        });
      } else {
        suggestions.anticoagulacao.push({
          id: "ac_cha2_low",
          label: `CHA₂DS₂-VASc ${score}: baixo risco tromboembólico — anticoagulação provavelmente não necessária`,
          detail: "Reavaliar periodicamente. Documentar decisão."
        });
      }
    }
    if (scores.hasbled) {
      const hb = scores.hasbled.score;
      if (hb >= 3) {
        suggestions.anticoagulacao.push({
          id: "ac_hasbled_high",
          label: `HAS-BLED ${hb}: alto risco de sangramento — corrigir fatores modificáveis antes de iniciar/manter anticoagulação`,
          detail: "Fatores modificáveis: controle da PA, revisão de AINEs/antiagregantes, INR lábil. HAS-BLED alto NÃO contraindica anticoagulação por si só."
        });
      }
    }
    if (scores.doac_score) {
      const ds = scores.doac_score.score;
      if (ds >= 8) {
        suggestions.anticoagulacao.push({
          id: "ac_doac_high",
          label: `DOAC Score ${ds}: alto risco de sangramento com DOAC`,
          detail: "Avaliar minuciosamente risco-benefício. Identificar e corrigir fatores modificáveis."
        });
      }
    }

    // Manejo perioperatório de anticoagulação
    if (c.uso_varfarina) {
      suggestions.anticoagulacao.push({
        id: "ac_warfarin_bridge",
        label: "Varfarina: planejar bridging perioperatório com heparina",
        detail: "Suspender varfarina 5 dias antes. Iniciar HBPM ou HNF quando INR < 2. Reassumir anticoagulação 12-24h após hemostasia garantida. Decisão deve considerar risco tromboembólico (CHA₂DS₂-VASc) vs. hemorrágico."
      });
    }
    if (c.uso_doac) {
      suggestions.anticoagulacao.push({
        id: "ac_doac_periop",
        label: "DOAC: planejar suspensão perioperatória",
        detail: "Apixabana/Rivaroxabana: suspender 24-48h antes (ClCr > 50). Dabigatrana: 48-72h antes (ClCr > 50). Procedimento de alto sangramento: +24h. Reassumir 24-48h após cirurgia com hemostasia garantida."
      });
    }
  }

  // Pulmonar
  const ariscat = scores.ariscat;
  const pneumonia = scores.guptaPneumonia;
  const respFail = scores.guptaRespFailure;

  if (ariscat?.riskLevel === "alto" || pneumonia?.riskLevel === "alto" || respFail?.riskLevel === "alto") {
    suggestions.pulmonar.push({
      id: "pulm_fisio",
      label: "Alto risco pulmonar: fisioterapia respiratória intensiva pré e pós-operatória",
      detail: "Espirometria de incentivo, técnicas de expansão pulmonar, treino de musculatura respiratória."
    });
    suggestions.pulmonar.push({
      id: "pulm_anest",
      label: "Discutir com anestesiologista estratégias de ventilação protetora intraoperatória",
      detail: "Volume corrente baixo (6 mL/kg PC ideal), PEEP individualizada, manobras de recrutamento."
    });
  }
  if (ariscat?.riskLevel === "intermediario" || ariscat?.riskLevel === "alto") {
    suggestions.pulmonar.push({
      id: "pulm_deambulacao",
      label: "Deambulação precoce e posicionamento antálgico pós-operatório",
      detail: "Reduz atelectasias e aspiração. Preferir analgesia multimodal para evitar splinting respiratório."
    });
  }
  if (c.dpoc) {
    suggestions.pulmonar.push({
      id: "pulm_dpoc_otimizar",
      label: "DPOC: otimizar broncodilatação pré-operatória",
      detail: "Assegurar uso correto de dispositivos inalatórios. Considerar espirometria para estadiamento. Prednisona/corticoide sistêmico se exacerbação recente."
    });
  }
  if (c.apneia_sono) {
    suggestions.pulmonar.push({
      id: "pulm_saos",
      label: "Apneia do sono: assegurar uso de CPAP no pós-operatório",
      detail: "Risco aumentado de hipoxemia e obstrução pós-extubação. Posição supina elevada."
    });
  }
  if (c.tabagismo_ativo) {
    const smoking_abs = c.tabagismo_abstinencia;
    if (!smoking_abs) {
      suggestions.pulmonar.push({
        id: "pulm_tabagismo_cessar",
        label: "Cessar tabagismo pelo menos 4-8 semanas antes de cirurgia eletiva",
        detail: "Cessação ≥ 4 semanas reduz complicações pulmonares. Curtos períodos de abstinência podem não ser suficientes e em alguns estudos aumentam muco."
      });
    }
  }

  // Hepático
  const childPugh = scores.childpugh;
  const meld = scores.meld;
  if (childPugh?.incomplete || meld?.incomplete) {
    const missing = [...(childPugh?.missingFields || []), ...(meld?.missingFields || [])];
    const uniq = [...new Set(missing)];
    suggestions.hepatico.push({
      id: "hepatic_incomplete",
      label: `⚠️ Dados insuficientes para calcular Child-Pugh/MELD: ${uniq.join(", ")} não fornecidos`,
      detail: "Esses escores NÃO constam no relatório final. Forneça os valores laboratoriais para cálculo completo."
    });
  }
  if (childPugh?.classLetter === "B") {
    suggestions.hepatico.push({
      id: "hepatic_b_optim",
      label: "Child-Pugh B: otimizar função hepática antes de cirurgia eletiva",
      detail: "Controle de ascite, encefalopatia e coagulopatia. Cirurgia cardíaca e ressecção hepática extensa contraindicadas."
    });
  }
  if (childPugh?.classLetter === "C") {
    suggestions.hepatico.push({
      id: "hepatic_c_contraind",
      label: "Child-Pugh C: cirurgia eletiva CONTRAINDICADA",
      detail: "Mortalidade perioperatória muito elevada. Discutir com hepatologia e equipe cirúrgica. Tratar complicações da cirrose antes de qualquer procedimento eletivo."
    });
  }
  if (meld?.score >= 15) {
    suggestions.hepatico.push({
      id: "hepatic_meld_high",
      label: `MELD ${meld.score}: mortalidade perioperatória elevada`,
      detail: "MELD ≥ 15 associado a mortalidade > 20% em cirurgias de médio e grande porte. Discutir indicação cirúrgica com equipe multidisciplinar e hepatologia."
    });
  }

  // Hematológico
  const hema = scores.hematologico;
  if (hema?.isDescriptive && hema.findings?.length > 0) {
    hema.concerns?.forEach((c, i) => {
      suggestions.hematologico.push({
        id: `hema_${i}`,
        label: hema.findings[i] || "Achado hematológico",
        detail: c
      });
    });
  }

  // Neurológico
  const neuro = scores.neurologico;
  if (neuro?.isDescriptive && neuro.findings?.length > 0) {
    neuro.concerns?.forEach((c, i) => {
      suggestions.neurologico.push({
        id: `neuro_${i}`,
        label: neuro.findings[i] || "Achado neurológico",
        detail: c
      });
    });
  }

  // Geral
  if (data.surgery_urgency === "emergencia") {
    suggestions.geral.push({
      id: "geral_emergencia",
      label: "Cirurgia de emergência: não retardar a cirurgia por avaliações adicionais",
      detail: "Monitorização intensiva perioperatória. Otimização clínica deve ser realizada simultaneamente, não antes."
    });
  }
  if ((data.patient_age || 0) >= 65) {
    suggestions.geral.push({
      id: "geral_idoso_delirium",
      label: "Paciente idoso (≥ 65 anos): prevenção de delirium perioperatório",
      detail: "Protocolo HELP (Hospital Elder Life Program): reorientação, mobilização precoce, hidratação adequada, controle da dor, minimizar sedativos."
    });
  }
  if (c.dm || c.dm_insulina) {
    suggestions.geral.push({
      id: "geral_dm_glicemia",
      label: "Diabetes: controle glicêmico perioperatório (meta: 140-180 mg/dL)",
      detail: "Glicemia > 200 mg/dL aumenta complicações infecciosas e retarda cicatrização. Ajustar insulinoterapia e antidiabéticos orais conforme protocolo."
    });
  }
  if (c.uso_corticoide) {
    suggestions.geral.push({
      id: "geral_corticoide",
      label: "Uso crônico de corticosteroide: cobertura esteroidal perioperatória (stress dose)",
      detail: "Pacientes em uso de prednisona ≥ 5 mg/dia por > 3 semanas: hidrocortisona 50-100 mg IV no intraoperatório, conforme duração e magnitude da cirurgia."
    });
  }

  return suggestions;
}

// Export para uso no relatório
export function getAllSuggestionLabels(scores, data) {
  const suggestions = buildSuggestions(scores, data);
  const map = {};
  Object.values(suggestions).flat().forEach(s => { map[s.id] = s.label; });
  return map;
}

// ── Componente principal ─────────────────────────────────────────────────────
export default function StepSuggestions({ scores, data, selectedSuggestions, onSelectionChange }) {
  const suggestions = buildSuggestions(scores, data);

  const toggle = (id) => {
    const updated = selectedSuggestions.includes(id)
      ? selectedSuggestions.filter(s => s !== id)
      : [...selectedSuggestions, id];
    onSelectionChange(updated);
  };

  const allSuggestions = Object.values(suggestions).flat();
  const hasSuggestions = allSuggestions.length > 0;

  const sections = [
    { key: "cardiovascular", label: "Cardiovascular", icon: Heart, color: "text-red-500" },
    { key: "anticoagulacao", label: "Anticoagulação / Fibrilação Atrial", icon: Droplet, color: "text-purple-500" },
    { key: "pulmonar", label: "Pulmonar", icon: Wind, color: "text-blue-500" },
    { key: "hepatico", label: "Hepático", icon: Info, color: "text-yellow-600" },
    { key: "hematologico", label: "Hematológico", icon: Droplet, color: "text-orange-500" },
    { key: "neurologico", label: "Neurológico", icon: Brain, color: "text-indigo-500" },
    { key: "geral", label: "Geral / Perioperatório", icon: AlertTriangle, color: "text-gray-500" },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold">Sugestões Clínicas</h2>
        <p className="text-sm text-muted-foreground">Baseadas nos scores calculados. Selecione as que deseja incluir no parecer final.</p>
      </div>

      <Card className="border-yellow-200 bg-yellow-50">
        <CardContent className="p-4">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-yellow-600 shrink-0 mt-0.5" />
            <p className="text-xs text-yellow-800">
              <strong>Aviso:</strong> Estas são <strong>sugestões automáticas</strong> baseadas em escores e diretrizes. Elas <strong>não entram automaticamente</strong> no relatório final. Marque apenas as que são clinicamente pertinentes para este paciente, com base no seu julgamento clínico.
            </p>
          </div>
        </CardContent>
      </Card>

      {!hasSuggestions && (
        <p className="text-sm text-muted-foreground text-center py-8">
          Preencha os dados clínicos e scores para gerar sugestões personalizadas.
        </p>
      )}

      <div className="space-y-3">
        {sections.map(section => {
          const items = suggestions[section.key];
          if (!items || items.length === 0) return null;
          return (
            <Section key={section.key} icon={section.icon} title={section.label} color={section.color}>
              {items.map(item => (
                <SuggestionItem
                  key={item.id}
                  id={item.id}
                  label={item.label}
                  detail={item.detail}
                  selected={selectedSuggestions.includes(item.id)}
                  onToggle={() => toggle(item.id)}
                />
              ))}
            </Section>
          );
        })}
      </div>
    </div>
  );
}
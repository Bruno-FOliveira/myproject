import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useState } from "react";

const comorbidityGroups = [
  {
    title: "Cardiovascular",
    items: [
      { key: "has", label: "Hipertensão Arterial" },
      { key: "dac", label: "Doença Arterial Coronariana (DAC)" },
      { key: "icc", label: "Insuficiência Cardíaca" },
      { key: "fa", label: "Fibrilação Atrial (FA)" },
      { key: "valvulopatia", label: "Valvulopatia" },
      { key: "dap", label: "Doença Arterial Periférica" },
      { key: "stent", label: "Stent coronariano" },
      { key: "avc_ait", label: "AVC / AIT prévio" },
    ],
  },
  {
    title: "Metabólico / Endócrino",
    items: [
      { key: "dm", label: "Diabetes Mellitus" },
      { key: "dm_insulina", label: "DM em uso de insulina" },
      { key: "hipotireoidismo", label: "Hipotireoidismo" },
      { key: "hipertireoidismo", label: "Hipertireoidismo" },
      { key: "obesidade", label: "Obesidade (IMC ≥ 30)" },
      { key: "obesidade_grave", label: "Obesidade grave (IMC ≥ 40)" },
    ],
  },
  {
    title: "Pulmonar",
    items: [
      { key: "dpoc", label: "DPOC" },
      { key: "asma", label: "Asma" },
      { key: "apneia_sono", label: "Apneia Obstrutiva do Sono" },
      { key: "hipertensao_pulmonar", label: "Hipertensão Pulmonar" },
    ],
  },
  {
    title: "Renal / Hepático",
    items: [
      { key: "drc", label: "Doença Renal Crônica" },
      { key: "dialise", label: "Em diálise" },
      { key: "hepatopatia", label: "Hepatopatia Crônica" },
      { key: "cirrose", label: "Cirrose" },
    ],
  },
  {
    title: "Neurológico",
    items: [
      { key: "estenose_carotida", label: "Estenose carotídea" },
      { key: "demencia", label: "Demência / Déficit cognitivo" },
      { key: "dp", label: "Doença de Parkinson" },
      { key: "epilepsia", label: "Epilepsia / anticonvulsivante" },
    ],
  },
  {
    title: "Hematológico",
    items: [
      { key: "coagulopatia", label: "Coagulopatia documentada" },
      { key: "tev_previo", label: "TEV prévio (TVP/EP)" },
      { key: "neoplasia", label: "Neoplasia ativa" },
    ],
  },
  {
    title: "Outros",
    items: [
      { key: "etilismo", label: "Etilismo ativo" },
      { key: "uso_corticoide", label: "Uso crônico de corticosteroide" },
      { key: "uso_estatina", label: "Uso de estatina" },
    ],
  },
];

export default function StepComorbidities({ data, onChange }) {
  const comorbidities = data.comorbidities || {};
  const [showSmokingDetail, setShowSmokingDetail] = useState(
    !!(comorbidities.tabagismo_ativo || comorbidities.tabagismo_passado)
  );

  const toggleComorbidity = (key) => {
    const updated = { ...comorbidities, [key]: !comorbidities[key] };
    onChange({ ...data, comorbidities: updated });
  };

  const updateComorbField = (key, value) => {
    onChange({ ...data, comorbidities: { ...comorbidities, [key]: value } });
  };

  const updateField = (field, value) => onChange({ ...data, [field]: value });

  const hasFa = comorbidities.fa;
  const hasAnticoag = comorbidities.uso_anticoagulante || comorbidities.uso_varfarina || comorbidities.uso_doac;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Comorbidades e Funcionalidade</h2>
        <p className="text-sm text-muted-foreground">Marque as comorbidades presentes.</p>
      </div>

      {/* ASA */}
      <div className="space-y-2">
        <Label>Classificação ASA</Label>
        <Select value={String(data.asa_class || "")} onValueChange={v => updateField("asa_class", Number(v))}>
          <SelectTrigger><SelectValue placeholder="Selecione ASA" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="1">ASA I — Saudável, &lt;70 anos</SelectItem>
            <SelectItem value="2">ASA II — Alteração leve, sem limitação funcional</SelectItem>
            <SelectItem value="3">ASA III — Alteração grave, com limitação funcional</SelectItem>
            <SelectItem value="4">ASA IV — Ameaça constante à vida</SelectItem>
            <SelectItem value="5">ASA V — Moribundo</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Capacidade Funcional */}
      <div className="space-y-2">
        <Label>Capacidade Funcional (METs)</Label>
        <p className="text-xs text-muted-foreground">Consegue subir ladeira ou 2 lances de escada? = ≥ 4 METs</p>
        <Select value={String(data.functional_capacity_met || "")} onValueChange={v => updateField("functional_capacity_met", Number(v))}>
          <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="2">1-3 METs (Ruim) — Apenas AVDs básicas</SelectItem>
            <SelectItem value="5">4-6 METs (Moderada) — Sobe escada, caminha no plano</SelectItem>
            <SelectItem value="8">7-9 METs (Boa) — Caminha rápido, corre curtas distâncias</SelectItem>
            <SelectItem value="10">≥ 10 METs (Excelente) — Esportes intensos</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Tabagismo */}
      <div className="space-y-3 p-3 rounded-lg border bg-muted/30">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Tabagismo</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <label className="flex items-center gap-2 cursor-pointer py-1">
            <Checkbox
              checked={!!comorbidities.tabagismo_ativo}
              onCheckedChange={(v) => {
                updateComorbField("tabagismo_ativo", v);
                if (v) setShowSmokingDetail(true);
              }}
            />
            <span className="text-sm">Tabagismo ativo</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer py-1">
            <Checkbox
              checked={!!comorbidities.tabagismo_passado}
              onCheckedChange={(v) => {
                updateComorbField("tabagismo_passado", v);
                if (v) setShowSmokingDetail(true);
              }}
            />
            <span className="text-sm">Ex-tabagista</span>
          </label>
        </div>
        {(comorbidities.tabagismo_ativo || comorbidities.tabagismo_passado) && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="space-y-1">
              <Label className="text-xs">Carga tabágica (anos-maço)</Label>
              <Input
                type="number" step="any" placeholder="Ex: 20"
                value={comorbidities.tabagismo_carga ?? ""}
                onChange={e => updateComorbField("tabagismo_carga", e.target.value === "" ? undefined : Number(e.target.value))}
                className="h-9 text-sm"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Tempo de uso (anos)</Label>
              <Input
                type="number" step="any" placeholder="Ex: 30"
                value={comorbidities.tabagismo_anos ?? ""}
                onChange={e => updateComorbField("tabagismo_anos", e.target.value === "" ? undefined : Number(e.target.value))}
                className="h-9 text-sm"
              />
            </div>
            {comorbidities.tabagismo_passado && (
              <div className="space-y-1">
                <Label className="text-xs">Abstinência há (anos)</Label>
                <Input
                  type="number" step="any" placeholder="Ex: 5"
                  value={comorbidities.tabagismo_abstinencia ?? ""}
                  onChange={e => updateComorbField("tabagismo_abstinencia", e.target.value === "" ? undefined : Number(e.target.value))}
                  className="h-9 text-sm"
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Anticoagulação / Antiagregação */}
      <div className="space-y-3 p-3 rounded-lg border bg-muted/30">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Anticoagulação / Antiagregação</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <label className="flex items-center gap-2 cursor-pointer py-1">
            <Checkbox
              checked={!!comorbidities.uso_antiagregante}
              onCheckedChange={() => toggleComorbidity("uso_antiagregante")}
            />
            <span className="text-sm">Antiagregante (AAS, clopidogrel)</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer py-1">
            <Checkbox
              checked={!!comorbidities.uso_antiagregante_duplo}
              onCheckedChange={() => toggleComorbidity("uso_antiagregante_duplo")}
            />
            <span className="text-sm">Dupla antiagregação</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer py-1">
            <Checkbox
              checked={!!comorbidities.uso_varfarina}
              onCheckedChange={() => toggleComorbidity("uso_varfarina")}
            />
            <span className="text-sm">Varfarina (anticoagulante oral)</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer py-1">
            <Checkbox
              checked={!!comorbidities.uso_doac}
              onCheckedChange={() => toggleComorbidity("uso_doac")}
            />
            <span className="text-sm">DOAC (apixabana, rivaroxabana, etc.)</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer py-1">
            <Checkbox
              checked={!!comorbidities.uso_anticoagulante}
              onCheckedChange={() => toggleComorbidity("uso_anticoagulante")}
            />
            <span className="text-sm">Outro anticoagulante (heparina, enoxaparina)</span>
          </label>
        </div>

        {/* HAS-BLED condicional: FA + anticoagulante */}
        {hasFa && (comorbidities.uso_varfarina || comorbidities.uso_doac || comorbidities.uso_anticoagulante) && (
          <div className="mt-3 p-3 rounded-lg bg-blue-50 border border-blue-200">
            <p className="text-xs font-semibold text-blue-800 mb-2">
              ℹ️ FA + anticoagulante detectados — Dados adicionais para HAS-BLED{comorbidities.uso_doac ? " e DOAC Score" : ""}:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                { key: "has_bled_sbp_uncontrolled", label: "PAS não controlada (> 160 mmHg)" },
                { key: "has_bled_labile_inr", label: "INR lábil (< 60% do tempo em faixa)" },
                { key: "has_bled_bleeding_history", label: "Sangramento maior prévio" },
                { key: "has_bled_alcohol", label: "Etilismo ≥ 8 drinques/semana" },
                { key: "has_bled_nsaid", label: "Uso de AINEs" },
              ].map(item => (
                <label key={item.key} className="flex items-center gap-2 cursor-pointer py-0.5">
                  <Checkbox
                    checked={!!comorbidities[item.key]}
                    onCheckedChange={() => toggleComorbidity(item.key)}
                  />
                  <span className="text-xs">{item.label}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* DOAC Score extra: FA + DOAC */}
        {hasFa && comorbidities.uso_doac && (
          <div className="mt-2 p-3 rounded-lg bg-purple-50 border border-purple-200">
            <p className="text-xs font-semibold text-purple-800 mb-2">
              ℹ️ DOAC Score — dados adicionais:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                { key: "doac_underweight", label: "Baixo peso (IMC < 18,5 kg/m²)" },
              ].map(item => (
                <label key={item.key} className="flex items-center gap-2 cursor-pointer py-0.5">
                  <Checkbox
                    checked={!!comorbidities[item.key]}
                    onCheckedChange={() => toggleComorbidity(item.key)}
                  />
                  <span className="text-xs">{item.label}</span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Comorbidities checkboxes */}
      {comorbidityGroups.map((group) => (
        <div key={group.title}>
          <h3 className="text-sm font-semibold mb-2 text-muted-foreground uppercase tracking-wide">{group.title}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {group.items.map((item) => (
              <label key={item.key} className="flex items-center gap-2 cursor-pointer py-1">
                <Checkbox
                  checked={!!comorbidities[item.key]}
                  onCheckedChange={() => toggleComorbidity(item.key)}
                />
                <span className="text-sm">{item.label}</span>
              </label>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
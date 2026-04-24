import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { AlertTriangle } from "lucide-react";

const physicalAlertOptions = [
  { key: "febre", label: "Febre (Tax > 37,8°C)" },
  { key: "taquicardia", label: "Taquicardia em repouso (FC > 100 bpm)" },
  { key: "hipotensao", label: "Hipotensão (PAS < 90 mmHg)" },
  { key: "hipertensao_grave", label: "Hipertensão grave (PAS ≥ 180 ou PAD ≥ 110)" },
  { key: "dessaturacao", label: "Dessaturação (SpO₂ < 94% em ar ambiente)" },
  { key: "dispneia_repouso", label: "Dispneia em repouso ou aos mínimos esforços" },
  { key: "edema_agudo", label: "Edema agudo de pulmão / crepitações difusas" },
  { key: "ascite_tensa", label: "Ascite tensa / abdome agudo" },
  { key: "ictericia", label: "Icterícia" },
  { key: "alteracao_consciencia", label: "Alteração do nível de consciência" },
  { key: "sinais_infeccao", label: "Sinais de infecção ativa / sepse" },
  { key: "sangramento_ativo", label: "Sangramento ativo" },
];

export default function StepClinical({ data, onChange }) {
  const alerts = data.physical_exam_alerts || [];

  const toggleAlert = (key) => {
    const updated = alerts.includes(key)
      ? alerts.filter(a => a !== key)
      : [...alerts, key];
    onChange({ ...data, physical_exam_alerts: updated });
  };

  const update = (field, value) => onChange({ ...data, [field]: value });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Anamnese e Exame Físico</h2>
        <p className="text-sm text-muted-foreground">Documente a história clínica e os achados do exame físico.</p>
      </div>

      {/* Alergias */}
      <div className="space-y-1.5">
        <Label>Alergias</Label>
        <Input
          placeholder="Ex: Dipirona, Penicilina, látex... (NKDA se nega)"
          value={data.allergies || ""}
          onChange={e => update("allergies", e.target.value)}
        />
      </div>

      {/* Medicamentos contínuos */}
      <div className="space-y-1.5">
        <Label>Medicamentos de uso contínuo</Label>
        <Textarea
          placeholder="Liste os medicamentos com doses e frequência..."
          value={data.medications || ""}
          onChange={e => update("medications", e.target.value)}
          className="min-h-[80px] resize-none"
        />
      </div>

      {/* Medicamentos prévios */}
      <div className="space-y-1.5">
        <Label>Medicamentos prévios relevantes / suspensos</Label>
        <Input
          placeholder="Ex: AAS suspenso há 7 dias, Metformina suspensa..."
          value={data.previous_medications || ""}
          onChange={e => update("previous_medications", e.target.value)}
        />
      </div>

      {/* Outras comorbidades */}
      <div className="space-y-1.5">
        <Label>Outras comorbidades não listadas</Label>
        <Textarea
          placeholder="Comorbidades relevantes não contempladas nas opções anteriores..."
          value={data.other_comorbidities || ""}
          onChange={e => update("other_comorbidities", e.target.value)}
          className="min-h-[70px] resize-none"
        />
      </div>

      {/* Anamnese */}
      <div className="space-y-1.5">
        <Label>Anamnese perioperatória</Label>
        <Textarea
          placeholder="Queixa principal, história da doença atual, história cirúrgica prévia, intercorrências anestésicas anteriores..."
          value={data.anamnesis || ""}
          onChange={e => update("anamnesis", e.target.value)}
          className="min-h-[100px] resize-none"
        />
      </div>

      {/* Exame Físico */}
      <div className="space-y-1.5">
        <Label>Exame físico dirigido</Label>
        <Textarea
          placeholder="PA: ___/___  FC: ___  FR: ___  Tax: ___  SpO₂: ___%&#10;Geral: ...&#10;Cardiorrespiratório: ...&#10;Abdome: ...&#10;Membros: ..."
          value={data.physical_exam || ""}
          onChange={e => update("physical_exam", e.target.value)}
          className="min-h-[110px] resize-none font-mono text-sm"
        />
      </div>

      {/* Alertas do exame físico */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-orange-500" />
          <Label className="text-orange-700 font-semibold">Achados de alerta (elevam o risco perioperatório)</Label>
        </div>
        <p className="text-xs text-muted-foreground">Marque achados presentes que podem contraindicar ou adiar a cirurgia.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 rounded-lg border border-orange-200 bg-orange-50">
          {physicalAlertOptions.map(opt => (
            <label key={opt.key} className="flex items-center gap-2 cursor-pointer py-1">
              <Checkbox
                checked={alerts.includes(opt.key)}
                onCheckedChange={() => toggleAlert(opt.key)}
                className="border-orange-400 data-[state=checked]:bg-orange-500"
              />
              <span className="text-sm text-orange-900">{opt.label}</span>
            </label>
          ))}
        </div>
        {alerts.length > 0 && (
          <div className="flex items-start gap-2 p-3 rounded-lg bg-orange-100 border border-orange-300">
            <AlertTriangle className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
            <p className="text-sm text-orange-800 font-medium">
              {alerts.length} achado(s) de alerta identificado(s). Estes achados serão destacados no parecer final e podem indicar necessidade de adiamento da cirurgia.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
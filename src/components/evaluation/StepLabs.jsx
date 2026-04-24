import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle2, Activity, Stethoscope } from "lucide-react";

// Labs básicos pedidos para todos
const basicLabs = [
  { key: "sbp", label: "PA Sistólica (mmHg)", placeholder: "Ex: 130", hint: "Vital / PREVENT" },
  { key: "hemoglobin", label: "Hemoglobina (g/dL)", placeholder: "Ex: 12.5", hint: "Hemograma" },
  { key: "platelets", label: "Plaquetas (x1000/µL)", placeholder: "Ex: 200", hint: "Hemograma" },
  { key: "inr", label: "RNI/INR", placeholder: "Ex: 1.1", hint: "Coagulação" },
  { key: "tp_seconds", label: "TP (segundos)", placeholder: "Ex: 12.5", hint: "Coagulação" },
  { key: "ttpa_ratio", label: "TTPa (relação)", placeholder: "Ex: 1.0", hint: "Coagulação" },
  { key: "urea", label: "Ureia (mg/dL)", placeholder: "Ex: 30", hint: "Função renal" },
  { key: "creatinine", label: "Creatinina (mg/dL)", placeholder: "Ex: 1.0", hint: "Função renal" },
  { key: "pcr", label: "PCR (mg/L)", placeholder: "Ex: 5.0", hint: "Inflamatório" },
  { key: "vhs", label: "VHS (mm/h)", placeholder: "Ex: 15", hint: "Inflamatório" },
];

// Labs condicionais
const conditionalLabs = [
  {
    group: "Glicemia / DM",
    condition: "dm",
    items: [
      { key: "glucose", label: "Glicemia (mg/dL)", placeholder: "Ex: 100" },
      { key: "hba1c", label: "HbA1c (%)", placeholder: "Ex: 6.5" },
    ]
  },
  {
    group: "Cardíaco (RCRI ≥ 2 / cardiopata)",
    condition: "cardiac",
    items: [
      { key: "bnp", label: "BNP (pg/mL)", placeholder: "Ex: 50" },
      { key: "ntprobnp", label: "NT-proBNP (pg/mL)", placeholder: "Ex: 100" },
      { key: "troponin", label: "Troponina (ng/mL)", placeholder: "Ex: 0.01" },
    ]
  },
  {
    group: "Lipidograma / Risco Cardiovascular (PREVENT AHA 2023)",
    condition: "cardiac",
    items: [
      { key: "total_cholesterol", label: "Colesterol Total (mg/dL)", placeholder: "Ex: 200" },
      { key: "hdl", label: "HDL-C (mg/dL)", placeholder: "Ex: 50" },
      { key: "ldl", label: "LDL-C (mg/dL)", placeholder: "Ex: 120" },
      { key: "triglycerides", label: "Triglicerídeos (mg/dL)", placeholder: "Ex: 150" },
    ]
  },
  {
    group: "Eletrólitos",
    condition: "eletrolitos",
    items: [
      { key: "sodium", label: "Sódio (mEq/L)", placeholder: "Ex: 140" },
      { key: "potassium", label: "Potássio (mEq/L)", placeholder: "Ex: 4.0" },
    ]
  },
  {
    group: "Hepático (hepatopata / cirrótico)",
    condition: "hepatic",
    items: [
      { key: "albumin", label: "Albumina (g/dL)", placeholder: "Ex: 3.8" },
      { key: "bilirubin", label: "Bilirrubina Total (mg/dL)", placeholder: "Ex: 0.8" },
      { key: "tgo", label: "TGO/AST (U/L)", placeholder: "Ex: 25" },
      { key: "tgp", label: "TGP/ALT (U/L)", placeholder: "Ex: 25" },
    ]
  },
  {
    group: "Pulmonar (SpO₂ / DPOC / ARISCAT)",
    condition: "pulmonar",
    items: [
      { key: "spo2", label: "SpO₂ em ar ambiente (%)", placeholder: "Ex: 97" },
    ]
  },
];

const ecgOptions = [
  { value: "normal", label: "Normal" },
  { value: "brd", label: "BRD" },
  { value: "bre", label: "BRE (novo ou antigo)" },
  { value: "fa", label: "Fibrilação Atrial" },
  { value: "flutter", label: "Flutter atrial" },
  { value: "bavt", label: "BAV total" },
  { value: "bav2", label: "BAV 2º grau" },
  { value: "tsvp", label: "TSVP / taquiarritmia" },
  { value: "supradesnivel", label: "Supradesnivelamento de ST" },
  { value: "infradesnivel", label: "Infradesnivelamento de ST / isquemia" },
  { value: "qt_longo", label: "QT longo" },
  { value: "sobrecarga_ve", label: "Sobrecarga de VE" },
  { value: "marcapasso", label: "Ritmo de marcapasso" },
  { value: "sequela_infarto", label: "Sequela de infarto (onda Q)" },
  { value: "outros", label: "Outros achados (descrever)" },
];

const xrayOptions = [
  { value: "normal", label: "Normal" },
  { value: "cardiomegalia", label: "Cardiomegalia" },
  { value: "derrame_pleural", label: "Derrame pleural" },
  { value: "congestao", label: "Congestão / edema pulmonar" },
  { value: "condensacao", label: "Condensação / pneumonia" },
  { value: "enfisema", label: "Enfisema / hiperinsuflação" },
  { value: "pneumotorax", label: "Pneumotórax" },
  { value: "massas", label: "Massas / nódulos pulmonares" },
  { value: "alargamento_mediastino", label: "Alargamento mediastinal" },
  { value: "outros", label: "Outros (descrever)" },
];

const prohibitiveECG = ["bre", "bavt", "bav2", "tsvp", "supradesnivel", "fa"];
const prohibitiveXray = ["congestao", "pneumotorax", "alargamento_mediastino", "condensacao"];

export default function StepLabs({ data, onChange }) {
  const labs = data.lab_values || {};
  const c = data.comorbidities || {};

  const updateLab = (key, value) => {
    onChange({ ...data, lab_values: { ...labs, [key]: value === "" ? undefined : Number(value) } });
  };

  const update = (field, value) => onChange({ ...data, [field]: value });

  // Determine which conditional groups to show based on comorbidities
  const showGroup = {
    dm: c.dm || c.dm_insulina,
    cardiac: c.dac || c.icc || c.fa || (data.surgery_risk === "intermediario" || data.surgery_risk === "alto"),
    eletrolitos: c.drc || c.dialise || c.dm || c.has,
    hepatic: c.hepatopatia || c.cirrose,
    pulmonar: c.dpoc || c.asma || c.hipertensao_pulmonar || c.apneia_sono,
  };

  const ecgIsProhibitive = prohibitiveECG.includes(data.ecg_finding);
  const xrayIsProhibitive = prohibitiveXray.includes(data.xray_finding);

  return (
    <div className="space-y-7">
      <div>
        <h2 className="text-lg font-semibold">Exames Complementares</h2>
        <p className="text-sm text-muted-foreground">Exames básicos para todos + exames condicionais conforme perfil clínico.</p>
      </div>

      {/* Basic labs */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Badge variant="secondary" className="text-xs">Pedido para todos</Badge>
          <span className="text-sm font-medium text-foreground">Exames básicos</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {basicLabs.map((field) => (
            <div key={field.key} className="space-y-1">
              <Label className="text-xs">{field.label}</Label>
              <div className="text-[10px] text-muted-foreground -mt-0.5">{field.hint}</div>
              <Input
                type="number"
                step="any"
                placeholder={field.placeholder}
                value={labs[field.key] ?? ""}
                onChange={e => updateLab(field.key, e.target.value)}
                className="h-9 text-sm"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Conditional labs */}
      {conditionalLabs.map(group => (
        showGroup[group.condition] && (
          <div key={group.group}>
            <div className="flex items-center gap-2 mb-3">
              <Badge className="text-xs bg-blue-100 text-blue-800 border-blue-200">Condicional</Badge>
              <span className="text-sm font-medium text-foreground">{group.group}</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {group.items.map(field => (
                <div key={field.key} className="space-y-1">
                  <Label className="text-xs">{field.label}</Label>
                  <Input
                    type="number"
                    step="any"
                    placeholder={field.placeholder}
                    value={labs[field.key] ?? ""}
                    onChange={e => updateLab(field.key, e.target.value)}
                    className="h-9 text-sm"
                  />
                </div>
              ))}
            </div>
          </div>
        )
      ))}

      {/* ECG */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-primary" />
          <span className="text-sm font-semibold">ECG (12 derivações)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Principal achado / ritmo</Label>
            <Select value={data.ecg_finding || ""} onValueChange={v => {
              const isProhib = prohibitiveECG.includes(v);
              onChange({ ...data, ecg_finding: v, ecg_prohibitive: isProhib });
            }}>
              <SelectTrigger className="h-9 text-sm">
                <SelectValue placeholder="Selecione o achado" />
              </SelectTrigger>
              <SelectContent>
                {ecgOptions.map(o => (
                  <SelectItem key={o.value} value={o.value}>
                    {prohibitiveECG.includes(o.value) ? "⚠️ " : ""}{o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Laudo / observações do ECG</Label>
            <Input
              placeholder="Descreva livremente..."
              value={data.ecg_result || ""}
              onChange={e => update("ecg_result", e.target.value)}
              className="h-9 text-sm"
            />
          </div>
        </div>
        {ecgIsProhibitive && (
          <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <p className="text-sm text-red-800 font-medium">
              Achado potencialmente proibitivo: requer avaliação cardiológica antes da cirurgia eletiva.
            </p>
          </div>
        )}
        {data.ecg_finding && !ecgIsProhibitive && (
          <div className="flex items-center gap-2 p-2 rounded-lg bg-green-50 border border-green-200">
            <CheckCircle2 className="w-4 h-4 text-green-600" />
            <p className="text-sm text-green-800">ECG sem achado proibitivo no momento.</p>
          </div>
        )}
      </div>

      {/* Rx de tórax */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Stethoscope className="w-4 h-4 text-primary" />
          <span className="text-sm font-semibold">Rx de Tórax no leito (PA ou AP)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Principal achado</Label>
            <Select value={data.xray_finding || ""} onValueChange={v => {
              const isProhib = prohibitiveXray.includes(v);
              onChange({ ...data, xray_finding: v, xray_prohibitive: isProhib });
            }}>
              <SelectTrigger className="h-9 text-sm">
                <SelectValue placeholder="Selecione o achado" />
              </SelectTrigger>
              <SelectContent>
                {xrayOptions.map(o => (
                  <SelectItem key={o.value} value={o.value}>
                    {prohibitiveXray.includes(o.value) ? "⚠️ " : ""}{o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Laudo / observações do Rx</Label>
            <Input
              placeholder="Descreva livremente..."
              value={data.xray_result || ""}
              onChange={e => update("xray_result", e.target.value)}
              className="h-9 text-sm"
            />
          </div>
        </div>
        {xrayIsProhibitive && (
          <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <p className="text-sm text-red-800 font-medium">
              Achado potencialmente proibitivo no Rx: necessita avaliação clínica/radiológica antes de prosseguir.
            </p>
          </div>
        )}
        {data.xray_finding && !xrayIsProhibitive && (
          <div className="flex items-center gap-2 p-2 rounded-lg bg-green-50 border border-green-200">
            <CheckCircle2 className="w-4 h-4 text-green-600" />
            <p className="text-sm text-green-800">Rx sem achado proibitivo no momento.</p>
          </div>
        )}
      </div>

      {/* Outros exames */}
      <div className="space-y-1.5">
        <Label className="text-sm font-medium">Outros exames complementares</Label>
        <Textarea
          placeholder="Ecocardiograma, cintilografia, cateterismo, espirometria, US, TC, etc..."
          value={data.other_exams || ""}
          onChange={e => update("other_exams", e.target.value)}
          className="min-h-[70px] resize-none text-sm"
        />
      </div>
    </div>
  );
}
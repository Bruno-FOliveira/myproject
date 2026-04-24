import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

const bleedingTable = [
  {
    level: "Muito baixo", percent: "< 0,5%", color: "bg-green-50 border-green-200 text-green-800",
    examples: "Cateterismo diagnóstico, endoscopia sem biópsia, biópsia cutânea, exame oftalmológico, extração dentária simples"
  },
  {
    level: "Baixo", percent: "0,5–1,5%", color: "bg-blue-50 border-blue-200 text-blue-800",
    examples: "Colecistectomia laparoscópica, apendicectomia, herniorrafia, histerectomia vaginal, artroscopia, cirurgia de catarata, TURP"
  },
  {
    level: "Intermediário", percent: "1,5–3%", color: "bg-yellow-50 border-yellow-200 text-yellow-800",
    examples: "Artroplastia total de quadril/joelho, ressecção colorretal, nefrectomia, prostatectomia radical, cirurgia de coluna, amputação"
  },
  {
    level: "Alto", percent: "> 3%", color: "bg-red-50 border-red-200 text-red-800",
    examples: "Cirurgia aórtica/vascular maior, cirurgia cardíaca (CABG, valva), hepatectomia parcial, pancreatectomia (Whipple), cistectomia total, neurocirurgia intracraniana"
  },
];

export default function StepSurgery({ data, onChange }) {
  const update = (field, value) => onChange({ ...data, [field]: value });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Dados da Cirurgia</h2>
        <p className="text-sm text-muted-foreground">Informações sobre o procedimento proposto.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2 space-y-2">
          <Label>Tipo de Cirurgia Proposta *</Label>
          <Input placeholder="Ex: Artroplastia total de quadril" value={data.surgery_type || ""} onChange={e => update("surgery_type", e.target.value)} />
        </div>

        <div className="space-y-2">
          <Label>Urgência</Label>
          <Select value={data.surgery_urgency || ""} onValueChange={v => update("surgery_urgency", v)}>
            <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="eletiva">Eletiva</SelectItem>
              <SelectItem value="urgencia">Urgência</SelectItem>
              <SelectItem value="emergencia">Emergência</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Tipo de Anestesia</Label>
          <Select value={data.anesthesia_type || ""} onValueChange={v => update("anesthesia_type", v)}>
            <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="geral">Geral</SelectItem>
              <SelectItem value="neuraxial">Neuraxial (raqui/peridural)</SelectItem>
              <SelectItem value="regional">Bloqueio Regional</SelectItem>
              <SelectItem value="local">Local</SelectItem>
              <SelectItem value="sedacao">Sedação</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Duração Estimada (horas)</Label>
          <Input type="number" step="0.5" placeholder="Ex: 2.5" value={data.estimated_duration_hours || ""} onChange={e => update("estimated_duration_hours", Number(e.target.value))} />
        </div>

        <div className="space-y-3">
          <Label>Risco Intrínseco da Cirurgia</Label>
          <RadioGroup value={data.surgery_risk || ""} onValueChange={v => update("surgery_risk", v)} className="space-y-2">
            <div className="flex items-center gap-2">
              <RadioGroupItem value="baixo" id="risk-low" />
              <Label htmlFor="risk-low" className="font-normal text-sm">Baixo (&lt;1%): superficial, ocular, endoscópica</Label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem value="intermediario" id="risk-mid" />
              <Label htmlFor="risk-mid" className="font-normal text-sm">Intermediário (1-5%): ortopédica maior, intraperitoneal</Label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem value="alto" id="risk-high" />
              <Label htmlFor="risk-high" className="font-normal text-sm">Alto (&gt;5%): vascular maior, urgência, transplante</Label>
            </div>
          </RadioGroup>
        </div>

        <div className="space-y-3">
          <Label>Risco de Sangramento do Procedimento</Label>
          <RadioGroup value={data.bleeding_risk || ""} onValueChange={v => update("bleeding_risk", v)} className="space-y-2">
            <div className="flex items-center gap-2">
              <RadioGroupItem value="muito_baixo" id="bleed-vlow" />
              <Label htmlFor="bleed-vlow" className="font-normal text-sm">Muito baixo (&lt;0,5%)</Label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem value="baixo" id="bleed-low" />
              <Label htmlFor="bleed-low" className="font-normal text-sm">Baixo (0,5–1,5%)</Label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem value="intermediario" id="bleed-mid" />
              <Label htmlFor="bleed-mid" className="font-normal text-sm">Intermediário (1,5–3%)</Label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem value="alto" id="bleed-high" />
              <Label htmlFor="bleed-high" className="font-normal text-sm">Alto (&gt;3%)</Label>
            </div>
          </RadioGroup>
        </div>
      </div>

      {/* Tabela de referência de risco de sangramento */}
      <BleedingReferenceTable />
    </div>
  );
}

function BleedingReferenceTable() {
  const [open, setOpen] = useState(false);
  return (
    <div className="border rounded-lg overflow-hidden">
      <button
        className="w-full flex items-center justify-between px-4 py-3 bg-muted/50 hover:bg-muted text-sm font-medium"
        onClick={() => setOpen(o => !o)}
      >
        <span>📋 Tabela de Referência: Risco de Sangramento por Procedimento</span>
        {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>
      {open && (
        <div className="p-3 space-y-2">
          <p className="text-xs text-muted-foreground mb-3">Baseado nas diretrizes ESC/ACCP. Use como referência para classificar o procedimento acima.</p>
          {bleedingTable.map((row) => (
            <div key={row.level} className={`rounded-lg border p-3 ${row.color}`}>
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold text-sm">{row.level}</span>
                <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-white/60">{row.percent}</span>
              </div>
              <p className="text-xs leading-relaxed">{row.examples}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
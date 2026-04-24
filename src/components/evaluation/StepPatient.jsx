import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function StepPatient({ data, onChange }) {
  const update = (field, value) => onChange({ ...data, [field]: value });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Dados do Paciente</h2>
        <p className="text-sm text-muted-foreground">Informações básicas para a avaliação.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2 space-y-2">
          <Label>Nome do Paciente *</Label>
          <Input placeholder="Nome completo" value={data.patient_name || ""} onChange={e => update("patient_name", e.target.value)} />
        </div>

        <div className="space-y-2">
          <Label>Idade *</Label>
          <Input type="number" placeholder="Anos" value={data.patient_age || ""} onChange={e => update("patient_age", Number(e.target.value))} />
        </div>

        <div className="space-y-2">
          <Label>Sexo *</Label>
          <Select value={data.patient_sex || ""} onValueChange={v => update("patient_sex", v)}>
            <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="masculino">Masculino</SelectItem>
              <SelectItem value="feminino">Feminino</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Peso (kg)</Label>
          <Input type="number" placeholder="kg" value={data.patient_weight || ""} onChange={e => update("patient_weight", Number(e.target.value))} />
        </div>

        <div className="space-y-2">
          <Label>Altura (cm)</Label>
          <Input type="number" placeholder="cm" value={data.patient_height || ""} onChange={e => update("patient_height", Number(e.target.value))} />
        </div>

        <div className="space-y-2">
          <Label>Serviço Solicitante</Label>
          <Input placeholder="Ex: Ortopedia" value={data.requesting_service || ""} onChange={e => update("requesting_service", e.target.value)} />
        </div>

        <div className="space-y-2">
          <Label>Residente Avaliador</Label>
          <Input placeholder="Seu nome" value={data.evaluator_name || ""} onChange={e => update("evaluator_name", e.target.value)} />
        </div>
      </div>
    </div>
  );
}
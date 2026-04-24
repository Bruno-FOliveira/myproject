import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, ArrowRight, Save, Loader2 } from "lucide-react";
import StepIndicator from "@/components/evaluation/StepIndicator";
import StepPatient from "@/components/evaluation/StepPatient";
import StepSurgery from "@/components/evaluation/StepSurgery";
import StepComorbidities from "@/components/evaluation/StepComorbidities";
import StepClinical from "@/components/evaluation/StepClinical";
import StepLabs from "@/components/evaluation/StepLabs";
import StepScores from "@/components/evaluation/StepScores";
import StepSuggestions from "@/components/evaluation/StepSuggestions";
import StepResult from "@/components/evaluation/StepResult";
import {
  calculateRCRI, calculateASA, calculateMETs, calculateAUBHAS2,
  calculateEMAPO, calculateVSGCRI, calculateARISCAT, calculateCaprini,
  calculateCKDEPI, calculateChildPugh, calculateMELD, calculateOverallRisk,
  calculatePREVENT, calculateGuptaMICA, calculateGuptaPneumonia, calculateGuptaRespFailure,
  calculateCHA2DS2VASc, calculateHASBLED, calculateDOACScore,
  assessNeurologicalRisk, assessHematologicalRisk, calculatePatientBleedingRisk
} from "@/lib/scoreCalculators";
import { generateFullReport } from "@/lib/reportGenerator";

// Map surgery type text to Gupta procedure category
function getProcedureType(surgeryType, surgeryRisk) {
  const t = (surgeryType || "").toLowerCase();
  if (t.includes("aorta") || t.includes("aórtic")) return "aortic";
  if (t.includes("vascular periféric") || t.includes("bypass")) return "peripheral_vascular";
  if (t.includes("vascular")) return "peripheral_vascular";
  if (t.includes("torac") || t.includes("pneumon") || t.includes("lobect")) return "intrathoracic";
  if (t.includes("pulm")) return "pulmonary";
  if (t.includes("colect") || t.includes("laparot") || t.includes("laparosc") || t.includes("abdom")) return "intraabdominal";
  if (t.includes("gastr") || t.includes("duoden") || t.includes("esôfag")) return "upper_gi";
  if (t.includes("cereb") || t.includes("craen") || t.includes("intracrani")) return "brain";
  if (t.includes("colun") || t.includes("lombar") || t.includes("cervi") || t.includes("torác")) return "spine";
  if (t.includes("quadril") || t.includes("joelh") || t.includes("artroplast")) return "orthopedic";
  if (t.includes("tireoid") || t.includes("paratireoid") || t.includes("suprarren")) return "endocrine";
  if (t.includes("mama") || t.includes("mastect")) return "breast";
  if (t.includes("pescoç") || t.includes("pescoço") || t.includes("cervic")) return "neck";
  if (t.includes("próstat") || t.includes("prostat")) return "prostate";
  if (t.includes("urol") || t.includes("vesic") || t.includes("rim") || t.includes("nefr")) return "urologic";
  if (t.includes("pele") || t.includes("cutân") || t.includes("derm")) return "skin";
  if (t.includes("otorrino") || t.includes("ouvid") || t.includes("nariz") || t.includes("laringe")) return "ear_nose_throat";
  if (t.includes("reto") || t.includes("anus") || t.includes("hemorr")) return "anorectal";
  if (t.includes("bariatr") || t.includes("bypass gástric")) return "bariatric";
  if (t.includes("cardiac") || t.includes("cardíac") || t.includes("valv") || t.includes("coronar") || t.includes("bypass coronar")) return "cardiac";
  if (surgeryRisk === "alto") return "intraabdominal";
  return "other";
}

export default function NewEvaluation() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({});
  const [selectedSuggestions, setSelectedSuggestions] = useState([]);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const scores = useMemo(() => {
    const s = {};
    const c = data.comorbidities || {};
    const labs = data.lab_values || {};
    const age = data.patient_age || 0;
    const procedureType = getProcedureType(data.surgery_type, data.surgery_risk);
    const asaClass = data.asa_class || 1;
    const functionalStatus = "independent"; // default — pode ser expandido
    const isEmergency = data.surgery_urgency === "emergencia";
    const isSmokerLastYear = !!(c.tabagismo_ativo || (c.tabagismo_passado && (c.tabagismo_abstinencia || 0) < 1));
    const sepsis = data.sepsis_status || "none";

    // ASA
    if (data.asa_class) s.asa = calculateASA({ asaClass: data.asa_class });

    // METs
    if (data.functional_capacity_met) s.mets = calculateMETs(data.functional_capacity_met);

    // RCRI
    s.rcri = calculateRCRI({
      highRiskSurgery: data.surgery_risk === "alto" || data.surgery_risk === "intermediario",
      ischemicHeartDisease: !!c.dac,
      heartFailure: !!c.icc,
      cerebrovascularDisease: !!c.avc_ait,
      insulinTherapy: !!c.dm_insulina,
      creatinine: labs.creatinine || 0,
    });

    // AUB-HAS2
    s.aubhas2 = calculateAUBHAS2({
      age,
      hemoglobin: labs.hemoglobin || 15,
      heartDiseaseHistory: !!(c.dac || c.icc || c.fa || c.valvulopatia || c.stent),
      anginaOrDyspnea: !!(c.dac && c.icc),
      vascularSurgery: ["aortic", "peripheral_vascular"].includes(procedureType),
      emergencySurgery: isEmergency,
    });

    // EMAPO
    const emapoItems = [];
    if (c.has && c.dac) emapoItems.push({ points: 4 });
    if (c.dm_insulina || (c.dm && c.drc)) emapoItems.push({ points: 4 });
    if (data.surgery_risk === "alto" || data.surgery_risk === "intermediario") emapoItems.push({ points: 4 });
    if (age > 70) emapoItems.push({ points: 5 });
    if (c.icc) emapoItems.push({ points: 5 });
    if (c.fa) emapoItems.push({ points: 5 });
    if (labs.creatinine > 2.3 || labs.urea > 50 || labs.potassium < 3) emapoItems.push({ points: 5 });
    if (c.dac) emapoItems.push({ points: 10 });
    if (isEmergency) emapoItems.push({ points: 10 });
    s.emapo = calculateEMAPO(emapoItems);

    // VSG-CRI (vascular only)
    if (["aortic", "peripheral_vascular"].includes(procedureType)) {
      s.vsgcri = calculateVSGCRI({
        age, coronaryArteryDisease: !!c.dac, heartFailure: !!c.icc,
        copd: !!c.dpoc, creatinine: labs.creatinine || 0,
        smoking: !!(c.tabagismo_ativo), insulinDiabetes: !!c.dm_insulina,
        chronicBetaBlocker: false, priorCABG: false,
      });
    }

    // Gupta MICA
    s.guptaMica = calculateGuptaMICA({
      age,
      functionalStatus,
      asaClass,
      creatinineElevated: labs.creatinine > 1.5,
      procedureType,
    });

    // ARISCAT
    s.ariscat = calculateARISCAT({
      age,
      spo2: labs.spo2 || 98,
      respiratoryInfection: !!data.respiratory_infection,
      hemoglobin: labs.hemoglobin || 14,
      incisionSite: ["intrathoracic", "pulmonary"].includes(procedureType) ? "intratoracica"
        : ["intraabdominal", "upper_gi", "aortic"].includes(procedureType) ? "abdominal_alta"
        : "periferica",
      durationHours: data.estimated_duration_hours || 1,
      emergencySurgery: isEmergency,
    });

    // Gupta Pneumonia
    s.guptaPneumonia = calculateGuptaPneumonia({
      age, copd: !!c.dpoc, functionalStatus, asaClass, sepsis,
      smokingLastYear: isSmokerLastYear, procedureType,
    });

    // Gupta Resp Failure
    s.guptaRespFailure = calculateGuptaRespFailure({
      functionalStatus, asaClass, sepsis, emergency: isEmergency, procedureType,
    });

    // CKD-EPI
    if (labs.creatinine && age && data.patient_sex) {
      s.ckdepi = calculateCKDEPI({ age, creatinine: labs.creatinine, sex: data.patient_sex });
    }

    // Child-Pugh (hepático)
    if (c.cirrose || c.hepatopatia) {
      s.childpugh = calculateChildPugh({
        bilirubin: labs.bilirubin,
        albumin: labs.albumin,
        ascites: c.ascite || "ausente",
        encephalopathy: c.encefalopatia || "nenhuma",
        inr: labs.inr,
      });
    }

    // MELD (hepático)
    if (c.cirrose || c.hepatopatia) {
      s.meld = calculateMELD({
        bilirubin: labs.bilirubin,
        creatinine: labs.creatinine,
        inr: labs.inr,
        sodium: labs.sodium,
        sex: data.patient_sex,
      });
    }

    // Caprini (2005)
    const capriniItems = [];
    if (age >= 41 && age <= 60) capriniItems.push({ points: 1 });
    if (age >= 61 && age <= 74) capriniItems.push({ points: 2 });
    if (age >= 75) capriniItems.push({ points: 3 });
    const w = data.patient_weight || 0;
    const h = data.patient_height || 0;
    if (w && h && (w / ((h / 100) ** 2)) > 25) capriniItems.push({ points: 1 });
    if (c.icc) capriniItems.push({ points: 1 });
    if (c.dpoc) capriniItems.push({ points: 1 });
    if (c.tev_previo) capriniItems.push({ points: 3 });
    if (c.neoplasia) capriniItems.push({ points: 2 });
    if (data.surgery_risk === "intermediario" || data.surgery_risk === "alto") capriniItems.push({ points: 2 });
    if (isEmergency) capriniItems.push({ points: 1 });
    if (c.tabagismo_ativo) capriniItems.push({ points: 1 });
    if (c.fa) capriniItems.push({ points: 1 });
    if (c.uso_varfarina || c.uso_doac || c.uso_anticoagulante) capriniItems.push({ points: 1 });
    if (["orthopedic"].includes(procedureType)) capriniItems.push({ points: 3 }); // major lower extremity
    s.caprini = calculateCaprini(capriniItems);

    // PREVENT (AHA 2023)
    if (age >= 30 && data.patient_sex) {
      const hasCholesterol = !!(labs.total_cholesterol && labs.hdl);
      const bmi = w && h ? w / ((h / 100) ** 2) : undefined;
      s.prevent = calculatePREVENT({
        age, sex: data.patient_sex,
        totalChol: labs.total_cholesterol,
        hdl: labs.hdl,
        sbp: labs.sbp || 120,
        sbpTreated: !!c.has,
        diabetes: !!(c.dm || c.dm_insulina),
        smoking: !!(c.tabagismo_ativo),
        eGFR: s.ckdepi ? s.ckdepi.score : 90,
        useCholesterol: hasCholesterol,
        statins: !!c.uso_estatina,
        bmi,
      });
    }

    // CHA2DS2-VASc (FA)
    if (c.fa) {
      s.cha2dsvasc = calculateCHA2DS2VASc({
        age, sex: data.patient_sex,
        chf: !!c.icc, hypertension: !!c.has,
        stroke_tia: !!c.avc_ait,
        vascular_disease: !!(c.dac || c.dap || c.stent),
        diabetes: !!(c.dm || c.dm_insulina),
      });
    }

    // HAS-BLED (FA + anticoagulante)
    if (c.fa && (c.uso_varfarina || c.uso_doac || c.uso_anticoagulante)) {
      s.hasbled = calculateHASBLED({
        sbp_uncontrolled: !!c.has_bled_sbp_uncontrolled,
        renal_disease: !!(c.drc || c.dialise),
        liver_disease: !!(c.cirrose || c.hepatopatia),
        avc_previo: !!c.avc_ait,
        sangramento_previo: !!c.has_bled_bleeding_history,
        inr_labil: !!c.has_bled_labile_inr,
        age,
        antiplatelet_nsaid: !!(c.uso_antiagregante || c.has_bled_nsaid),
        alcohol: !!(c.etilismo || c.has_bled_alcohol),
      });
    }

    // DOAC Score (FA + DOAC)
    if (c.fa && c.uso_doac) {
      const eGFR = s.ckdepi ? s.ckdepi.score : 90;
      const bmi = w && h ? w / ((h / 100) ** 2) : 25;
      s.doac_score = calculateDOACScore({
        age, creatinine_clearance: eGFR,
        underweight: bmi < 18.5 || !!c.doac_underweight,
        stroke_tia: !!c.avc_ait,
        diabetes: !!(c.dm || c.dm_insulina),
        hypertension: !!c.has,
        antiplatelet: c.uso_antiagregante_duplo ? "dual" : c.uso_antiagregante ? "aspirin" : "none",
        nsaid: !!c.has_bled_nsaid,
        bleeding_history: !!c.has_bled_bleeding_history,
        liver_disease: !!(c.cirrose || c.hepatopatia),
      });
    }

    // Avaliação Neurológica (descritiva)
    s.neurologico = assessNeurologicalRisk({
      avc_ait: !!c.avc_ait, demencia: !!c.demencia,
      estenose_carotida: !!c.estenose_carotida, dp: !!c.dp, epilepsia: !!c.epilepsia,
      age, has: !!c.has, dm: !!(c.dm || c.dm_insulina),
      anticoagulante: !!(c.uso_anticoagulante || c.uso_varfarina || c.uso_doac),
      surgeryType: data.surgery_type,
    });

    // Avaliação Hematológica (descritiva)
    s.hematologico = assessHematologicalRisk({
      hemoglobin: labs.hemoglobin, platelets: labs.platelets,
      inr: labs.inr, ttpa_ratio: labs.ttpa_ratio,
      coagulopatia: !!c.coagulopatia,
      anticoagulante: !!(c.uso_anticoagulante || c.uso_varfarina || c.uso_doac),
      antiagregante: !!c.uso_antiagregante,
    });

    // Risco de Sangramento (Paciente)
    s.sangramento_paciente = calculatePatientBleedingRisk({
      inr: labs.inr, platelets: labs.platelets, hemoglobin: labs.hemoglobin,
      coagulopatia: !!c.coagulopatia,
      anticoagulante: !!(c.uso_anticoagulante || c.uso_varfarina || c.uso_doac),
      antiagregante: !!c.uso_antiagregante,
      hepatopatia: !!c.hepatopatia, cirrose: !!c.cirrose,
      drc: !!c.drc, dialise: !!c.dialise, ttpa_ratio: labs.ttpa_ratio,
    });

    return s;
  }, [data]);

  const overallRisk = useMemo(() => calculateOverallRisk(scores), [scores]);

  const handleSave = async () => {
    setSaving(true);
    const recommendations = [];
    Object.values(scores).forEach(s => {
      if (s) recommendations.push(`${s.name}: ${s.interpretation}`);
    });

    // Collect selected suggestions text for report
    const fullReport = generateFullReport(data, scores, overallRisk, selectedSuggestions);

    await base44.entities.Evaluation.create({
      ...data,
      scores,
      overall_risk: overallRisk,
      recommendation: overallRisk,
      recommendations_detail: recommendations.join("\n"),
      full_report: fullReport,
      selected_suggestions: selectedSuggestions,
      status: "concluida",
    });

    setSaving(false);
    navigate("/historico");
  };

  const TOTAL_STEPS = 8;

  const renderStep = () => {
    switch (step) {
      case 0: return <StepPatient data={data} onChange={setData} />;
      case 1: return <StepSurgery data={data} onChange={setData} />;
      case 2: return <StepComorbidities data={data} onChange={setData} />;
      case 3: return <StepClinical data={data} onChange={setData} />;
      case 4: return <StepLabs data={data} onChange={setData} />;
      case 5: return <StepScores scores={scores} />;
      case 6: return <StepSuggestions scores={scores} data={data} selectedSuggestions={selectedSuggestions} onSelectionChange={setSelectedSuggestions} />;
      case 7: return <StepResult overallRisk={overallRisk} scores={scores} data={data} selectedSuggestions={selectedSuggestions} />;
      default: return null;
    }
  };

  const canProceed = step === 0 ? !!data.patient_name : true;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Nova Avaliação Perioperatória</h1>
        <p className="text-sm text-muted-foreground mt-1">Preencha os dados para calcular os scores automaticamente.</p>
      </div>

      <StepIndicator currentStep={step} />

      <Card className="border-0 shadow-sm">
        <CardContent className="p-5 sm:p-6">
          {renderStep()}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => setStep(s => s - 1)}
          disabled={step === 0}
          className="gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Anterior
        </Button>

        {step < TOTAL_STEPS - 1 ? (
          <Button onClick={() => setStep(s => s + 1)} disabled={!canProceed} className="gap-2">
            Próximo
            <ArrowRight className="w-4 h-4" />
          </Button>
        ) : (
          <Button onClick={handleSave} disabled={saving} className="gap-2">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Salvar Avaliação
          </Button>
        )}
      </div>
    </div>
  );
}
import { getRiskLabel } from "./scoreCalculators";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const ecgLabels = {
  normal: "Ritmo sinusal, sem alterações agudas",
  brd: "Bloqueio de ramo direito",
  bre: "Bloqueio de ramo esquerdo",
  fa: "Fibrilação atrial",
  flutter: "Flutter atrial",
  bavt: "BAV total",
  bav2: "BAV 2º grau",
  tsvp: "Taquiarritmia supraventricular",
  supradesnivel: "Supradesnivelamento de ST",
  infradesnivel: "Infradesnivelamento de ST / isquemia",
  qt_longo: "QT longo",
  sobrecarga_ve: "Sobrecarga de VE",
  marcapasso: "Ritmo de marcapasso",
  sequela_infarto: "Sequela de infarto (onda Q patológica)",
  outros: "Outros achados",
};

const xrayLabels = {
  normal: "Sem alterações significativas",
  cardiomegalia: "Cardiomegalia",
  derrame_pleural: "Derrame pleural",
  congestao: "Sinais de congestão / edema pulmonar",
  condensacao: "Condensação pulmonar",
  enfisema: "Enfisema / hiperinsuflação",
  pneumotorax: "Pneumotórax",
  massas: "Massas / nódulos pulmonares",
  alargamento_mediastino: "Alargamento mediastinal",
  outros: "Outros achados",
};

function bmi(weight, height) {
  if (!weight || !height) return null;
  return (weight / Math.pow(height / 100, 2)).toFixed(1);
}

// Agrupa scores por sistema
function groupScoresBySistem(scores) {
  const cardiovascular = ["RCRI (Lee)", "AUB-HAS2", "EMAPO", "ASA", "VSG-CRI", "Capacidade Funcional", "PREVENT (AHA 2023)", "Gupta MICA"];
  const pulmonar = ["ARISCAT", "Gupta Pneumonia", "Gupta Falência Resp."];
  const renal = ["CKD-EPI (TFGe)"];
  const hepatico = ["Child-Pugh", "MELD", "MELD-Na"];
  const tev = ["Caprini (2005)"];
  const sangramento = ["HAS-BLED", "Risco de Sangramento (Paciente)"];
  const fa = ["CHA₂DS₂-VASc", "DOAC Score"];
  const neurologico = ["Avaliação Neurológica"];
  const hematologico = ["Avaliação Hematológica"];

  const result = {};
  const all = Object.values(scores).filter(Boolean);

  const addGroup = (label, names) => {
    const items = all.filter(s => names.includes(s.name));
    if (items.length > 0) result[label] = items;
  };

  addGroup("Cardiovascular", cardiovascular);
  addGroup("Pulmonar", pulmonar);
  addGroup("Renal", renal);
  addGroup("Hepático", hepatico);
  addGroup("Tromboembolismo Venoso", tev);
  addGroup("Fibrilação Atrial", fa);
  addGroup("Sangramento", sangramento);
  addGroup("Neurológico", neurologico);
  addGroup("Hematológico", hematologico);

  return result;
}

function getRiskLevelForSystem(items) {
  const levels = { "baixo": 1, "muito_baixo": 0, "intermediario": 2, "moderado": 2, "alto": 3, "muito_alto": 4 };
  let max = 0;
  items.forEach(s => { const l = levels[s.riskLevel] || 0; if (l > max) max = l; });
  const names = { 0: "Baixo", 1: "Baixo", 2: "Intermediário", 3: "Alto", 4: "Muito Alto" };
  return names[max] || "Baixo";
}

export function generateFullReport(data, scores, overallRisk, selectedSuggestions = [], suggestionLabels = {}) {
  const c = data.comorbidities || {};
  const labs = data.lab_values || {};
  const alerts = data.physical_exam_alerts || [];
  const now = format(new Date(), "dd/MM/yyyy", { locale: ptBR });
  const imc = bmi(data.patient_weight, data.patient_height);

  let report = [];
  report.push("══════════════════════════════════════════════════════");
  report.push("         PARECER DE AVALIAÇÃO DE RISCO CIRÚRGICO");
  report.push(`         Serviço solicitante: ${data.requesting_service || "—"}`);
  report.push(`         Data: ${now}   Avaliador: ${data.evaluator_name || "—"}`);
  report.push("══════════════════════════════════════════════════════");
  report.push("");

  // I. IDENTIFICAÇÃO
  report.push("──────────────────────────────────────────────────────");
  report.push("I. IDENTIFICAÇÃO DO PACIENTE");
  report.push("──────────────────────────────────────────────────────");
  report.push(`Nome: ${data.patient_name || "—"}`);
  report.push(`Idade: ${data.patient_age || "—"} anos   Sexo: ${data.patient_sex === "masculino" ? "Masculino" : data.patient_sex === "feminino" ? "Feminino" : "—"}`);
  report.push(`Peso: ${data.patient_weight || "—"} kg   Altura: ${data.patient_height || "—"} cm${imc ? `   IMC: ${imc} kg/m²` : ""}`);
  report.push(`Procedimento proposto: ${data.surgery_type || "—"}`);
  report.push(`Urgência: ${data.surgery_urgency === "eletiva" ? "Eletiva" : data.surgery_urgency === "urgencia" ? "Urgência" : data.surgery_urgency === "emergencia" ? "Emergência" : "—"}   Risco intrínseco: ${data.surgery_risk === "baixo" ? "Baixo" : data.surgery_risk === "intermediario" ? "Intermediário" : data.surgery_risk === "alto" ? "Alto" : "—"}`);
  report.push(`Tipo de anestesia prevista: ${data.anesthesia_type || "—"}`);
  report.push("");

  // II. ALERGIAS
  report.push("──────────────────────────────────────────────────────");
  report.push("II. ALERGIAS");
  report.push("──────────────────────────────────────────────────────");
  report.push(data.allergies || "Nega alergias conhecidas");
  report.push("");

  // III. MEDICAMENTOS
  report.push("──────────────────────────────────────────────────────");
  report.push("III. MEDICAMENTOS DE USO CONTÍNUO");
  report.push("──────────────────────────────────────────────────────");
  report.push(data.medications || "Não informado");
  report.push("");

  // IV. COMORBIDADES
  report.push("──────────────────────────────────────────────────────");
  report.push("IV. COMORBIDADES E ANTECEDENTES");
  report.push("──────────────────────────────────────────────────────");
  const comorbList = buildComorbList(c);
  if (comorbList.length > 0) {
    comorbList.forEach(item => report.push(`• ${item}`));
  } else {
    report.push("• Sem comorbidades relevantes registradas");
  }
  if (data.other_comorbidities) report.push(`• ${data.other_comorbidities}`);
  if (data.asa_class) report.push(`• ASA ${data.asa_class}`);
  if (data.functional_capacity_met) report.push(`• Capacidade funcional: ${data.functional_capacity_met} METs`);
  report.push("");

  // V. ANAMNESE
  if (data.anamnesis) {
    report.push("──────────────────────────────────────────────────────");
    report.push("V. ANAMNESE PERIOPERATÓRIA");
    report.push("──────────────────────────────────────────────────────");
    report.push(data.anamnesis);
    report.push("");
  }

  // VI. EXAME FÍSICO
  report.push("──────────────────────────────────────────────────────");
  report.push("VI. EXAME FÍSICO");
  report.push("──────────────────────────────────────────────────────");
  report.push(data.physical_exam || "Não informado");
  if (alerts.length > 0) {
    report.push("");
    report.push("ACHADOS DE ALERTA:");
    const alertLabels = {
      febre: "Febre (Tax > 37,8°C)",
      taquicardia: "Taquicardia em repouso",
      hipotensao: "Hipotensão",
      hipertensao_grave: "Hipertensão grave",
      dessaturacao: "Dessaturação (SpO₂ < 94%)",
      dispneia_repouso: "Dispneia em repouso",
      edema_agudo: "Edema agudo de pulmão",
      ascite_tensa: "Ascite tensa / abdome agudo",
      ictericia: "Icterícia",
      alteracao_consciencia: "Alteração de consciência",
      sinais_infeccao: "Sinais de infecção / sepse",
      sangramento_ativo: "Sangramento ativo",
    };
    alerts.forEach(a => report.push(`  • ${alertLabels[a] || a}`));
  }
  report.push("");

  // VII. EXAMES COMPLEMENTARES
  report.push("──────────────────────────────────────────────────────");
  report.push("VII. EXAMES COMPLEMENTARES");
  report.push("──────────────────────────────────────────────────────");
  const labLines = buildLabLines(labs);
  labLines.forEach(l => report.push(`  ${l}`));
  report.push("");

  const ecgText = data.ecg_finding ? ecgLabels[data.ecg_finding] || data.ecg_finding : "Não informado";
  const ecgDetail = data.ecg_result ? ` — ${data.ecg_result}` : "";
  const ecgFlag = data.ecg_prohibitive ? " [ACHADO RELEVANTE]" : "";
  report.push(`ECG: ${ecgText}${ecgDetail}${ecgFlag}`);

  const xrayText = data.xray_finding ? xrayLabels[data.xray_finding] || data.xray_finding : "Não informado";
  const xrayDetail = data.xray_result ? ` — ${data.xray_result}` : "";
  const xrayFlag = data.xray_prohibitive ? " [ACHADO RELEVANTE]" : "";
  report.push(`Rx de Tórax: ${xrayText}${xrayDetail}${xrayFlag}`);

  if (data.other_exams) {
    report.push(`Outros: ${data.other_exams}`);
  }
  report.push("");

  // VIII. AVALIAÇÃO DE RISCO POR SISTEMAS
  report.push("──────────────────────────────────────────────────────");
  report.push("VIII. AVALIAÇÃO DE RISCO PERIOPERATÓRIO POR SISTEMAS");
  report.push("──────────────────────────────────────────────────────");

  const grouped = groupScoresBySistem(scores);
  Object.entries(grouped).forEach(([sistema, items]) => {
    const riskSys = getRiskLevelForSystem(items);
    report.push(`${sistema}: ${riskSys}`);
    items.forEach(s => {
      report.push(`  • ${s.name}: ${s.score}${s.unit ? " " + s.unit : ""} — ${s.interpretation}`);
    });
    report.push("");
  });

  // IX. CONCLUSÃO
  report.push("──────────────────────────────────────────────────────");
  report.push("IX. CONCLUSÃO");
  report.push("──────────────────────────────────────────────────────");
  report.push(buildConclusion(overallRisk, alerts, data, scores));
  report.push("");

  // X. SUGESTÕES CLÍNICAS (apenas as selecionadas pelo avaliador)
  if (selectedSuggestions && selectedSuggestions.length > 0) {
    report.push("──────────────────────────────────────────────────────");
    report.push("X. SUGESTÕES CLÍNICAS SELECIONADAS PELO AVALIADOR");
    report.push("(Baseadas em escores e diretrizes — a critério clínico do médico assistente)");
    report.push("──────────────────────────────────────────────────────");
    selectedSuggestions.forEach((id, i) => {
      const label = suggestionLabels[id] || id;
      report.push(`${i + 1}. ${label}`);
    });
    report.push("");
  }

  report.push("──────────────────────────────────────────────────────");
  report.push(`Avaliador: ${data.evaluator_name || "________________________________"}`);
  report.push("Clínica Médica / Avaliação de Risco Cirúrgico");
  report.push("══════════════════════════════════════════════════════");

  return report.join("\n");
}

function buildComorbList(c) {
  const map = {
    has: "Hipertensão Arterial Sistêmica",
    dac: "Doença Arterial Coronariana",
    icc: "Insuficiência Cardíaca",
    fa: "Fibrilação Atrial",
    valvulopatia: "Valvulopatia",
    avc_ait: "AVC / AIT prévio",
    dap: "Doença Arterial Periférica",
    stent: "Stent coronariano prévio",
    dm: "Diabetes Mellitus",
    dm_insulina: "DM insulino-dependente",
    hipotireoidismo: "Hipotireoidismo",
    hipertireoidismo: "Hipertireoidismo",
    obesidade: "Obesidade (IMC ≥ 30)",
    obesidade_grave: "Obesidade grave (IMC ≥ 40)",
    dpoc: "DPOC",
    asma: "Asma",
    apneia_sono: "Apneia Obstrutiva do Sono",
    hipertensao_pulmonar: "Hipertensão Pulmonar",
    drc: "Doença Renal Crônica",
    dialise: "Em diálise",
    hepatopatia: "Hepatopatia Crônica",
    cirrose: "Cirrose Hepática",
    tabagismo: "Tabagismo ativo",
    etilismo: "Etilismo",
    neoplasia: "Neoplasia ativa",
    demencia: "Demência / Déficit cognitivo",
    tev_previo: "TEV prévio (TVP/TEP)",
    coagulopatia: "Coagulopatia",
    uso_corticoide: "Uso crônico de corticosteroide",
    uso_anticoagulante: "Uso de anticoagulante",
    uso_antiagregante: "Uso de antiagregante (AAS/clopidogrel)",
  };
  return Object.entries(c).filter(([, v]) => v).map(([k]) => map[k] || k);
}

function buildLabLines(labs) {
  const lines = [];
  if (labs.hemoglobin) lines.push(`Hb: ${labs.hemoglobin} g/dL`);
  if (labs.platelets) lines.push(`Plaquetas: ${labs.platelets} x1000/µL`);
  if (labs.inr) lines.push(`RNI: ${labs.inr}`);
  if (labs.tp_seconds) lines.push(`TP: ${labs.tp_seconds}s`);
  if (labs.ttpa_ratio) lines.push(`TTPa: ${labs.ttpa_ratio}`);
  if (labs.urea) lines.push(`Ureia: ${labs.urea} mg/dL`);
  if (labs.creatinine) lines.push(`Creatinina: ${labs.creatinine} mg/dL`);
  if (labs.pcr) lines.push(`PCR: ${labs.pcr} mg/L`);
  if (labs.vhs) lines.push(`VHS: ${labs.vhs} mm/h`);
  if (labs.sodium) lines.push(`Na: ${labs.sodium} mEq/L`);
  if (labs.potassium) lines.push(`K: ${labs.potassium} mEq/L`);
  if (labs.glucose) lines.push(`Glicemia: ${labs.glucose} mg/dL`);
  if (labs.hba1c) lines.push(`HbA1c: ${labs.hba1c}%`);
  if (labs.albumin) lines.push(`Albumina: ${labs.albumin} g/dL`);
  if (labs.bilirubin) lines.push(`BT: ${labs.bilirubin} mg/dL`);
  if (labs.tgo) lines.push(`TGO: ${labs.tgo} U/L`);
  if (labs.tgp) lines.push(`TGP: ${labs.tgp} U/L`);
  if (labs.bnp) lines.push(`BNP: ${labs.bnp} pg/mL`);
  if (labs.ntprobnp) lines.push(`NT-proBNP: ${labs.ntprobnp} pg/mL`);
  if (labs.troponin) lines.push(`Troponina: ${labs.troponin} ng/mL`);
  if (labs.spo2) lines.push(`SpO₂: ${labs.spo2}%`);
  if (lines.length === 0) lines.push("Não informados");
  return lines;
}

function buildConclusion(overallRisk, alerts, data, scores) {
  const name = data.patient_name || "Paciente";
  const riskText = getRiskLabel(overallRisk).toUpperCase();
  const procedure = data.surgery_type || "procedimento proposto";
  const urgency = data.surgery_urgency === "eletiva" ? "eletiva" : data.surgery_urgency === "urgencia" ? "de urgência" : "de emergência";

  // Risco por sistemas
  const grouped = groupScoresBySistem(scores);
  const systemLines = Object.entries(grouped).map(([sistema, items]) => {
    const r = getRiskLevelForSystem(items);
    return `${sistema}: ${r}`;
  });

  let conclusion = `${name} apresenta RISCO GLOBAL PERIOPERATÓRIO ${riskText}, no momento desta avaliação, para a finalidade do procedimento ${urgency} de ${procedure} proposto neste momento.\n`;

  if (systemLines.length > 0) {
    conclusion += `\nRisco por sistemas:\n`;
    systemLines.forEach(l => conclusion += `  • ${l}\n`);
  }

  if (alerts.length > 0) {
    conclusion += `\nObs.: Foram identificados achados clínicos de alerta no momento da avaliação, que podem elevar o risco além do estimado pelos escores.\n`;
  }

  if (data.ecg_prohibitive || data.xray_prohibitive) {
    conclusion += `\nObs.: Identificados achados relevantes em ECG e/ou Rx de Tórax, que devem ser considerados pela equipe assistente.\n`;
  }

  return conclusion;
}
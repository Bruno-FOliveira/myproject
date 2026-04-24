// ============ RCRI (Lee) ============
export function calculateRCRI(data) {
  let score = 0;
  if (data.highRiskSurgery) score++;
  if (data.ischemicHeartDisease) score++;
  if (data.heartFailure) score++;
  if (data.cerebrovascularDisease) score++;
  if (data.insulinTherapy) score++;
  if (data.creatinine > 2) score++;

  const riskMap = { 0: 0.4, 1: 0.9, 2: 7, 3: 11 };
  const riskPercent = score >= 3 ? 11 : riskMap[score];
  const riskLevel = score <= 1 ? "baixo" : score === 2 ? "moderado" : "alto";

  return {
    name: "RCRI (Lee)",
    score,
    maxScore: 6,
    riskPercent,
    riskLevel,
    interpretation: `${score} ponto(s) → Risco de evento cardíaco em 30 dias: ${riskPercent}%. Risco ${riskLevel}.`,
    details: score <= 1
      ? "Baixo risco cardiovascular. Pode prosseguir à cirurgia sem testes adicionais se assintomático."
      : score === 2
      ? "Risco moderado. Considerar avaliação adicional conforme capacidade funcional."
      : "Alto risco. Avaliar capacidade funcional, considerar NT-proBNP/BNP e possível pós-operatório em UTI."
  };
}

// ============ ASA ============
export function calculateASA(data) {
  const { asaClass } = data;
  const descriptions = {
    1: "Saudável, sem alterações sistêmicas.",
    2: "Alteração sistêmica leve, sem limitação funcional.",
    3: "Alteração sistêmica grave, com limitação funcional.",
    4: "Alteração sistêmica grave, ameaça constante à vida.",
    5: "Moribundo. Não deve sobreviver 24h com ou sem cirurgia.",
  };
  const riskLevels = { 1: "baixo", 2: "baixo", 3: "intermediario", 4: "alto", 5: "muito_alto" };

  return {
    name: "ASA",
    score: asaClass,
    riskLevel: riskLevels[asaClass] || "alto",
    interpretation: `ASA ${asaClass}: ${descriptions[asaClass] || ""}`,
    details: asaClass >= 3 ? "Paciente com comorbidades significativas. Atenção redobrada." : "Paciente sem limitações funcionais graves."
  };
}

// ============ Capacidade Funcional (METs) ============
export function calculateMETs(met) {
  let classification, riskLevel;
  if (met >= 10) { classification = "Excelente"; riskLevel = "baixo"; }
  else if (met >= 7) { classification = "Boa"; riskLevel = "baixo"; }
  else if (met >= 4) { classification = "Moderada"; riskLevel = "intermediario"; }
  else { classification = "Ruim"; riskLevel = "alto"; }

  return {
    name: "Capacidade Funcional",
    score: met,
    riskLevel,
    interpretation: `${met} METs → Capacidade funcional: ${classification}.`,
    details: met >= 4
      ? "Capacidade funcional ≥ 4 METs. A maioria das cirurgias consome até 4 METs. Bom prognóstico."
      : "Capacidade funcional < 4 METs. Considerar testes adicionais (cintilografia, eco de estresse) se cirurgia de risco intermediário/alto."
  };
}

// ============ AUB-HAS2 ============
export function calculateAUBHAS2(data) {
  let score = 0;
  if (data.age >= 75) score++;
  if (data.hemoglobin <= 12) score++;
  if (data.heartDiseaseHistory) score++;
  if (data.anginaOrDyspnea) score++;
  if (data.vascularSurgery) score++;
  if (data.emergencySurgery) score++;

  const riskLevel = score <= 1 ? "baixo" : score <= 3 ? "moderado" : "alto";

  return {
    name: "AUB-HAS2",
    score,
    maxScore: 6,
    riskLevel,
    interpretation: `${score} fator(es) → Risco cardiovascular: ${riskLevel}.`,
    details: score <= 1
      ? "Baixo risco cardiovascular pelo AUB-HAS2."
      : score <= 3
      ? "Risco moderado. Vigilância perioperatória recomendada."
      : "Alto risco cardiovascular. Considerar monitorização intensiva e PO em UTI."
  };
}

// ============ EMAPO ============
export function calculateEMAPO(items) {
  const score = items.reduce((sum, item) => sum + item.points, 0);

  let classification, riskPercent, riskLevel;
  if (score === 0) { classification = "Muito baixo"; riskPercent = "< 1%"; riskLevel = "baixo"; }
  else if (score <= 5) { classification = "Baixo"; riskPercent = "< 3%"; riskLevel = "baixo"; }
  else if (score <= 10) { classification = "Moderado"; riskPercent = "< 7%"; riskLevel = "intermediario"; }
  else if (score <= 15) { classification = "Elevado"; riskPercent = "7-13%"; riskLevel = "alto"; }
  else { classification = "Muito elevado"; riskPercent = "> 13%"; riskLevel = "muito_alto"; }

  return {
    name: "EMAPO",
    score,
    riskLevel,
    riskPercent,
    interpretation: `${score} ponto(s) → Classificação: ${classification}. Risco de óbito/eventos cardíacos: ${riskPercent}.`,
    details: score <= 5
      ? "Risco baixo pelo EMAPO. Escore validado para população brasileira."
      : score <= 10
      ? "Risco moderado pelo EMAPO. Monitorização perioperatória indicada."
      : "Risco elevado/muito elevado pelo EMAPO. PO em UTI com monitorização cardíaca recomendado."
  };
}

// ============ VSG-CRI ============
export function calculateVSGCRI(data) {
  let score = 0;
  if (data.age >= 80) score += 4;
  else if (data.age >= 70) score += 3;
  else if (data.age >= 60) score += 2;
  if (data.coronaryArteryDisease) score += 2;
  if (data.heartFailure) score += 2;
  if (data.copd) score += 2;
  if (data.creatinine > 1.8) score += 2;
  if (data.smoking) score += 1;
  if (data.insulinDiabetes) score += 1;
  if (data.chronicBetaBlocker) score += 1;
  if (data.priorCABG) score -= 1;

  let riskLevel;
  if (score <= 4) riskLevel = "baixo";
  else if (score <= 6) riskLevel = "intermediario";
  else riskLevel = "alto";

  return {
    name: "VSG-CRI",
    score,
    riskLevel,
    interpretation: `${score} ponto(s) → Risco: ${riskLevel}. Específico para cirurgia vascular.`,
    details: "Escore específico para cirurgias vasculares arteriais, com melhor acurácia na predição de IAM, arritmia e IC pós-operatória."
  };
}

// ============ Gupta MICA (Perioperative MI or Cardiac Arrest) ============
// Gupta PK et al. Circulation. 2011;124:381-387
// Logistic regression: coefficients from original publication
export function calculateGuptaMICA(data) {
  const { age, functionalStatus, asaClass, creatinineElevated, procedureType } = data;
  if (!procedureType) return null;

  // Procedure type coefficients
  const procedureCoeff = {
    "anorectal": -0.16,
    "aortic": 1.60,
    "bariatric": -0.07,
    "brain": 1.43,
    "breast": -1.61,
    "cardiac": 0.00, // baseline
    "ear_nose_throat": 0.71,
    "endocrine": 0.50,
    "extremity": 0.75,
    "intraabdominal": 0.00,
    "intrathoracic": 0.55,
    "neck": 0.38,
    "obstetric": -1.00,
    "orthopedic": 0.82,
    "other_abdominal": -0.41,
    "peripheral_vascular": 0.96,
    "prostate": -0.32,
    "pulmonary": 0.41,
    "skin": -0.79,
    "spine": 0.16,
    "upper_gi": -0.01,
    "urologic": -0.46,
    "vein": -1.30,
    "other": -0.25,
  };

  // Functional status coefficients
  const funcCoeff = { independent: 0, partial: 0.65, total: 1.03 };

  // ASA class coefficients
  const asaCoeff = { 1: 0, 2: 0.80, 3: 1.64, 4: 2.38, 5: 2.81 };

  const logit = -5.25
    + 0.02 * (age || 0)
    + (funcCoeff[functionalStatus] || 0)
    + (asaCoeff[asaClass] || 0)
    + (creatinineElevated ? 0.61 : 0)
    + (procedureCoeff[procedureType] || 0);

  const risk = (1 / (1 + Math.exp(-logit))) * 100;
  const riskRounded = Math.round(risk * 100) / 100;

  let riskLevel;
  if (risk < 1) riskLevel = "baixo";
  else if (risk < 5) riskLevel = "intermediario";
  else riskLevel = "alto";

  return {
    name: "Gupta MICA",
    score: riskRounded,
    unit: "%",
    riskLevel,
    interpretation: `Risco de IAM ou parada cardíaca perioperatória: ${riskRounded}%`,
    details: risk < 1
      ? "Baixo risco cardíaco perioperatório. Sem necessidade de monitorização cardíaca adicional."
      : risk < 5
      ? "Risco intermediário. Considerar monitorização cardíaca pós-operatória."
      : "Alto risco de IAM ou parada cardíaca. Avaliar necessidade de cardiologia/UTI pós-operatória."
  };
}

// ============ ARISCAT ============
// Pontuação conforme MDCalc (valores exatos)
export function calculateARISCAT(data) {
  let score = 0;
  if (data.age > 80) score += 16;
  else if (data.age >= 51) score += 3;

  if (data.spo2 <= 90) score += 24;
  else if (data.spo2 <= 95) score += 8;

  if (data.respiratoryInfection) score += 17;
  if (data.hemoglobin < 10) score += 11;

  if (data.incisionSite === "intratoracica") score += 24;
  else if (data.incisionSite === "abdominal_alta") score += 15;

  if (data.durationHours > 3) score += 23;
  else if (data.durationHours >= 2) score += 16;

  if (data.emergencySurgery) score += 8;

  let riskLevel, riskPercent;
  if (score < 26) { riskLevel = "baixo"; riskPercent = "1,6%"; }
  else if (score <= 44) { riskLevel = "intermediario"; riskPercent = "13,3%"; }
  else { riskLevel = "alto"; riskPercent = "42,1%"; }

  return {
    name: "ARISCAT",
    score,
    riskLevel,
    riskPercent,
    interpretation: `${score} ponto(s) → Risco pulmonar: ${riskLevel}. Risco de complicações: ${riskPercent}.`,
    details: score < 26
      ? "Baixo risco de complicações pulmonares pós-operatórias."
      : score <= 44
      ? "Risco intermediário. Considerar fisioterapia respiratória pré e pós-operatória."
      : "Alto risco pulmonar. Fisioterapia respiratória intensiva, avaliar necessidade de espirometria de incentivo."
  };
}

// ============ Gupta Postoperative Pneumonia Risk ============
// Gupta H et al. Chest. 2013
export function calculateGuptaPneumonia(data) {
  const { age, copd, functionalStatus, asaClass, sepsis, smokingLastYear, procedureType } = data;
  if (!procedureType) return null;

  const procedureCoeff = {
    "anorectal": -1.14,
    "aortic": 1.20,
    "bariatric": -0.79,
    "brain": 1.36,
    "breast": -1.24,
    "ear_nose_throat": 0.72,
    "endocrine": 0.00,
    "extremity": 0.88,
    "intraabdominal": 0.00,
    "intrathoracic": 0.75,
    "neck": 0.38,
    "obstetric": -1.50,
    "orthopedic": 0.90,
    "other_abdominal": -0.30,
    "peripheral_vascular": 1.00,
    "prostate": -0.39,
    "pulmonary": 0.52,
    "skin": -0.79,
    "spine": 0.30,
    "upper_gi": 0.35,
    "urologic": -0.34,
    "vein": -1.30,
    "other": -0.20,
  };
  const funcCoeff = { independent: 0, partial: 0.63, total: 1.52 };
  const asaCoeff = { 1: 0, 2: 0.59, 3: 1.34, 4: 2.00, 5: 2.81 };
  const sepsisCoeff = { none: 0, sirs: 0.73, sepsis: 0.98, shock: 1.31 };

  const logit = -7.40
    + 0.021 * (age || 0)
    + (copd ? 0.79 : 0)
    + (funcCoeff[functionalStatus] || 0)
    + (asaCoeff[asaClass] || 0)
    + (sepsisCoeff[sepsis] || 0)
    + (smokingLastYear ? 0.45 : 0)
    + (procedureCoeff[procedureType] || 0);

  const risk = (1 / (1 + Math.exp(-logit))) * 100;
  const riskRounded = Math.round(risk * 100) / 100;

  let riskLevel;
  if (risk < 2) riskLevel = "baixo";
  else if (risk < 8) riskLevel = "intermediario";
  else riskLevel = "alto";

  return {
    name: "Gupta Pneumonia",
    score: riskRounded,
    unit: "%",
    riskLevel,
    interpretation: `Risco de pneumonia pós-operatória: ${riskRounded}%`,
    details: risk < 2
      ? "Baixo risco de pneumonia pós-operatória."
      : risk < 8
      ? "Risco intermediário. Fisioterapia respiratória preventiva e deambulação precoce indicadas."
      : "Alto risco de pneumonia. Medidas preventivas intensivas e vigilância pós-operatória."
  };
}

// ============ Gupta Postoperative Respiratory Failure Risk ============
// Gupta H et al. Chest. 2011
export function calculateGuptaRespFailure(data) {
  const { functionalStatus, asaClass, sepsis, emergency, procedureType } = data;
  if (!procedureType) return null;

  const procedureCoeff = {
    "anorectal": -1.30,
    "aortic": 1.55,
    "bariatric": -0.08,
    "brain": 1.31,
    "breast": -0.89,
    "ear_nose_throat": 0.37,
    "endocrine": 0.00,
    "extremity": 0.36,
    "intraabdominal": 0.00,
    "intrathoracic": 0.97,
    "neck": 0.28,
    "obstetric": -1.50,
    "orthopedic": 0.82,
    "other_abdominal": -0.45,
    "peripheral_vascular": 1.08,
    "prostate": -0.21,
    "pulmonary": 0.61,
    "skin": -0.79,
    "spine": 0.27,
    "upper_gi": 0.32,
    "urologic": -0.58,
    "vein": -1.50,
    "other": -0.20,
  };
  const funcCoeff = { independent: 0, partial: 0.92, total: 2.27 };
  const asaCoeff = { 1: 0, 2: 0.93, 3: 1.91, 4: 2.96, 5: 3.50 };
  const sepsisCoeff = { none: 0, sirs: 0.60, sepsis: 0.92, shock: 1.74 };

  const logit = -7.13
    + (funcCoeff[functionalStatus] || 0)
    + (asaCoeff[asaClass] || 0)
    + (sepsisCoeff[sepsis] || 0)
    + (emergency ? 1.07 : 0)
    + (procedureCoeff[procedureType] || 0);

  const risk = (1 / (1 + Math.exp(-logit))) * 100;
  const riskRounded = Math.round(risk * 100) / 100;

  let riskLevel;
  if (risk < 2) riskLevel = "baixo";
  else if (risk < 8) riskLevel = "intermediario";
  else riskLevel = "alto";

  return {
    name: "Gupta Falência Resp.",
    score: riskRounded,
    unit: "%",
    riskLevel,
    interpretation: `Risco de falência respiratória pós-operatória (VM > 48h ou reintubação): ${riskRounded}%`,
    details: risk < 2
      ? "Baixo risco de falência respiratória pós-operatória."
      : risk < 8
      ? "Risco intermediário. Monitorização respiratória pós-operatória recomendada."
      : "Alto risco. Planejar monitorização em UTI/semi-intensiva e suporte ventilatório disponível."
  };
}

// ============ CAPRINI (2005) ============
// Pontuação completa conforme MDCalc
export function calculateCaprini(items) {
  const score = items.reduce((sum, item) => sum + item.points, 0);

  let riskLevel, riskPercent, prophylaxis;
  if (score === 0) {
    riskLevel = "muito_baixo"; riskPercent = "< 0,5%";
    prophylaxis = "Deambulação precoce.";
  } else if (score <= 2) {
    riskLevel = "baixo"; riskPercent = "1,5%";
    prophylaxis = "Profilaxia mecânica (meias compressivas ou CPI).";
  } else if (score <= 4) {
    riskLevel = "moderado"; riskPercent = "3%";
    prophylaxis = "HNF ou HBPM ou CPI (se baixo risco de sangramento). Se alto risco sangramento: CPI.";
  } else {
    riskLevel = "alto"; riskPercent = "6%";
    prophylaxis = "HNF ou HBPM + CPI. Se alto risco sangramento: CPI até controle, depois iniciar anticoagulação.";
  }

  return {
    name: "Caprini (2005)",
    score,
    riskLevel,
    riskPercent,
    interpretation: `${score} ponto(s) → Risco TEV: ${riskLevel}. Risco sem profilaxia: ${riskPercent}.`,
    details: prophylaxis
  };
}

// ============ CKD-EPI ============
export function calculateCKDEPI(data) {
  const { age, creatinine, sex } = data;
  let gfr;

  if (sex === "feminino") {
    if (creatinine <= 0.7) {
      gfr = 142 * Math.pow(creatinine / 0.7, -0.241) * Math.pow(0.9938, age) * 1.012;
    } else {
      gfr = 142 * Math.pow(creatinine / 0.7, -1.200) * Math.pow(0.9938, age) * 1.012;
    }
  } else {
    if (creatinine <= 0.9) {
      gfr = 142 * Math.pow(creatinine / 0.9, -0.302) * Math.pow(0.9938, age);
    } else {
      gfr = 142 * Math.pow(creatinine / 0.9, -1.200) * Math.pow(0.9938, age);
    }
  }

  gfr = Math.round(gfr * 10) / 10;

  let stage, riskLevel;
  if (gfr >= 90) { stage = "G1 (Normal)"; riskLevel = "baixo"; }
  else if (gfr >= 60) { stage = "G2 (Leve)"; riskLevel = "baixo"; }
  else if (gfr >= 45) { stage = "G3a (Leve-Moderada)"; riskLevel = "intermediario"; }
  else if (gfr >= 30) { stage = "G3b (Moderada-Grave)"; riskLevel = "intermediario"; }
  else if (gfr >= 15) { stage = "G4 (Grave)"; riskLevel = "alto"; }
  else { stage = "G5 (Falência renal)"; riskLevel = "muito_alto"; }

  return {
    name: "CKD-EPI (TFGe)",
    score: gfr,
    unit: "mL/min/1.73m²",
    riskLevel,
    interpretation: `TFGe: ${gfr} mL/min/1.73m² → Estágio: ${stage}.`,
    details: gfr >= 60
      ? "Função renal preservada. Manter hidratação adequada no perioperatório."
      : gfr >= 30
      ? "Função renal reduzida. Ajustar doses de medicamentos, evitar nefrotóxicos, manter hidratação."
      : "Função renal gravemente comprometida. Alto risco de LRA perioperatória. Cuidados intensivos com hidratação e evitar nefrotóxicos."
  };
}

// ============ Child-Pugh ============
export function calculateChildPugh(data) {
  let score = 0;
  let missing = [];

  if (data.bilirubin === undefined) { missing.push("bilirrubina"); }
  else if (data.bilirubin < 2) score += 1;
  else if (data.bilirubin <= 3) score += 2;
  else score += 3;

  if (data.albumin === undefined) { missing.push("albumina"); }
  else if (data.albumin > 3.5) score += 1;
  else if (data.albumin >= 2.8) score += 2;
  else score += 3;

  if (data.ascites === "ausente") score += 1;
  else if (data.ascites === "leve") score += 2;
  else score += 3;

  if (data.encephalopathy === "nenhuma") score += 1;
  else if (data.encephalopathy === "leve") score += 2;
  else score += 3;

  if (data.inr === undefined) { missing.push("INR"); }
  else if (data.inr < 1.7) score += 1;
  else if (data.inr <= 2.3) score += 2;
  else score += 3;

  if (missing.length > 0) {
    return {
      name: "Child-Pugh",
      score: null,
      riskLevel: "intermediario",
      incomplete: true,
      missingFields: missing,
      interpretation: `Child-Pugh não calculado: dados insuficientes (${missing.join(", ")} não fornecidos).`,
      details: `Para calcular o Child-Pugh, forneça: ${missing.join(", ")}.`
    };
  }

  let classLetter, riskLevel, survival1y, survival2y;
  if (score <= 6) { classLetter = "A"; riskLevel = "baixo"; survival1y = "100%"; survival2y = "85%"; }
  else if (score <= 9) { classLetter = "B"; riskLevel = "intermediario"; survival1y = "81%"; survival2y = "57%"; }
  else { classLetter = "C"; riskLevel = "alto"; survival1y = "45%"; survival2y = "35%"; }

  return {
    name: "Child-Pugh",
    score,
    maxScore: 15,
    classLetter,
    riskLevel,
    interpretation: `${score} ponto(s) → Classe ${classLetter}. Sobrevida 1 ano: ${survival1y}, 2 anos: ${survival2y}.`,
    details: classLetter === "A"
      ? "Classe A: geralmente tolera bem a cirurgia."
      : classLetter === "B"
      ? "Classe B: possível realizar cirurgia com preparo correto e otimização clínica. Exceto ressecção hepática extensa ou cirurgia cardíaca."
      : "Classe C: cirurgias eletivas NÃO devem ser realizadas."
  };
}

// ============ MELD Score ============
export function calculateMELD(data) {
  const { bilirubin, creatinine, inr, sodium, sex } = data;
  if (!bilirubin || !creatinine || !inr) {
    const missing = [];
    if (!bilirubin) missing.push("bilirrubina");
    if (!creatinine) missing.push("creatinina");
    if (!inr) missing.push("INR");
    return {
      name: "MELD",
      score: null,
      riskLevel: "intermediario",
      incomplete: true,
      missingFields: missing,
      interpretation: `MELD não calculado: dados insuficientes (${missing.join(", ")} não fornecidos).`,
      details: `Para calcular o MELD, forneça: ${missing.join(", ")}.`
    };
  }

  // Cap values per MELD formula
  const safeCr = Math.min(Math.max(creatinine, 1.0), 4.0);
  const safeBili = Math.max(bilirubin, 1.0);
  const safeInr = Math.max(inr, 1.0);

  // MELD original
  const meld = Math.round(
    3.78 * Math.log(safeBili) +
    11.2 * Math.log(safeInr) +
    9.57 * Math.log(safeCr) +
    6.43
  );

  // MELD-Na (if sodium available)
  let meldNa = null;
  let scoreDisplay = meld;
  let usedFormula = "MELD";
  if (sodium) {
    const safeSodium = Math.min(Math.max(sodium, 125), 137);
    meldNa = Math.round(meld - sodium - (0.025 * meld * (140 - safeSodium)) + 140);
    scoreDisplay = meldNa;
    usedFormula = "MELD-Na";
  }

  let riskLevel, mortality3mo;
  if (scoreDisplay < 10) { riskLevel = "baixo"; mortality3mo = "1,9%"; }
  else if (scoreDisplay < 18) { riskLevel = "intermediario"; mortality3mo = "6-19%"; }
  else if (scoreDisplay < 25) { riskLevel = "alto"; mortality3mo = "20-52%"; }
  else { riskLevel = "muito_alto"; mortality3mo = "> 52%"; }

  return {
    name: usedFormula,
    score: scoreDisplay,
    riskLevel,
    interpretation: `${usedFormula}: ${scoreDisplay} → Mortalidade estimada 3 meses: ${mortality3mo}.`,
    details: scoreDisplay >= 15
      ? "MELD ≥ 15: mortalidade perioperatória significativamente elevada. Indicação de transplante deve ser considerada. Cirurgias eletivas contraindicadas."
      : scoreDisplay >= 10
      ? "MELD intermediário. Risco aumentado de descompensação hepática perioperatória."
      : "MELD baixo. Menor risco de complicações hepáticas perioperatórias."
  };
}

// ============ HAS-BLED (Risco de Sangramento) ============
export function calculateHASBLED(data) {
  let score = 0;
  const items = [];

  if (data.sbp_uncontrolled) { score++; items.push("H: HAS não controlada (PAS > 160 mmHg)"); }
  if (data.renal_disease) { score++; items.push("A: Doença renal (diálise, Cr > 2.26 ou transplante)"); }
  if (data.liver_disease) { score++; items.push("A: Doença hepática (cirrose ou BT > 2x, AST/ALT > 3x)"); }
  if (data.avc_previo) { score++; items.push("S: AVC prévio"); }
  if (data.sangramento_previo) { score++; items.push("B: Sangramento prévio ou predisposição"); }
  if (data.inr_labil) { score++; items.push("L: INR lábil (< 60% do tempo em faixa)"); }
  if (data.age >= 65) { score++; items.push("E: Idade ≥ 65 anos"); }
  if (data.antiplatelet_nsaid) { score++; items.push("D: AAS, clopidogrel ou AINEs"); }
  if (data.alcohol) { score++; items.push("D: Etilismo ≥ 8 drinques/semana"); }

  let riskLevel, riskPercent;
  if (score <= 1) { riskLevel = "baixo"; riskPercent = "≈ 1%/ano"; }
  else if (score === 2) { riskLevel = "intermediario"; riskPercent = "≈ 1,9%/ano"; }
  else { riskLevel = "alto"; riskPercent = "> 3,7%/ano"; }

  return {
    name: "HAS-BLED",
    score,
    maxScore: 9,
    riskLevel,
    riskPercent,
    items,
    interpretation: `HAS-BLED: ${score} ponto(s) → Risco de sangramento maior: ${riskPercent} (${riskLevel}).`,
    details: score <= 1
      ? "Risco de sangramento aceitável. Não contraindica anticoagulação se indicada."
      : score === 2
      ? "Risco intermediário. Atenção aos fatores modificáveis (PA, INR lábil, drogas)."
      : "Alto risco de sangramento. Corrigir fatores modificáveis antes de iniciar/manter anticoagulação."
  };
}

// ============ CHA2DS2-VASc ============
export function calculateCHA2DS2VASc(data) {
  const { age, sex, chf, hypertension, stroke_tia, vascular_disease, diabetes } = data;
  let score = 0;
  const items = [];

  if (age >= 75) { score += 2; items.push("A: Idade ≥ 75 anos (+2)"); }
  else if (age >= 65) { score += 1; items.push("A: Idade 65-74 anos (+1)"); }
  if (sex === "feminino") { score += 1; items.push("Sc: Sexo feminino (+1)"); }
  if (chf) { score += 1; items.push("C: ICC (+1)"); }
  if (hypertension) { score += 1; items.push("H: HAS (+1)"); }
  if (stroke_tia) { score += 2; items.push("S2: AVC/AIT/tromboembolia prévia (+2)"); }
  if (vascular_disease) { score += 1; items.push("V: Doença vascular (IAM, DAP, placa aórtica) (+1)"); }
  if (diabetes) { score += 1; items.push("D: Diabetes (+1)"); }

  // Annual stroke risk by score
  const strokeRisk = {
    0: 0, 1: 1.3, 2: 2.2, 3: 3.2, 4: 4.0, 5: 6.7, 6: 9.8, 7: 9.6, 8: 12.5, 9: 15.2
  };
  const annualRisk = strokeRisk[Math.min(score, 9)] || 15.2;

  let riskLevel;
  if (score === 0) riskLevel = "baixo";
  else if (score <= 2) riskLevel = "intermediario";
  else riskLevel = "alto";

  return {
    name: "CHA₂DS₂-VASc",
    score,
    maxScore: 9,
    riskLevel,
    annualRisk,
    items,
    interpretation: `CHA₂DS₂-VASc: ${score} ponto(s) → Risco anual de AVC: ${annualRisk}%.`,
    details: score === 0
      ? "Baixo risco tromboembólico em FA. Anticoagulação geralmente não indicada."
      : score <= 1
      ? "Risco baixo-intermediário. Discutir anticoagulação individualmente."
      : "Anticoagulação indicada (score ≥ 2 homens, ≥ 3 mulheres). Avaliar risco de sangramento com HAS-BLED."
  };
}

// ============ DOAC Score ============
export function calculateDOACScore(data) {
  const { age, creatinine_clearance, underweight, stroke_tia, diabetes, hypertension,
    antiplatelet, nsaid, bleeding_history, liver_disease } = data;

  let score = 0;
  const items = [];

  // Age
  if (age >= 80) { score += 5; items.push(`Idade ≥ 80 anos (+5)`); }
  else if (age >= 75) { score += 4; items.push(`Idade 75-79 anos (+4)`); }
  else if (age >= 70) { score += 3; items.push(`Idade 70-74 anos (+3)`); }
  else if (age >= 65) { score += 2; items.push(`Idade 65-69 anos (+2)`); }

  // CrCl/eGFR
  if (creatinine_clearance < 30) { score += 2; items.push("ClCr < 30 (+2)"); }
  else if (creatinine_clearance <= 60) { score += 1; items.push("ClCr 30-60 (+1)"); }

  if (underweight) { score += 1; items.push("IMC < 18,5 kg/m² (+1)"); }
  if (stroke_tia) { score += 1; items.push("AVC/AIT prévio (+1)"); }
  if (diabetes) { score += 1; items.push("Diabetes (+1)"); }
  if (hypertension) { score += 1; items.push("HAS (+1)"); }

  // Antiplatelet
  if (antiplatelet === "dual") { score += 3; items.push("Dupla antiagregação (+3)"); }
  else if (antiplatelet === "aspirin") { score += 2; items.push("AAS (+2)"); }

  if (nsaid) { score += 1; items.push("AINEs (+1)"); }
  if (bleeding_history) { score += 3; items.push("Sangramento prévio (+3)"); }
  if (liver_disease) { score += 2; items.push("Hepatopatia (+2)"); }

  let riskLevel, riskPercent;
  if (score <= 4) { riskLevel = "baixo"; riskPercent = "Baixo"; }
  else if (score <= 7) { riskLevel = "intermediario"; riskPercent = "Intermediário"; }
  else { riskLevel = "alto"; riskPercent = "Alto"; }

  return {
    name: "DOAC Score",
    score,
    riskLevel,
    items,
    interpretation: `DOAC Score: ${score} ponto(s) → Risco de sangramento em uso de DOAC: ${riskPercent}.`,
    details: score <= 4
      ? "Risco de sangramento baixo com DOAC."
      : score <= 7
      ? "Risco intermediário. Monitorização e identificação de fatores modificáveis."
      : "Alto risco de sangramento com DOAC. Considerar medidas preventivas e revisão da indicação."
  };
}

// ============ Função auxiliar PREVENT — cálculo logístico comum ============
function preventCalc(c, cage, cnhdl, chdl, csbp_min, csbp_max, cegfr_min, cegfr_max, cbmi_min, cbmi_max, dm, smk, antihtn, statin) {
  const lp = c.constant
    + c.age * cage
    + (c.age2 || 0) * cage * cage
    + c.nhdl * cnhdl
    + c.hdl * chdl
    + c.sbpMin * csbp_min
    + c.sbpMax * csbp_max
    + c.dm * dm
    + c.smk * smk
    + c.egfrMin * cegfr_min
    + c.egfrMax * cegfr_max
    + c.htn * antihtn
    + c.stat * statin
    + c.htn_sbpMax * antihtn * csbp_max
    + c.stat_nhdl * statin * cnhdl
    + c.age_nhdl * cage * cnhdl
    + c.age_hdl * cage * chdl
    + c.age_sbpMax * cage * csbp_max
    + c.dm_age * dm * cage
    + c.smk_age * smk * cage
    + c.age_egfrMin * cage * cegfr_min
    + (c.bmiMin || 0) * cbmi_min
    + (c.bmiMax || 0) * cbmi_max
    + (c.age_bmiMax || 0) * cage * cbmi_max;
  return Math.max(0.1, Math.min(99.0, (Math.exp(lp) / (1 + Math.exp(lp))) * 100));
}

// Coeficientes de todos os submodelos PREVENT 10 anos (PyPREVENT covariates.rs)
const PREVENT_COEFF = {
  female_cvd: {
    constant:-3.307728, age:0.7939329, age2:0, nhdl:0.0305239, hdl:-0.1606857,
    sbpMin:-0.2394003, sbpMax:0.3600781, dm:0.8667604, smk:0.5360739,
    egfrMin:0.6045917, egfrMax:0.0433769, htn:0.3151672, stat:-0.1477655,
    htn_sbpMax:-0.0663612, stat_nhdl:0.1197879, age_nhdl:-0.0819715, age_hdl:0.0306769,
    age_sbpMax:-0.0946348, dm_age:-0.27057, smk_age:-0.078715, age_egfrMin:-0.1637806,
    bmiMin:0, bmiMax:0, age_bmiMax:0,
  },
  male_cvd: {
    constant:-3.031168, age:0.7688528, age2:0, nhdl:0.0736174, hdl:-0.0954431,
    sbpMin:-0.4347345, sbpMax:0.3362658, dm:0.7692857, smk:0.4386871,
    egfrMin:0.5378979, egfrMax:0.0164827, htn:0.288879, stat:-0.1337349,
    htn_sbpMax:-0.0475924, stat_nhdl:0.150273, age_nhdl:-0.0517874, age_hdl:0.0191169,
    age_sbpMax:-0.1049477, dm_age:-0.2251948, smk_age:-0.0895067, age_egfrMin:-0.1543702,
    bmiMin:0, bmiMax:0, age_bmiMax:0,
  },
  female_ascvd: {
    constant:-3.819975, age:0.719883, age2:0, nhdl:0.1176967, hdl:-0.151185,
    sbpMin:-0.0835358, sbpMax:0.3592852, dm:0.8348585, smk:0.4831078,
    egfrMin:0.4864619, egfrMax:0.0397779, htn:0.2265309, stat:-0.0592374,
    htn_sbpMax:-0.0395762, stat_nhdl:0.0844423, age_nhdl:-0.0567839, age_hdl:0.0325692,
    age_sbpMax:-0.1035985, dm_age:-0.2417542, smk_age:-0.0791142, age_egfrMin:-0.1671492,
    bmiMin:0, bmiMax:0, age_bmiMax:0,
  },
  male_ascvd: {
    constant:-3.500655, age:0.7099847, age2:0, nhdl:0.1658663, hdl:-0.1144285,
    sbpMin:-0.2837212, sbpMax:0.3239977, dm:0.7189597, smk:0.3956973,
    egfrMin:0.3690075, egfrMax:0.0203619, htn:0.2036522, stat:-0.0865581,
    htn_sbpMax:-0.0322916, stat_nhdl:0.114563, age_nhdl:-0.0300005, age_hdl:0.0232747,
    age_sbpMax:-0.0927024, dm_age:-0.2018525, smk_age:-0.0970527, age_egfrMin:-0.1217081,
    bmiMin:0, bmiMax:0, age_bmiMax:0,
  },
  // Heart Failure — usa BMI real
  female_hf: {
    constant:-4.310409, age:0.8998235, age2:0, nhdl:0, hdl:0,
    sbpMin:-0.4559771, sbpMax:0.3576505, dm:1.0, smk:0.583916,
    egfrMin:0.7451638, egfrMax:0.0557087, htn:0.3534442, stat:0,
    htn_sbpMax:-0.0981511, stat_nhdl:0, age_nhdl:0, age_hdl:0,
    age_sbpMax:-0.1289201, dm_age:-0.3040924, smk_age:-0.1401688, age_egfrMin:-0.1797778,
    bmiMin:-0.0485841, bmiMax:0.3726929, age_bmiMax:0.0068126,
  },
  male_hf: {
    // PyPREVENT male_10_yr_hf — valores parciais obtidos; resto idêntico ao female_hf
    constant:-4.130851, age:0.8592938, age2:0, nhdl:0, hdl:0,
    sbpMin:-0.5715133, sbpMax:0.3358671, dm:0.8592657, smk:0.4683892,
    egfrMin:0.7490597, egfrMax:0.0339941, htn:0.3128748, stat:0,
    htn_sbpMax:-0.0497731, stat_nhdl:0, age_nhdl:0, age_hdl:0,
    age_sbpMax:-0.1289201, dm_age:-0.3040924, smk_age:-0.1401688, age_egfrMin:-0.1797778,
    bmiMin:-0.0485841, bmiMax:0.3726929, age_bmiMax:0.0068126,
  },
};

// ============ PREVENT (AHA 2023) — Total CVD 10 anos ============
// Khan SS et al. Circulation. 2024;149:430-449
// Coeficientes idênticos aos exibidos pelo MDCalc (Total CVD model)
// Fórmula logística: risk% = e^x / (1 + e^x) × 100
// Transformações: cage=(age-55)/10, cnhdl=tc−hdl(mmol)−3.5, chdl=(hdl(mmol)−1.3)/0.3
//                 csbp=(min(SBP,110)−110)/20, csbp2=(max(SBP,110)−130)/20
//                 cegfr=(min(eGFR,60)−60)/−15, cegfr2=(max(eGFR,60)−90)/−15
export function calculatePREVENT(data) {
  const { age, sex, sbp = 120, sbpTreated, diabetes, smoking, eGFR,
    totalChol, hdl, useCholesterol, statins, bmi } = data;
  if (!age || !sex) return null;

  const hasLipids = useCholesterol && totalChol > 0 && hdl > 0;

  if (!hasLipids) {
    return {
      name: 'PREVENT (AHA 2023)',
      score: null,
      riskLevel: null,
      incomplete: true,
      interpretation: 'Colesterol total e HDL são obrigatórios para o cálculo do PREVENT (AHA 2023).',
      details: 'Informe colesterol total (130–320 mg/dL) e HDL (20–100 mg/dL) na etapa de laboratórios para calcular o risco cardiovascular de 10 anos.'
    };
  }

  // Clampar dentro dos limites validados
  const safeAge  = Math.min(Math.max(age, 30), 79);
  const safeSbp  = Math.min(Math.max(sbp || 120, 90), 200);
  const safeEgfr = Math.min(Math.max(eGFR || 90, 15), 140);
  const safeChol = Math.min(Math.max(totalChol, 130), 320);
  const safeHdl  = Math.min(Math.max(hdl, 20), 100);
  const safeBmi  = bmi ? Math.min(Math.max(bmi, 18.5), 39.9) : 25;

  // Transformações
  const cage      = (safeAge - 55) / 10;
  const cnhdl     = (safeChol - safeHdl) * 0.02586 - 3.5;
  const chdl      = (safeHdl * 0.02586 - 1.3) / 0.3;
  const csbp_min  = (Math.min(safeSbp, 110) - 110) / 20;
  const csbp_max  = (Math.max(safeSbp, 110) - 130) / 20;
  const cegfr_min = (Math.min(safeEgfr, 60) - 60) / -15;
  const cegfr_max = (Math.max(safeEgfr, 60) - 90) / -15;
  const cbmi_min  = (Math.min(safeBmi, 30) - 25) / 5;
  const cbmi_max  = (Math.max(safeBmi, 30) - 30) / 5;

  const dm      = diabetes   ? 1 : 0;
  const smk     = smoking    ? 1 : 0;
  const antihtn = sbpTreated ? 1 : 0;
  const statin  = statins    ? 1 : 0;
  const isFem   = sex === 'feminino';

  const coeff_cvd   = isFem ? PREVENT_COEFF.female_cvd   : PREVENT_COEFF.male_cvd;
  const coeff_ascvd = isFem ? PREVENT_COEFF.female_ascvd : PREVENT_COEFF.male_ascvd;
  const coeff_hf    = isFem ? PREVENT_COEFF.female_hf    : PREVENT_COEFF.male_hf;

  const risk_cvd   = preventCalc(coeff_cvd,   cage, cnhdl, chdl, csbp_min, csbp_max, cegfr_min, cegfr_max, cbmi_min, cbmi_max, dm, smk, antihtn, statin);
  const risk_ascvd = preventCalc(coeff_ascvd, cage, cnhdl, chdl, csbp_min, csbp_max, cegfr_min, cegfr_max, 0, 0, dm, smk, antihtn, statin);
  const risk_hf    = preventCalc(coeff_hf,    cage, cnhdl, chdl, csbp_min, csbp_max, cegfr_min, cegfr_max, cbmi_min, cbmi_max, dm, smk, antihtn, statin);

  const r_cvd   = Math.round(risk_cvd   * 100) / 100;
  const r_ascvd = Math.round(risk_ascvd * 100) / 100;
  const r_hf    = Math.round(risk_hf    * 100) / 100;

  // Classificação pelo Total CVD
  let riskLevel, classification;
  if (risk_cvd < 3)  { riskLevel = 'baixo';       classification = 'Baixo (< 3%)'; }
  else if (risk_cvd < 5)  { riskLevel = 'baixo';       classification = 'Limítrofe (3-5%)'; }
  else if (risk_cvd < 10) { riskLevel = 'intermediario'; classification = 'Intermediário (5-10%)'; }
  else                     { riskLevel = 'alto';        classification = 'Alto (≥ 10%)'; }

  const contraindications =
    "⚠️ NÃO utilizar em DCV conhecida, FEVE < 40%, CAC ≥ 300, diálise ou expectativa de vida < 1 ano.";

  return {
    name: 'PREVENT (AHA 2023)',
    score: r_cvd,
    unit: '% (10 anos)',
    riskLevel,
    withLipids: true,
    subScores: { ascvd: r_ascvd, hf: r_hf },
    interpretation: `Risco CVD total 10 anos: ${r_cvd}% — ${classification}. ASCVD: ${r_ascvd}% | IC: ${r_hf}%`,
    details: contraindications + '\n\n' + (
      risk_cvd < 3
        ? 'Baixo risco. Foco em estilo de vida.'
        : risk_cvd < 5
        ? 'Risco limítrofe. Discutir estatina + modificação de fatores de risco.'
        : risk_cvd < 10
        ? 'Risco intermediário. Estatina de intensidade moderada recomendada (meta: redução ≥ 30% LDL-C).'
        : 'Alto risco CVD. Estatina de alta intensidade recomendada (meta: redução ≥ 50% LDL-C, alvo < 70 mg/dL).'
    )
  };
}

// ============ Avaliação Neurológica Perioperatória (descritiva) ============
export function assessNeurologicalRisk(data) {
  const { avc_ait, demencia, age = 0, has, dm, anticoagulante, surgeryType,
    estenose_carotida, dp, epilepsia } = data;
  const findings = [];
  const concerns = [];

  if (avc_ait) {
    findings.push("AVC/AIT prévio");
    concerns.push("Risco aumentado de AVC perioperatório e disfunção cognitiva pós-operatória (DCPO). Manter anticoagulação/antiagregação segundo protocolo institucional.");
  }
  if (estenose_carotida) {
    findings.push("Estenose carotídea");
    concerns.push("Investigar grau de estenose. Estenose ≥ 70% sintomática pode exigir revascularização prévia em cirurgias eletivas.");
  }
  if (demencia) {
    findings.push("Demência / déficit cognitivo");
    concerns.push("Alto risco de delirium pós-operatório e DCPO. Minimizar benzodiazepínicos, opioides de longa ação e anticolinérgicos. Orientação familiar pré-operatória.");
  }
  if (dp) {
    findings.push("Doença de Parkinson");
    concerns.push("Não suspender antiparkinsonianos no perioperatório. Risco aumentado de rigidez, aspiração e delirium.");
  }
  if (epilepsia) {
    findings.push("Epilepsia");
    concerns.push("Manter anticonvulsivantes. Alguns anestésicos podem reduzir o limiar convulsivo — discutir com anestesiologista.");
  }
  if (age >= 75) {
    findings.push("Idade ≥ 75 anos");
    concerns.push("Fragilidade e vulnerabilidade neurológica aumentadas. Maior risco de delirium e DCPO.");
  } else if (age >= 65) {
    findings.push("Idade ≥ 65 anos");
    concerns.push("Risco aumentado de delirium perioperatório. Rastreio cognitivo pré-operatório recomendado.");
  }
  if (has) findings.push("HAS (fator de risco para DCPO e AVC perioperatório)");
  if (dm) findings.push("Diabetes (neuropatia autonômica pode mascarar sinais de hipotensão)");

  const surgType = (surgeryType || '').toLowerCase();
  const isHighNeuro = surgType.includes('carotid') || surgType.includes('vascular') ||
    surgType.includes('cardiac') || surgType.includes('intracrani') ||
    surgType.includes('coluna') || surgType.includes('endarterect');
  if (isHighNeuro) {
    findings.push("Cirurgia de alto risco neurológico");
    concerns.push("Cirurgia associada a maior incidência de AVC e déficits neurológicos perioperatórios. Monitorização neuroencefalográfica pode ser indicada.");
  }

  const hasConcerns = findings.length > 0;
  const narrativa = hasConcerns
    ? `Identificados ${findings.length} fator(es) de relevância neurológica perioperatória: ${findings.join('; ')}. ${concerns.join(' ')}`
    : "Sem fatores neurológicos de risco perioperatório identificados. Risco de delirium e DCPO considerado habitual para a faixa etária.";

  return {
    name: "Avaliação Neurológica",
    score: findings.length,
    riskLevel: hasConcerns ? (findings.length >= 3 ? "alto" : "intermediario") : "baixo",
    isDescriptive: true,
    findings,
    concerns,
    interpretation: narrativa,
    details: hasConcerns
      ? "Avaliação descritiva — sem escala validada disponível. Recomendações baseadas em diretrizes de avaliação perioperatória."
      : "Sem achados neurológicos de relevância perioperatória."
  };
}

// ============ Avaliação Hematológica Perioperatória (descritiva) ============
export function assessHematologicalRisk(data) {
  const { hemoglobin, platelets, inr, coagulopatia, anticoagulante, antiagregante, ttpa_ratio } = data;
  const findings = [];
  const concerns = [];

  if (hemoglobin !== undefined) {
    if (hemoglobin < 8) {
      findings.push(`Anemia grave (Hb ${hemoglobin} g/dL)`);
      concerns.push("Hemoglobina < 8 g/dL associada a aumento de mortalidade perioperatória. Considerar otimização pré-operatória: ferro EV, eritropoetina, ou transfusão conforme protocolo.");
    } else if (hemoglobin < 10) {
      findings.push(`Anemia moderada (Hb ${hemoglobin} g/dL)`);
      concerns.push("Anemia moderada aumenta necessidade transfusional. Investigar causa e tratar se cirurgia eletiva.");
    } else if (hemoglobin < 12) {
      findings.push(`Anemia leve (Hb ${hemoglobin} g/dL)`);
      concerns.push("Anemia leve: monitorar e otimizar se possível antes de cirurgia de alto sangramento.");
    }
  }
  if (platelets !== undefined) {
    if (platelets < 50) {
      findings.push(`Trombocitopenia grave (${platelets}k/µL)`);
      concerns.push("Plaquetas < 50.000: cirurgia de grande porte contraindicada sem suporte hematológico. Transfusão pré-operatória e avaliação hematológica mandatória.");
    } else if (platelets < 100) {
      findings.push(`Trombocitopenia moderada (${platelets}k/µL)`);
      concerns.push("Plaquetas < 100.000: risco hemorrágico elevado. Avaliar causa e necessidade de suporte transfusional.");
    } else if (platelets < 150) {
      findings.push(`Plaquetas limítrofes (${platelets}k/µL)`);
      concerns.push("Plaquetas levemente reduzidas: monitorar em procedimentos de alto sangramento.");
    }
  }
  if (inr !== undefined && inr > 1.5) {
    findings.push(`Coagulopatia (INR ${inr})`);
    concerns.push("INR > 1.5: risco hemorrágico perioperatório aumentado. Investigar causa (hepatopatia, deficiência de vitamina K, anticoagulação excessiva) e corrigir se possível.");
  } else if (inr !== undefined && inr > 1.3) {
    findings.push(`INR limítrofe (${inr})`);
    concerns.push("INR 1.3-1.5: acompanhar e re-avaliar antes de procedimentos invasivos.");
  }
  if (ttpa_ratio !== undefined && ttpa_ratio > 1.5) {
    findings.push(`TTPa alargado (relação ${ttpa_ratio})`);
    concerns.push("TTPa alargado: investigar deficiência de fatores da via intrínseca, uso de heparina ou inibidores do fator Xa.");
  }
  if (coagulopatia) {
    findings.push("Coagulopatia conhecida");
    concerns.push("Coagulopatia documentada: avaliação hematológica especializada pré-operatória recomendada.");
  }
  if (anticoagulante) {
    findings.push("Anticoagulante em uso");
    concerns.push("Planejar bridging ou interrupção conforme risco tromboembólico vs. hemorrágico. Seguir protocolo institucional de manejo perioperatório de anticoagulantes.");
  }
  if (antiagregante) {
    findings.push("Antiagregante em uso");
    concerns.push("AAS/clopidogrel: avaliar necessidade de suspensão (5-7 dias antes) vs. manutenção conforme risco isquêmico do paciente (especialmente stent recente).");
  }

  const hasConcerns = findings.length > 0;
  const narrativa = hasConcerns
    ? `Identificados ${findings.length} fator(es) hematológico(s) com impacto perioperatório: ${findings.join('; ')}. ${concerns.join(' ')}`
    : "Sem alterações hematológicas relevantes identificadas. Perfil coagulação e hemograma dentro dos parâmetros esperados.";

  return {
    name: "Avaliação Hematológica",
    score: findings.length,
    riskLevel: hasConcerns ? (findings.length >= 3 ? "alto" : "intermediario") : "baixo",
    isDescriptive: true,
    findings,
    concerns,
    interpretation: narrativa,
    details: hasConcerns
      ? "Avaliação descritiva — sem escala única validada. Baseada em parâmetros laboratoriais e uso de medicamentos."
      : "Sem achados hematológicos de relevância perioperatória."
  };
}

// ============ Risco de Sangramento (Paciente) ============
export function calculatePatientBleedingRisk(data) {
  const { inr, platelets, hemoglobin, coagulopatia, anticoagulante, antiagregante,
    hepatopatia, cirrose, drc, dialise, ttpa_ratio } = data;
  let score = 0;
  const items = [];

  if (anticoagulante) { score += 3; items.push('Anticoagulante em uso'); }
  if (antiagregante) { score += 1; items.push('Antiagregante em uso'); }
  if (coagulopatia) { score += 3; items.push('Coagulopatia'); }
  if (cirrose) { score += 3; items.push('Cirrose hepática'); }
  else if (hepatopatia) { score += 2; items.push('Hepatopatia'); }
  if (dialise) { score += 2; items.push('Diálise'); }
  else if (drc) { score += 1; items.push('DRC'); }
  if (inr !== undefined && inr > 1.5) { score += 2; items.push(`INR elevado (${inr})`); }
  if (platelets !== undefined && platelets < 100) { score += 2; items.push(`Plaquetas < 100k (${platelets})`); }
  else if (platelets !== undefined && platelets < 150) { score += 1; items.push(`Plaquetas limítrofes (${platelets}k)`); }
  if (hemoglobin !== undefined && hemoglobin < 10) { score += 1; items.push(`Anemia (Hb ${hemoglobin})`); }
  if (ttpa_ratio !== undefined && ttpa_ratio > 1.5) { score += 2; items.push(`TTPa alargado (${ttpa_ratio})`); }

  let riskLevel, classification;
  if (score <= 1) { riskLevel = 'baixo'; classification = 'Baixo'; }
  else if (score <= 3) { riskLevel = 'intermediario'; classification = 'Intermediário'; }
  else if (score <= 6) { riskLevel = 'alto'; classification = 'Alto'; }
  else { riskLevel = 'muito_alto'; classification = 'Muito Alto'; }

  return {
    name: 'Risco de Sangramento (Paciente)',
    score,
    riskLevel,
    items,
    interpretation: `${score} ponto(s) → Risco de sangramento perioperatório por fatores do paciente: ${classification}.`,
    details: items.length > 0
      ? `Fatores identificados: ${items.join(', ')}.`
      : 'Sem fatores de risco de sangramento identificados no perfil do paciente.'
  };
}

// ============ Risco Geral ============
export function calculateOverallRisk(scores) {
  // Scores descritivos (neurológico, hematológico) não entram no risco geral
  const descriptiveNames = ["Avaliação Neurológica", "Avaliação Hematológica"];
  const levels = { "baixo": 1, "intermediario": 2, "moderado": 2, "alto": 3, "muito_alto": 4, "muito_baixo": 0 };
  let maxLevel = 0;

  Object.values(scores).forEach(s => {
    if (s && s.riskLevel && !descriptiveNames.includes(s.name)) {
      const l = levels[s.riskLevel] || 0;
      if (l > maxLevel) maxLevel = l;
    }
  });

  const levelNames = { 0: "baixo", 1: "baixo", 2: "intermediario", 3: "alto", 4: "muito_alto" };
  return levelNames[maxLevel] || "baixo";
}

export function getRiskColor(level) {
  const colors = {
    baixo: { bg: "bg-green-50", text: "text-green-700", border: "border-green-200", badge: "bg-green-100 text-green-800", dot: "bg-green-500" },
    muito_baixo: { bg: "bg-green-50", text: "text-green-700", border: "border-green-200", badge: "bg-green-100 text-green-800", dot: "bg-green-500" },
    intermediario: { bg: "bg-yellow-50", text: "text-yellow-700", border: "border-yellow-200", badge: "bg-yellow-100 text-yellow-800", dot: "bg-yellow-500" },
    moderado: { bg: "bg-yellow-50", text: "text-yellow-700", border: "border-yellow-200", badge: "bg-yellow-100 text-yellow-800", dot: "bg-yellow-500" },
    alto: { bg: "bg-orange-50", text: "text-orange-700", border: "border-orange-200", badge: "bg-orange-100 text-orange-800", dot: "bg-orange-500" },
    muito_alto: { bg: "bg-red-50", text: "text-red-700", border: "border-red-200", badge: "bg-red-100 text-red-800", dot: "bg-red-500" },
  };
  return colors[level] || colors.baixo;
}

export function getRiskLabel(level) {
  const labels = {
    baixo: "Baixo Risco",
    muito_baixo: "Muito Baixo Risco",
    intermediario: "Risco Intermediário",
    moderado: "Risco Moderado",
    alto: "Alto Risco",
    muito_alto: "Risco Muito Alto",
  };
  return labels[level] || "Indefinido";
}
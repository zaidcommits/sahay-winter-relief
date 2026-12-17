import type { DemoPersona } from "../types";

const CANVAS_WIDTH = 900;
const CANVAS_HEIGHT = 540;
const JPEG_QUALITY = 0.82;

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  startY: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(/\s+/);
  let line = "";
  let y = startY;
  for (const word of words) {
    if (y > 405) break;
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = word;
      y += lineHeight;
    } else {
      line = candidate;
    }
  }
  if (line && y <= 405) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

function drawCardFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  subtitle: string,
  title: string,
  metaLine: string
) {
  ctx.fillStyle = "#fbfcfe";
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "#1e3a5f";
  ctx.lineWidth = 4;
  ctx.strokeRect(16, 16, width - 32, height - 32);

  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(24, 24, width - 48, height - 48);

  ctx.fillStyle = "#0f2942";
  ctx.fillRect(24, 24, width - 48, 102);

  ctx.fillStyle = "#38bdf8";
  ctx.beginPath();
  ctx.arc(80, 75, 25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#071426";
  ctx.font = "bold 18px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("IN", 80, 81);

  ctx.textAlign = "left";
  ctx.fillStyle = "#bae6fd";
  ctx.font = "bold 13px sans-serif";
  ctx.fillText(subtitle, 124, 56);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText(title, 124, 90);

  ctx.fillStyle = "#cbd5e1";
  ctx.font = "13px sans-serif";
  ctx.fillText(metaLine, 124, 113);
}

async function canvasToJpegFile(
  canvas: HTMLCanvasElement,
  filename: string
): Promise<File> {
  const safeName = filename.replace(/\.png$/i, ".jpg");
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b && b.size > 0) resolve(b);
        else reject(new Error("Failed to export certificate JPEG."));
      },
      "image/jpeg",
      JPEG_QUALITY
    );
  });
  return new File([blob], safeName, { type: "image/jpeg" });
}

export async function generatePersonaCertificateFile(
  persona: DemoPersona
): Promise<File> {
  const canvas = document.createElement("canvas");
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Unable to initialize HTML5 canvas.");

  drawCardFrame(
    ctx,
    canvas.width,
    canvas.height,
    "GOVERNMENT CITIZEN WELFARE & RELIEF RECORD (SAMPLE)",
    persona.documentType.toUpperCase(),
    `Certificate Ref ID: ${persona.refId}   |   Issued: 15-12-2026`
  );

  const rows: Array<[string, string]> = [
    ["Citizen Name", persona.citizenName],
    ["District", persona.district],
    ["State", persona.state],
    ["Occupation", persona.occupation],
    ["Annual Income (INR)", `Rs. ${persona.annualIncomeInr} /-`],
    ["Category", persona.category],
    ["Record Notes", persona.extraNote],
  ];

  let y = 172;
  rows.forEach(([label, value], idx) => {
    if (idx % 2 === 0) {
      ctx.fillStyle = "#f1f5f9";
      ctx.fillRect(44, y - 24, canvas.width - 88, 38);
    }
    ctx.fillStyle = "#475569";
    ctx.font = "bold 15px sans-serif";
    ctx.fillText(`${label}:`, 64, y);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 17px sans-serif";
    ctx.fillText(value, 285, y);
    y += 44;
  });

  ctx.strokeStyle = "#0369a1";
  ctx.lineWidth = 2;
  ctx.strokeRect(635, 444, 215, 56);
  ctx.fillStyle = "#0369a1";
  ctx.font = "bold 13px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("VERIFIED DEMO SPECIMEN", 742, 468);
  ctx.font = "12px sans-serif";
  ctx.fillText(`${persona.district}, ${persona.state}`, 742, 488);

  return canvasToJpegFile(canvas, persona.filename);
}

export async function generateVoiceIntakeFile(
  transcript: string,
  languageCode: string
): Promise<File> {
  const cleanTranscript = transcript.trim();
  if (!cleanTranscript) {
    throw new Error("Please speak or type your winter relief request first.");
  }
  const canvas = document.createElement("canvas");
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Unable to initialize HTML5 canvas.");

  drawCardFrame(
    ctx,
    canvas.width,
    canvas.height,
    "SAHAY.AI CITIZEN VOICE INTAKE DECLARATION",
    "CITIZEN VOICE RELIEF REQUEST",
    `Intake Mode: Voice / Speech (${languageCode.toUpperCase()})   |   Date: 17-12-2026`
  );

  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 17px sans-serif";
  ctx.fillText("Document Type: Citizen Voice Intake Statement", 52, 174);

  ctx.fillStyle = "#f1f5f9";
  ctx.fillRect(48, 200, canvas.width - 96, 220);
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(48, 200, canvas.width - 96, 220);

  ctx.fillStyle = "#475569";
  ctx.font = "bold 14px sans-serif";
  ctx.fillText("Spoken Citizen Statement / Transcript:", 66, 232);

  ctx.fillStyle = "#0f172a";
  ctx.font =
    'bold 20px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
  wrapCanvasText(ctx, cleanTranscript, 66, 272, canvas.width - 132, 32);

  ctx.fillStyle = "#475569";
  ctx.font = "13px sans-serif";
  ctx.fillText(
    "Extract any mentioned district, state, occupation, age/category, income, and winter relief need.",
    52,
    464
  );

  return canvasToJpegFile(canvas, "voice_intake.jpg");
}

export async function generateVisualIntakeFile(params: {
  roleLabel: string;
  needLabel: string;
  stateName: string;
  districtHint?: string;
}): Promise<File> {
  const canvas = document.createElement("canvas");
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Unable to initialize HTML5 canvas.");

  drawCardFrame(
    ctx,
    canvas.width,
    canvas.height,
    "SAHAY.AI EASY VISUAL CITIZEN INTAKE CARD",
    "CITIZEN VISUAL RELIEF DECLARATION",
    `Intake Mode: Picture Tap Selection   |   Date: 17-12-2026`
  );

  const rows: Array<[string, string]> = [
    ["Document Type", "Citizen Visual Intake Card"],
    ["Citizen Role / Occupation", params.roleLabel],
    ["Primary Winter Relief Need", params.needLabel],
    ["State / Union Territory", params.stateName],
    ["District / City", params.districtHint || "State Capital / Default"],
    [
      "Summary Note",
      `${params.roleLabel} in ${params.stateName} seeking ${params.needLabel}`,
    ],
  ];

  let y = 182;
  rows.forEach(([label, value], idx) => {
    if (idx % 2 === 0) {
      ctx.fillStyle = "#f1f5f9";
      ctx.fillRect(46, y - 24, canvas.width - 92, 40);
    }
    ctx.fillStyle = "#475569";
    ctx.font = "bold 15px sans-serif";
    ctx.fillText(`${label}:`, 64, y);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 17px sans-serif";
    ctx.fillText(value, 310, y);
    y += 48;
  });

  return canvasToJpegFile(canvas, `visual_intake_${Date.now()}.jpg`);
}

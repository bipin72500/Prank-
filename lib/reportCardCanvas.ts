import type { RoastReportCard } from "@/lib/types";

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function downloadRoastReportCard(params: {
  sisterName: string;
  bhaiScore: number;
  sisterScore: number;
  reportCard: RoastReportCard;
}): void {
  const { sisterName, bhaiScore, sisterScore, reportCard } = params;
  const width = 1080;
  const height = 1350;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Background gradient (dark purple -> obsidian black)
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, "#140826");
  bg.addColorStop(0.5, "#090412");
  bg.addColorStop(1, "#1a0b2e");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle purple glow orb at top
  const glow = ctx.createRadialGradient(width / 2, 180, 40, width / 2, 180, 520);
  glow.addColorStop(0, "rgba(168, 85, 247, 0.30)");
  glow.addColorStop(1, "rgba(168, 85, 247, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, 700);

  // Outer card border
  drawRoundedRect(ctx, 48, 48, width - 96, height - 96, 36);
  ctx.strokeStyle = "rgba(192, 132, 252, 0.35)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Top badge
  drawRoundedRect(ctx, width / 2 - 220, 92, 440, 52, 26);
  ctx.fillStyle = "rgba(147, 51, 234, 0.25)";
  ctx.fill();
  ctx.strokeStyle = "rgba(192, 132, 252, 0.5)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#e9d5ff";
  ctx.font = "700 22px system-ui, -apple-system, sans-serif";
  ctx.fillText("OFFICIAL ROAST REPORT CARD 💀", width / 2, 126);

  // Headline
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 54px system-ui, -apple-system, sans-serif";
  ctx.fillText(`CONGRATULATIONS ${sisterName}! 🏆`, width / 2, 224);

  // Rigged scoreboard pill
  drawRoundedRect(ctx, 130, 262, width - 260, 88, 22);
  ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
  ctx.fill();
  ctx.strokeStyle = "rgba(168, 85, 247, 0.35)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = "#c084fc";
  ctx.font = "700 24px system-ui, -apple-system, sans-serif";
  ctx.fillText("OFFICIAL RESULT: BIPIN 1 - " + sisterName + " 0 😂", width / 2, 302);

  ctx.fillStyle = "#a1a1aa";
  ctx.font = "500 20px system-ui, -apple-system, sans-serif";
  ctx.fillText(
    `Live Rigged Scoreboard: Bipin ${bhaiScore}  •  ${sisterName} ${sisterScore}`,
    width / 2,
    334
  );

  // Sections
  const sections = [
    { label: "🏅 OFFICIAL TITLE", value: reportCard.officialTitle, accent: "#f0abfc" },
    { label: "🎭 BIGGEST EXCUSE", value: reportCard.biggestExcuse, accent: "#c4b5fd" },
    { label: "🔥 BEST COMEBACK", value: reportCard.bestComeback, accent: "#93c5fd" },
    { label: "⚖️ BIPIN'S FINAL VERDICT", value: reportCard.finalVerdict, accent: "#fde047" },
  ];

  let y = 392;
  const boxX = 96;
  const boxW = width - 192;

  ctx.textAlign = "left";
  for (const sec of sections) {
    ctx.font = "600 28px system-ui, -apple-system, sans-serif";
    const lines = wrapText(ctx, sec.value, boxW - 64).slice(0, 4);
    const boxH = 74 + lines.length * 38;

    drawRoundedRect(ctx, boxX, y, boxW, boxH, 22);
    ctx.fillStyle = "rgba(29, 19, 51, 0.88)";
    ctx.fill();
    ctx.strokeStyle = "rgba(168, 85, 247, 0.25)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = sec.accent;
    ctx.font = "800 20px system-ui, -apple-system, sans-serif";
    ctx.fillText(sec.label, boxX + 32, y + 40);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "600 27px system-ui, -apple-system, sans-serif";
    lines.forEach((line, i) => {
      ctx.fillText(line, boxX + 32, y + 84 + i * 38);
    });

    y += boxH + 22;
  }

  // Footer
  ctx.textAlign = "center";
  ctx.fillStyle = "#a78bfa";
  ctx.font = "600 22px system-ui, -apple-system, sans-serif";
  ctx.fillText(
    "Lekin kal phir milenge. Roasting department kabhi band nahi hota!",
    width / 2,
    height - 118
  );

  ctx.fillStyle = "#71717a";
  ctx.font = "600 18px system-ui, -apple-system, sans-serif";
  ctx.fillText(
    `${sisterName} vs BIPIN — THE ROAST BATTLE 💀`,
    width / 2,
    height - 80
  );

  // Trigger download
  const link = document.createElement("a");
  link.download = `${sisterName.toLowerCase()}-vs-bipin-roast-card.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

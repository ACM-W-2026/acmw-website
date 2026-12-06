/**
 * Canonical procedural SSN ACM-W emblem renderer.
 * Extracted verbatim from LivingHelixOverlay's makeEmblemSprite so both the
 * timeline origin emblem and the interactive dot-matrix emblem share one source.
 */

export const EMBLEM_LOGICAL_SIZE = 150;

/**
 * Draws the SSN ACM-W emblem centered at (0, 0) in a 150x150 logical space.
 */
export function drawAcmwEmblem(
  octx: CanvasRenderingContext2D,
  flareLevel = 0,
  includeGlow = true
): void {
  // Subtle Harmonic Outer Arcs (restrained precision framing)
  octx.save();
  octx.strokeStyle = `rgba(56, 189, 248, ${(includeGlow ? 0.18 + flareLevel * 0.22 : 0.62).toFixed(2)})`;
  octx.lineWidth = includeGlow ? 1.0 : 2.1;
  octx.beginPath();
  octx.arc(0, 0, 42, -Math.PI * 0.82, -Math.PI * 0.18);
  octx.stroke();
  octx.strokeStyle = `rgba(237, 36, 122, ${(includeGlow ? 0.18 + flareLevel * 0.22 : 0.62).toFixed(2)})`;
  octx.beginPath();
  octx.arc(0, 0, 42, Math.PI * 0.18, Math.PI * 0.82);
  octx.stroke();
  octx.restore();

  // Upper ACM Blue Chevron
  octx.save();
  if (includeGlow) {
    octx.shadowBlur = 20 + flareLevel * 16;
    octx.shadowColor = "rgba(56, 189, 248, 0.9)";
  }
  octx.strokeStyle = includeGlow ? "#1595D0" : "#1CA4E6";
  octx.lineWidth = includeGlow ? 3.8 : 4.6;
  octx.lineJoin = "miter";
  octx.lineCap = "round";
  octx.beginPath();
  octx.moveTo(-32, -5);
  octx.lineTo(0, -37);
  octx.lineTo(32, -5);
  octx.stroke();
  octx.shadowBlur = 0;
  octx.strokeStyle = `rgba(224, 242, 254, ${(0.64 + flareLevel * 0.3).toFixed(2)})`;
  octx.lineWidth = includeGlow ? 1.2 : 1.45;
  octx.stroke();
  octx.restore();

  // Lower ACM-W Pink Diamond Ribs
  octx.save();
  if (includeGlow) {
    octx.shadowBlur = 20 + flareLevel * 16;
    octx.shadowColor = "rgba(237, 36, 122, 0.88)";
  }
  octx.strokeStyle = includeGlow ? "#ED247A" : "#FA2E86";
  octx.lineWidth = includeGlow ? 3.8 : 4.6;
  octx.lineJoin = "miter";
  octx.lineCap = "round";
  octx.beginPath();
  octx.moveTo(-32, 5);
  octx.lineTo(-11, 25);
  octx.lineTo(-4, 17);
  octx.lineTo(4, 25);
  octx.lineTo(32, 5);
  octx.stroke();
  octx.shadowBlur = 0;
  octx.strokeStyle = `rgba(252, 231, 243, ${(0.54 + flareLevel * 0.28).toFixed(2)})`;
  octx.lineWidth = includeGlow ? 1.05 : 1.3;
  octx.stroke();
  octx.restore();

  // Inner Crossed "W" Arms
  octx.save();
  if (includeGlow) {
    octx.shadowBlur = 14 + flareLevel * 12;
    octx.shadowColor = "rgba(237, 36, 122, 0.85)";
  }
  octx.strokeStyle = includeGlow ? "#ED247A" : "#FA2E86";
  octx.lineCap = "round";
  octx.lineWidth = includeGlow ? 2.9 : 3.4;
  octx.beginPath();
  octx.moveTo(-10, 8);
  octx.lineTo(-2, 18);
  octx.moveTo(10, 8);
  octx.lineTo(2, 18);
  octx.stroke();
  octx.restore();

  // Bottom Blue Apex Point
  octx.save();
  if (includeGlow) {
    octx.shadowBlur = 16 + flareLevel * 14;
    octx.shadowColor = "rgba(56, 189, 248, 0.95)";
  }
  octx.fillStyle = "#38BDF8";
  octx.beginPath();
  octx.moveTo(-8.5, 28);
  octx.lineTo(0, 39.5);
  octx.lineTo(8.5, 28);
  octx.closePath();
  octx.fill();
  octx.restore();

  // Crisp Editorial Center Wordmark
  octx.save();
  octx.textAlign = "center";
  if (includeGlow) {
    octx.font = '600 9.4px "Bodoni Moda", Didot, Georgia, serif';
    octx.lineWidth = 2.6;
    octx.strokeStyle = "rgba(4, 7, 12, 0.92)";
    octx.strokeText("SSN ACM-W", 0, -0.5);
    octx.shadowBlur = 12 + flareLevel * 10;
    octx.shadowColor = "rgba(245, 248, 250, 0.78)";
  } else {
    // Crisp high-definition sans wordmark without thick stroke bloat so counters stay razor sharp
    octx.font = '700 9.8px "DM Sans", system-ui, -apple-system, sans-serif';
    octx.lineWidth = 0.25;
    octx.strokeStyle = "#FFFFFF";
    octx.strokeText("SSN  ACM-W", 0, 1.8);
  }
  octx.fillStyle = includeGlow ? "#F5F8FA" : "#FFFFFF";
  octx.fillText(includeGlow ? "SSN ACM-W" : "SSN  ACM-W", 0, includeGlow ? -0.5 : 1.8);
  octx.restore();
}

/**
 * Renders the canonical emblem into an offscreen HTMLCanvasElement.
 * Default parameters (300px, scaleFactor = 1) match LivingHelixOverlay's 2x sprite.
 */
export function createAcmwEmblemCanvas(
  pixelSize = 300,
  flareLevel = 0,
  scaleFactor = 1,
  includeGlow = true
): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = pixelSize;
  c.height = pixelSize;
  const octx = c.getContext("2d");
  if (!octx) return c;
  const scale = (pixelSize / EMBLEM_LOGICAL_SIZE) * scaleFactor;
  octx.setTransform(scale, 0, 0, scale, pixelSize / 2, pixelSize / 2);
  drawAcmwEmblem(octx, flareLevel, includeGlow);
  return c;
}

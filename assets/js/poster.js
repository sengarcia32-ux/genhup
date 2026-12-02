/*
 * GenHup poster composer.
 *
 * Draws the uploaded photo into a 1080x1350 canvas with a dark scrim, a badge,
 * the caption, and the contact footer, ready to download as PNG.
 *
 * wrapText() and fitFont() are pure measurement helpers, so they are unit
 * tested against a stub 2D context.
 *
 * Browser: window.GenHup.poster   Node: module.exports
 */
(function (global) {
  "use strict";

  var SIZE = { width: 1080, height: 1350 };
  var FONT = "'Segoe UI', 'Helvetica Neue', Arial, sans-serif";

  /* Break text into lines that fit maxWidth, honouring existing newlines. */
  function wrapText(ctx, text, maxWidth) {
    var out = [];
    String(text == null ? "" : text).split("\n").forEach(function (paragraph) {
      if (paragraph.trim() === "") {
        out.push("");
        return;
      }
      var words = paragraph.split(/\s+/).filter(Boolean);
      var line = "";
      words.forEach(function (word) {
        var candidate = line ? line + " " + word : word;
        if (ctx.measureText(candidate).width <= maxWidth || !line) {
          line = candidate;
        } else {
          out.push(line);
          line = word;
        }
      });
      if (line) out.push(line);
    });
    return out;
  }

  /*
   * Find the largest font size (between min and max) at which the text still
   * fits the box, and return it with the wrapped lines at that size.
   */
  function fitFont(ctx, text, box, options) {
    var opts = options || {};
    var max = opts.max || 46;
    var min = opts.min || 20;
    var weight = opts.weight || "500";
    var lineHeight = opts.lineHeight || 1.35;
    var family = opts.family || FONT;
    var best = null;

    for (var size = max; size >= min; size -= 2) {
      ctx.font = weight + " " + size + "px " + family;
      var lines = wrapText(ctx, text, box.width);
      var height = lines.length * size * lineHeight;
      best = { fontSize: size, lines: lines, height: height };
      if (height <= box.height) return best;
    }

    // Still too tall at the smallest size: trim lines and mark the cut.
    if (best) {
      var maxLines = Math.max(1, Math.floor(box.height / (best.fontSize * lineHeight)));
      if (best.lines.length > maxLines) {
        best.lines = best.lines.slice(0, maxLines);
        best.lines[maxLines - 1] = best.lines[maxLines - 1].replace(/[\s.]+$/, "") + "…";
        best.height = best.lines.length * best.fontSize * lineHeight;
        best.truncated = true;
      }
    }
    return best;
  }

  function roundRect(ctx, x, y, w, h, r) {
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

  /* Cover-fit: fill the frame, cropping the overflow, never stretching. */
  function drawCover(ctx, image, width, height) {
    var iw = image.naturalWidth || image.width;
    var ih = image.naturalHeight || image.height;
    if (!iw || !ih) return;
    var scale = Math.max(width / iw, height / ih);
    var w = iw * scale;
    var h = ih * scale;
    ctx.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
  }

  function drawLines(ctx, lines, x, y, fontSize, lineHeight) {
    var cursor = y;
    lines.forEach(function (line) {
      if (line) ctx.fillText(line, x, cursor);
      cursor += fontSize * lineHeight;
    });
    return cursor;
  }

  /*
   * drawPoster(canvas, {
   *   image, badge, caption, footer, accent, dark
   * })
   */
  function drawPoster(canvas, cfg) {
    cfg = cfg || {};
    canvas.width = SIZE.width;
    canvas.height = SIZE.height;
    var ctx = canvas.getContext("2d");
    var W = SIZE.width;
    var H = SIZE.height;
    var pad = 72;
    var accent = cfg.accent || "#22c55e";

    // Background
    ctx.fillStyle = cfg.dark === false ? "#f4f4f5" : "#0b0b0f";
    ctx.fillRect(0, 0, W, H);

    if (cfg.image) {
      ctx.save();
      drawCover(ctx, cfg.image, W, H);
      ctx.restore();

      // Scrim: light at the top, heavy at the bottom where the text sits.
      var scrim = ctx.createLinearGradient(0, 0, 0, H);
      scrim.addColorStop(0, "rgba(5,5,10,0.35)");
      scrim.addColorStop(0.42, "rgba(5,5,10,0.55)");
      scrim.addColorStop(0.68, "rgba(5,5,10,0.88)");
      scrim.addColorStop(1, "rgba(5,5,10,0.97)");
      ctx.fillStyle = scrim;
      ctx.fillRect(0, 0, W, H);
    } else {
      var plain = ctx.createLinearGradient(0, 0, W, H);
      plain.addColorStop(0, "#111827");
      plain.addColorStop(1, "#0b0b0f");
      ctx.fillStyle = plain;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 2;
      roundRect(ctx, pad / 2, pad / 2, W - pad, H - pad, 36);
      ctx.stroke();
    }

    // Badge pill, top left
    var badge = (cfg.badge || "").toUpperCase();
    if (badge) {
      ctx.font = "700 30px " + FONT;
      var textWidth = ctx.measureText(badge).width;
      var bh = 64;
      var bw = textWidth + 64;
      ctx.fillStyle = accent;
      roundRect(ctx, pad, pad, bw, bh, bh / 2);
      ctx.fill();
      ctx.fillStyle = "#06120a";
      ctx.textBaseline = "middle";
      ctx.fillText(badge, pad + 32, pad + bh / 2 + 1);
      ctx.textBaseline = "alphabetic";
    }

    // Footer first, so the caption knows how much room is left.
    var footerText = (cfg.footer || "").replace(/^━+\n?/m, "").trim();
    var footerBottom = H - pad;
    var footerTop = footerBottom;
    if (footerText) {
      var footerFit = fitFont(
        ctx,
        footerText,
        { width: W - pad * 2, height: H * 0.26 },
        { max: 30, min: 18, weight: "500", lineHeight: 1.4 }
      );
      var footerHeight = footerFit.lines.length * footerFit.fontSize * 1.4;
      footerTop = footerBottom - footerHeight;
      ctx.font = "500 " + footerFit.fontSize + "px " + FONT;
      ctx.fillStyle = "rgba(255,255,255,0.82)";
      drawLines(ctx, footerFit.lines, pad, footerTop + footerFit.fontSize, footerFit.fontSize, 1.4);

      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(pad, footerTop - 34);
      ctx.lineTo(pad + 120, footerTop - 34);
      ctx.stroke();
    }

    // Caption, growing upward from just above the footer.
    var captionText = (cfg.caption || "").trim();
    if (captionText) {
      var available = { width: W - pad * 2, height: footerTop - pad * 2 - 150 };
      var fit = fitFont(ctx, captionText, available, {
        max: 52, min: 22, weight: "600", lineHeight: 1.35
      });
      var captionHeight = fit.lines.length * fit.fontSize * 1.35;
      var start = (footerText ? footerTop - 70 : footerBottom) - captionHeight;
      ctx.font = "600 " + fit.fontSize + "px " + FONT;
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "rgba(0,0,0,0.65)";
      ctx.shadowBlur = 14;
      drawLines(ctx, fit.lines, pad, start + fit.fontSize, fit.fontSize, 1.35);
      ctx.shadowBlur = 0;
    }

    return canvas;
  }

  var api = {
    drawPoster: drawPoster,
    wrapText: wrapText,
    fitFont: fitFont,
    SIZE: SIZE
  };

  if (typeof module === "object" && module.exports) {
    module.exports = api;
  } else {
    global.GenHup = global.GenHup || {};
    global.GenHup.poster = api;
  }
})(typeof window !== "undefined" ? window : globalThis);

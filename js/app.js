import { GlyphSolver } from "./solver.js";

const STORAGE_KEY = "rosetta_glyph_usage";
let dictionary = null;
let solver = null;
let atomByGlyph = new Map();
let usageCounts = loadUsageCounts();
let sequence = [];

const sequenceBar = document.getElementById("sequence-bar");
const resultsContainer = document.getElementById("results-container");
const glyphGrid = document.getElementById("glyph-grid");
const btnBackspace = document.getElementById("btn-backspace");
const btnClear = document.getElementById("btn-clear");

async function init() {
  try {
    const res = await fetch("data/dictionary.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    dictionary = await res.json();
    solver = new GlyphSolver(dictionary);

    for (const a of dictionary.atoms) {
      if (!atomByGlyph.has(a.glyph)) {
        atomByGlyph.set(a.glyph, a);
      }
    }

    renderGlyphGrid();
    renderSequence();
  } catch (err) {
    resultsContainer.innerHTML = `<p class="empty-state">Failed to load dictionary: ${err.message}</p>`;
  }
}

function loadUsageCounts() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveUsageCounts() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(usageCounts));
  } catch {
    // Ignore storage quota errors
  }
}

function renderGlyphGrid() {
  glyphGrid.innerHTML = "";
  const sortedAtoms = [...dictionary.atoms].sort((a, b) => {
    const uDiff = (usageCounts[b.glyph] || 0) - (usageCounts[a.glyph] || 0);
    if (uDiff !== 0) return uDiff;
    return (b.frequency || 0) - (a.frequency || 0);
  });

  for (const atom of sortedAtoms) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "glyph-btn";
    btn.title = `${atom.atom} — ${atom.meaning}`;
    btn.innerHTML = `
      <span class="glyph-char">${escapeHtml(atom.glyph)}</span>
      <span class="glyph-atom">${escapeHtml(atom.atom || atom.meaning)}</span>
    `;
    btn.addEventListener("click", () => {
      sequence.push(atom.glyph);
      usageCounts[atom.glyph] = (usageCounts[atom.glyph] || 0) + 1;
      saveUsageCounts();
      onSequenceChanged();
    });
    glyphGrid.appendChild(btn);
  }
}

function renderSequence() {
  sequenceBar.innerHTML = "";
  if (sequence.length === 0) {
    sequenceBar.innerHTML = `<span class="placeholder">Tap glyphs below to build a string…</span>`;
    return;
  }

  sequence.forEach((g, idx) => {
    const atom = atomByGlyph.get(g);
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "seq-chip";
    chip.title = "Tap to remove";
    chip.innerHTML = `
      <span>${escapeHtml(g)}</span>
      <span class="seq-chip-label">${escapeHtml(atom ? atom.atom : "")}</span>
    `;
    chip.addEventListener("click", () => {
      sequence.splice(idx, 1);
      onSequenceChanged();
    });
    sequenceBar.appendChild(chip);
  });

  sequenceBar.scrollLeft = sequenceBar.scrollWidth;
}

function renderResults() {
  if (sequence.length === 0) {
    resultsContainer.innerHTML = `<p class="empty-state">Enter a glyph sequence to see word segmentations and translations.</p>`;
    return;
  }

  const inputStr = sequence.join("");
  const parses = solver.solve(inputStr, 15);

  if (parses.length === 0) {
    resultsContainer.innerHTML = `<p class="empty-state">No valid word segmentation found for <code>${escapeHtml(inputStr)}</code>.</p>`;
    return;
  }

  resultsContainer.innerHTML = "";
  parses.forEach((parse, idx) => {
    const card = document.createElement("div");
    card.className = "parse-card";

    const label =
      parse.partialCount === 0
        ? "Exact match"
        : parse.partialCount === 1
          ? "1 partial word"
          : "2 partial words";

    const header = document.createElement("div");
    header.className = "parse-header";
    header.innerHTML = `<span>Option ${idx + 1}</span><span>${label}</span>`;
    card.appendChild(header);

    const row = document.createElement("div");
    row.className = "segments-row";

    for (const seg of parse.segments) {
      const pill = document.createElement("div");
      pill.className = `segment-pill${seg.type !== "exact" ? " partial" : ""}`;

      if (seg.type === "exact") {
        const meanings = seg.entries.map((e) => e.meaning).join(" / ");
        const sub = seg.entries[0]?.subwords || "";
        pill.innerHTML = `
          <span class="seg-glyphs">${escapeHtml(seg.text)}</span>
          <span class="seg-meaning">${escapeHtml(meanings)}</span>
          ${sub ? `<span class="seg-meta">${escapeHtml(sub)}</span>` : ""}
        `;
      } else {
        const tag = seg.type === "partial_start" ? "Partial start" : "Partial end";
        const preview = seg.candidates
          .slice(0, 3)
          .map((c) => `${c.word} (${c.entries.map((e) => e.meaning).join("/")})`)
          .join(", ");
        const more = seg.totalCandidates > 3 ? ` +${seg.totalCandidates - 3} more` : "";
        pill.innerHTML = `
          <span class="seg-glyphs">${escapeHtml(seg.text)}</span>
          <span class="seg-meaning">${tag}</span>
          <span class="seg-meta">${escapeHtml(preview + more)}</span>
        `;
      }
      row.appendChild(pill);
    }

    card.appendChild(row);
    resultsContainer.appendChild(card);
  });
}

function onSequenceChanged() {
  renderSequence();
  renderResults();
}

btnBackspace.addEventListener("click", () => {
  if (sequence.length > 0) {
    sequence.pop();
    onSequenceChanged();
  }
});

btnClear.addEventListener("click", () => {
  if (sequence.length > 0) {
    sequence = [];
    onSequenceChanged();
    renderGlyphGrid();
  }
});

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

init();

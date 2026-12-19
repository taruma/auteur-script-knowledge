---
type: article-draft
title: "Deck Section 03: AI Co-Writer Plan, Write, Audit, & Skills"
date: "2026-12-17"
status: draft
---

<!-- .slide: class="divider" -->
<div class="eyebrow">SESI 3 • 00:45 - 01:10</div>

## AI Co-Writer (`Plan · Write · Audit`) & Skills `0.4.0-k11`

<p class="lead">Setup BYOK, <code>AiBriefModal</code>, 3 mode kerja terkontrol, dan transparansi <code>Context Inspector</code>.</p>

---

<div class="eyebrow">SESI 3 • KONFIGURASI & BAHAN</div>

## Setup BYOK & `AiBriefModal`

<div class="demo-bar"><strong>[LIVE DEMO]</strong> Buka <em>AI Settings</em> (BYOK key &amp; pilihan model), lalu buka <code>AiBriefModal</code> berisi aset <code>Mark</code>, <code>Robert</code>, <code>Headland Set</code>, dan <code>Prior Scene Audio</code>.</div>

<div class="cols-2">
  <div>
    <h4>AI Settings (BYOK &amp; Privasi Browser)</h4>
    <ul>
      <li>Simpan beberapa key bernama di <code>localStorage</code> atau mode <strong><code>Session only</code></strong> (<code>sessionStorage</code>).</li>
      <li>Pisahkan key <strong>Chat / Export / Uploads</strong> dari <strong>Quick Scan</strong>.</li>
      <li>Pilih model Gemini 4 (<em>Hydrogen</em>, <em>Neon</em>, <em>Carbon</em>), <em>Thinking</em> (<code>Low</code>/<code>Medium</code>/<code>High</code>), dan pantau estimasi biaya USD.</li>
    </ul>
  </div>
  <div>
    <h4><code>Scene Brief &amp; References</code> (4 Jalur Aset)</h4>
    <ol>
      <li><strong>Local Image / Text:</strong> Optimasi + <em>hash</em> SHA-256 + simpan opsional ke <strong>Asset Library</strong>.</li>
      <li><strong>Gemini Files API (<code>&lt;= 2 GB</code>, <code>48h</code>):</strong> Untuk video tes atau audio referensi (<code>Prior Scene Audio</code>).</li>
      <li><strong>YouTube URL:</strong> Lampiran cepat (<code>Static</code> vs <code>Agentic</code>).</li>
      <li><strong>Text-only Handle</strong> + <em>Format &amp; Specs</em> + <em>Subtext</em>.</li>
    </ol>
  </div>
</div>

Note:
Ideas to Talk About:
- BYOK di AiSettingsModal: localStorage vs Session only (sessionStorage), pisahkan key Chat/Export/Uploads dengan Quick Scan, 3 model Gemini 4 (Hydrogen, Neon, Carbon), Thinking level, dan Session Cost badge.
- AiBriefModal: menempel di semua mode (Plan, Write, Audit) dan bisa di-toggle On/Off (Brief · Off).
- 4 jenis masukan: Local Image/Text (SHA-256 dedup + Asset Library opt-in), Gemini Files API (video/audio/PDF up to 2 GB, 48 jam), YouTube URL (Static vs Agentic), dan Text-only handles.
- Efisiensi cache: lampiran dikirim sekali di awal thread lewat previous_interaction_id + 3-Zone Prompt Caching.

Questions Answered:
- Di mana API key disimpan dan seberapa aman privasinya?
- Bagaimana cara mengunggah gambar karakter, set, audio, atau video tes tanpa membuat prompt berulang dan boros token?
- Bisakah aset referensi yang sama dipakai ulang di beberapa skrip berbeda?

---

<div class="eyebrow">SESI 3 • LIVE DEMO 5</div>

## 3-Mode Loop: `Plan` -> `Write` -> `Audit`

<div class="demo-bar"><strong>[LIVE DEMO]</strong> Demo <em>stepped <code>ask_question</code></em> di <code>Plan</code> -&gt; <code>Proceed to Write</code> -&gt; <em>Hover-to-Diff Patch Card</em> di <code>Write</code> -&gt; <code>Quick Scan</code> &amp; <em>5-Lens Audit</em>.</div>

<p class="lead">Prinsip inti: <strong>Suggestions-First &amp; Zero Direct Mutation</strong>—AI tidak pernah menimpa naskah langsung; setiap usulan hadir sebagai kartu tinjauan dengan <em>auto-snapshot</em>.</p>

1. **Mode `Plan` (*Read-Only*):** Diskusi struktur sebelum menulis. AI memicu **`ask_question`** bertahap saat ada ambiguitas cerita, lalu **`Proceed to Write ->`** mengeksekusi rencana di *thread* yang sama.
2. **Mode `Write` (*Patch-First*):** Pemilih **Target Scope** (`Whole Script`, `Staging`, `Execution`), patch bedah `propose_script_patch` (`S#`/`MB#`), dan **Hover-to-Diff** merah/hijau sebelum klik `Apply`.
3. **Mode `Audit` (`Quick Scan` + 5 Lenses):** **`Quick Scan`** (~400ms, `15` aturan semantik -> indikator `Live` -> **`Deep Audit Selected`**) + **`Deep Audit`** berbasis *5 Lenses Script Supervisor*.

Note:
Ideas to Talk About:
- Suggestions-First & Zero Direct Mutation: AI tidak pernah langsung mengubah rawText; selalu melewati Zod + Linter lalu jadi kartu (Apply, Fork & Apply, Dismiss) + auto-snapshot sebelum/sesudah Apply + undo Cmd/Ctrl+Z.
- Plan: read-only, stepped ask_question, lalu 1-klik Proceed to Write.
- Write: Target Scope selector (Whole Script / Staging / Execution), patch bedah via propose_script_patch, dan Hover-to-Diff preview.
- Audit: Quick Scan (Decisions API, 15 aturan semantik, indikator per S#, 1-klik eskalasi Deep Audit Selected) dan Deep Audit 5 Lenses (Spatial & Optics, Temporal/Pacing/Wear, Props & Inventory, Acoustics & Voice, Blocks & Grammar).
- AI Chat History tersimpan lokal di IndexedDB (bisa Fork ke skrip lain) + Usage Dashboard (token & cache hit rate).

Questions Answered:
- Kenapa AI di ScriptFlow dipisah menjadi Plan, Write, dan Audit, bukan satu chat biasa?
- Bagaimana memastikan AI tidak merusak bagian naskah yang sudah bagus saat merevisi satu baris?
- Apa bedanya Deterministic Linter, Quick Scan, dan Deep Audit 5 Lensa?

---

<div class="eyebrow">SESI 3 • TRANSPARANSI KONTEKS</div>

## `Context Inspector` & On-Demand Skills (`0.4.0-k11`)

<div class="demo-bar"><strong>[LIVE DEMO]</strong> Buka <code>AiContextInspectorModal</code> -&gt; <code>Foundational Craft</code>, <code>SkillsManagerTab</code> (<code>12</code> skills), <code>Function Tools</code>, <code>Live Preview</code>, &amp; <code>AgentContextImportDialog</code>.</div>

<div class="cols-2">
  <div>
    <h4>4 Tab di <code>Context Inspector</code></h4>
    <ol>
      <li><strong><code>Foundational Craft</code>:</strong> Aturan inti yang selalu aktif.</li>
      <li><strong><code>Skills &amp; Extensions</code> (<code>12</code> Built-In):</strong> Mode <em>On-Demand</em> via <code>load_auteur_skill</code> (termasuk skill ke-12 <strong><code>scene_continuation</code></strong>); bisa di-<strong>Pin</strong>, <strong>Mute</strong>, atau tambah kustom.</li>
      <li><strong><code>Function Tools</code>:</strong> 7 tool lokal &amp; status <em>focus gating</em>.</li>
      <li><strong><code>Live Prompt Preview</code>:</strong> Pratinjau <em>System Instruction</em> sebelum kirim.</li>
    </ol>
  </div>
  <div>
    <h4>Interoperabilitas (<code>AgentContextImportDialog</code>)</h4>
    <ul>
      <li>Paket konteks terstruktur dari agen eksternal (seperti Antigravity atau Claude) dapat diimpor langsung ke ScriptFlow.</li>
      <li>Menjaga konteks tetap ramping agar model tidak terbebani aturan yang tidak relevan dengan adegan saat ini.</li>
    </ul>
  </div>
</div>

Note:
Ideas to Talk About:
- Transparansi penuh lewat Context Inspector: Foundational Craft, Skills & Extensions (12 built-in On-Demand skills + custom skills; Pin/Mute; scene_continuation lahir dari Incompleteness), Function Tools (7 tools dengan status Cached · Gated in <Focus>), dan Live Prompt Preview.
- Sistem On-Demand Skills mencegah model kewalahan membaca seluruh buku panduan sekaligus.
- AgentContextImportDialog untuk mengimpor konteks diskusi dari agen eksternal ke dalam ScriptFlow.

Questions Answered:
- Dari mana AI di ScriptFlow memahami aturan Auteur Script terbaru (0.4.0-k11)?
- Mengapa model AI tidak kebingungan oleh instruksi yang terlalu panjang?
- Bisakah saya mematikan aturan tertentu, menambah aturan pribadi, atau mengimpor konteks diskusi dari luar ScriptFlow?

---
type: article-draft
title: "Deck Section 05: Prompt Export Studio, Auteur Script Skill, & Backup"
date: "2026-12-17"
status: draft
---

<!-- .slide: class="divider" -->
<div class="eyebrow">SESI 5 • 01:35 - 01:50</div>

## Prompt Export Studio, Agent CLI, & Ekosistem Terbuka

<p class="lead">Kompilasi prompt lintas model di <code>Export</code> View, CLI di luar browser, dan kebiasaan backup lokal.</p>

---

<div class="eyebrow">SESI 5 • LIVE DEMO 6</div>

## 3-Column Prompt Export Studio (`Export` View)

<div class="demo-bar"><strong>[LIVE DEMO]</strong> Buka tab <code>Export</code> pada <code>Part 2</code> atau <code>Part 3</code>; bandingkan preset <code>Rules</code>, pantau telemetri <code>Raw</code>/<code>Markdown</code>, dan lihat <code>AI Rewrite</code> + <code>History</code>.</div>

- **Kolom Kiri — `Rules` (`0` Token):** Preset `Split by Type`, `Shot List`, `Chronological`, `5` grup kustomisasi (urutan blok, `Seq N:`, format tag, lookbook, `(no subtitles)`), serta *Saved Recipes* & `.json` Pack.
- **Kolom Tengah — Middle Stage:** Tab `Rule-Based` (`Raw` yang bisa diedit akhir + `Reset edits` vs `Markdown`), telemetri **`chars` / `words` / `~tokens` / `shots`**, ekspor `.txt` atau salin *tagless*.
- **Kolom Kanan — `AI Rewrite` (*BYOK*):** Preset **`Brief`** (`3` paragraf prosa), **`Refine`**, **`Prose`**, plus **Prompt Export History** hingga `100` riwayat untuk dibandingkan & dipin.

Note:
Ideas to Talk About:
- Mengapa Export dipisah jadi studio 3 kolom: generator video berbeda (Seedance, Kling, Veo, Runway) menyukai format input yang berbeda, sementara satu blueprint ScriptFlow tidak perlu diubah aslinya.
- Kolom kiri (Rules Sidebar, deterministik 0 token): preset Split by Type, Shot List, Chronological, 5 grup aturan kustom, Saved Recipes, dan Export/Import .json Pack.
- Kolom tengah (Middle Stage): Raw (bisa diedit akhir + Reset edits) vs Markdown, telemetri chars/words/~tokens/shots, unduh .txt, salin tagless.
- Kolom kanan (AI Rewrite opsional BYOK): Brief (3 paragraf prosa orang pertama), Refine, Prose + preset kustom + Prompt Export History (hingga 100 riwayat).

Questions Answered:
- Apakah Auteur Script harus di-copy-paste mentah-mentah beserta tag [ACT]/[CAM] ke generator video?
- Bagaimana mengubah satu blueprint menjadi Shot List terstruktur atau prosa 3 paragraf (Brief)?
- Bagaimana memantau perkiraan panjang karakter/token sebelum pindah ke platform video?

---

<div class="eyebrow">SESI 5 • EKOSISTEM TERBUKA</div>

## Di Luar Browser: Menggunakan Auteur Script Skill, CLI, &amp; Backup

<div class="demo-bar"><strong>[LIVE DEMO]</strong> Tunjukkan cara menggunakan Auteur Script skill (<code>.agents/skills/auteur-script/</code>) untuk membaca, meng-lint, dan menyunting skrip langsung di ruang kerja agen.</div>

<div class="cols-2">
  <div>
    <h4><code>.agents/skills/auteur-script/</code> &amp; <code>auteur-cli.mjs</code></h4>
    <ul>
      <li>Skill mandiri (<code>v0.4.0-k11</code>) di repo <code>ScriptFlow</code> untuk memakai standar Auteur Script bersama AI coding/writing agent.</li>
      <li><strong>Zero-Dependency Node CLI:</strong></li>
    </ul>
    <pre><code class="language-bash">node .agents/skills/auteur-script/scripts/auteur-cli.mjs inspect script.txt
node .agents/skills/auteur-script/scripts/auteur-cli.mjs lint script.txt
node .agents/skills/auteur-script/scripts/auteur-cli.mjs tagless script.txt</code></pre>
  </div>
  <div>
    <h4>Kebiasaan Wajib: <code>File ▾ -&gt; Backup All Scripts</code></h4>
    <ul>
      <li>Karena ScriptFlow berjalan 100% lokal di browser (<code>IndexedDB</code>), membersihkan cache/data browser dapat menghapus draf lokal.</li>
      <li>Biasakan mengekspor arsip <strong><code>.json</code> Backup</strong> seluruh naskah, <em>snapshots</em>, dan riwayat sesi AI secara berkala.</li>
    </ul>
  </div>
</div>

Note:
Ideas to Talk About:
- Portabilitas ke lingkungan terminal dan coding agent lewat .agents/skills/auteur-script/ (v0.4.0-k11) yang dibundel di repo ScriptFlow.
- Zero-dependency Node CLI (auteur-cli.mjs): inspect, lint, slice, patch, dan tagless langsung dari terminal.
- Kebiasaan penyelamat data lokal: File -> Backup All Scripts menghasilkan arsip .json portabel dari IndexedDB (plus backup riwayat AI di modal History).

Questions Answered:
- Bisakah standar dan linter Auteur Script dijalankan bersama coding/writing agent di terminal atau IDE?
- Bagaimana cara mem-backup seluruh pekerjaan di ScriptFlow agar aman saat ganti perangkat atau hapus cache browser?

---
type: article-draft
title: "Deck Section 02: ScriptFlow 5 Workspace Views"
date: "2026-12-17"
status: draft
---

<!-- .slide: class="divider" -->
<div class="eyebrow">SESI 2 • 00:20 - 00:45</div>

## Memahami & Memodifikasi Adegan di 5 Workspace Views

<p class="lead">Demo langsung <code>Live</code>, <code>Graph</code>, <code>Timeline</code>, <code>Source</code>, serta pengaman <em>Library</em>, <em>Snapshots</em>, dan <em>Lineage Map</em>.</p>

---

<div class="eyebrow">SESI 2 • LIVE DEMO 1</div>

## `Live` View: 40/60 Split & Deterministic Linter

<div class="demo-bar"><strong>[LIVE DEMO]</strong> Buka <code>Incompleteness Part 2</code> di <code>Live</code> View; pecah Sub-State dengan <code>-&gt;</code>, geser beat, dan picu margin <code>DiagnosticDot</code>.</div>

<div class="cols-2">
  <div>
    <h4>Penyuntingan Modular (40/60 Split)</h4>
    <ul>
      <li><strong>Kiri (Staging):</strong> Kartu <code>[INTENT]</code>, <code>[REFERENCES]</code>, <code>[LOGIC]</code>, <code>[AESTHETIC]</code>, <code>[OPENING]</code> (bisa di-<em>collapse</em>).</li>
      <li><strong>Kanan (Execution):</strong> Tekan <code>-&gt;</code> atau <code>Enter</code> untuk memecah kartu berjenjang (<code>[CAM]</code>, <code>[ACT]</code>, dialog, <code>&lt;foley&gt;</code>).</li>
      <li><strong>Geser Cepat:</strong> <code>Backspace</code> menggabung, <code>Alt + Up/Down</code> atau <em>drag-and-drop</em> menggeser beat, plus <em>Clause Guides</em>.</li>
    </ul>
  </div>
  <div>
    <h4>Deterministic Linter (4 Aturan Instan)</h4>
    <table>
      <thead>
        <tr>
          <th>Rule</th>
          <th>Default</th>
          <th>Yang Dicek</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><code>viewport-coordinate-purity</code></td>
          <td><code>Error</code></td>
          <td>Tolak <code>stage-left/right</code>; wajib <code>frame-*</code> / <code>screen-*</code>.</td>
        </tr>
        <tr>
          <td><code>camera-redefinition-guard</code></td>
          <td><code>Warn</code></td>
          <td>Cegah <code>[CAM 02]</code> ulang shot statis tanpa gerak / <code>CUT</code>.</td>
        </tr>
        <tr>
          <td><code>macro-state-resolution</code></td>
          <td><code>Warn</code></td>
          <td>Baris tidak boleh berhenti di <code>{dialogue}</code> saja.</td>
        </tr>
        <tr>
          <td><code>multimodal-reference-isolation</code></td>
          <td><code>Warn/Err</code></td>
          <td><code>@ref</code> sekali di Staging; terlarang di <code>[EXECUTION]</code>.</td>
        </tr>
      </tbody>
    </table>
  </div>
</div>

Note:
Ideas to Talk About:
- Rasio 40/60 Split (divider bisa digeser): Staging di kiri, Execution di kanan.
- Interaksi cepat: -> / Enter memecah kartu Sub-State, Backspace menggabung, Alt+Up/Down atau drag-and-drop memindahkan urutan beat (mis. menyelipkan [ACT] Mark drops his gaze, swallows sebelum dialog), Clause Guides sebagai pengingat pemula.
- 4 aturan Deterministic Linter real-time di margin DiagnosticDot dan counter bar atas, plus pengaturannya di Settings -> Supervisor rules (Off / Warn / Error).

Questions Answered:
- Bagaimana cara memodifikasi urutan aksi dan dialog di Live View tanpa menulis ulang sintaks manual?
- Kesalahan kontinuitas apa yang otomatis dicegah ScriptFlow setiap kali mengetik?
- Bisakah aturan Linter disesuaikan saat ingin bereksperimen bebas?

---

<div class="eyebrow">SESI 2 • LIVE DEMO 2</div>

## `Graph` View: Shot Chambers & `RECALL` Arcs

<div class="demo-bar"><strong>[LIVE DEMO]</strong> Buka tab <code>Graph</code> pada <code>Part 2</code> atau <code>Part 0</code>; klik node karakter dan token <code>LNY1</code> untuk membuka <em>Object Inspector</em>.</div>

<div class="cols-2">
  <div>
    <h4>Kolom Kiri — Staging &amp; Bindings</h4>
    <ul>
      <li>Node karakter (<code>Mark</code>, <code>Robert</code>), referensi (<code>@image1..6</code>, <code>@audio1</code>), dan token <code>[AESTHETIC]</code> (<code>LNY1</code> di <code>Part 3</code>).</li>
      <li><strong>Object &amp; Character Inspector:</strong> Klik node untuk melihat di baris <code>S#</code> mana saja entitas tersebut terikat.</li>
    </ul>
  </div>
  <div>
    <h4>Kanan — Shot Chambers &amp; <code>RECALL</code> Arcs</h4>
    <ul>
      <li><strong>Shot Chambers:</strong> Tiap Macro-State otomatis masuk ke kelompok kamera aktif (<code>[CAM 01]</code>..<code>[CAM 04]</code>).</li>
      <li><strong><code>RECALL</code> Arcs:</strong> Garis lengkung saat adegan kembali ke kamera lama (<code>[CAM 02] -&gt; [CAM 03] -&gt; [CAM 04] -&gt; [CAM 02]</code>).</li>
      <li><strong>Sinyal Diagnostik:</strong> Terlalu banyak kamera baru tanpa <code>RECALL</code> berarti adegan rawan melompat liar.</li>
    </ul>
  </div>
</div>

Note:
Ideas to Talk About:
- Graph View adalah peta spasial read-only berbasis node (React Flow) untuk melihat arsitektur adegan dari atas.
- Kolom kiri memetakan Staging, bindings @ref, dan token properti (LNY1); Object Inspector menunjukkan baris S# mana saja yang memakai node tersebut.
- Shot Chambers mengelompokkan beat per kamera aktif; RECALL arcs memperlihatkan kembalinya kamera ke setup lama.
- Insight diagnostik: 10 kamera baru tanpa RECALL berarti adegan rawan terasa seperti montase acak.

Questions Answered:
- Bagaimana cara melihat pola pergantian kamera sebuah adegan tanpa membaca teks baris demi baris?
- Apa arti Shot Chamber dan garis RECALL, dan bagaimana keduanya membantu menjaga konsistensi ruang?

---

<div class="eyebrow">SESI 2 • LIVE DEMO 3</div>

## `Timeline` View: Pacing, Multi-`[CAM]`, & Docked Video

<div class="demo-bar"><strong>[LIVE DEMO]</strong> Buka <code>Timeline</code> pada <code>Part 2</code>; jalankan <em>playhead</em> <code>60fps</code> &amp; <em>Cue Carousel</em>; dock video tes <code>02-test-01.mp4</code>.</div>

- **Visual vs Audio Lanes:** Jalur `Camera`, `Action`, `Blocking` berhadapan dengan `Dialogue`, `Foley`, `Score` untuk mendeteksi baris yang terlalu padat dialog.
- **Multi-`[CAM]` Splitting:** Satu baris dengan lebih dari satu `[CAM]` terbelah otomatis di lane `Camera` dengan garis batas `CUT` / `RECALL` / `MOVE`.
- **Alat Bantu Ritme:** *Playhead* `60fps`, *metronome*, *cut chimes*, dan *Cue Carousel* untuk memeriksa kepadatan sebelum generate.
- **Docked Reference Video:** Tempelkan klip tes gagal (`02-test-01.mp4`) langsung di panel untuk mencocokkan detik terburu-buru dengan barisan `Dialogue`.

Note:
Ideas to Talk About:
- Timeline View menerjemahkan Execution menjadi skor waktu (Temporal Score) sebelum kredit terbakar.
- Visual Lanes (Camera, Action, Blocking) vs Audio Lanes (Dialogue, Foley, Score) memperlihatkan langsung jika dialog menumpuk tanpa napas Action/Foley.
- Multi-[CAM] Macro-State Splitting memecah baris multi-kamera dengan garis CUT/RECALL/MOVE dan menjaga Sub-State di bawah kamera pemiliknya.
- 60fps playhead, metronome, cut chimes, Cue Carousel, dan Docked Local Reference Video (membandingkan 02-test-01.mp4 langsung di samping skrip).

Questions Answered:
- Bagaimana cara tahu dialog atau aksi terlalu padat sebelum membuang kredit generasi?
- Bagaimana ScriptFlow menampilkan satu baris yang memiliki beberapa perpindahan kamera di dalamnya?
- Bagaimana cara memakai video tes yang gagal sebagai acuan perbaikan di Timeline?

---

<div class="eyebrow">SESI 2 • LIVE DEMO 4</div>

## `Source`, `Library`, `Snapshots`, & `Lineage Map`

<div class="demo-bar"><strong>[LIVE DEMO]</strong> Uji <code>Safe Symbol Rename</code> di <code>Source</code>; tekan <code>Cmd/Ctrl+K</code> untuk <code>Library</code>; buka <em>Version History</em> (<code>Snapshots</code> &amp; <code>Lineage Map</code>).</div>

<div class="cols-2">
  <div>
    <h4><code>Source</code> &amp; <code>Library</code> (<code>Cmd/Ctrl+K</code>)</h4>
    <ul>
      <li><strong>Source View:</strong> Teks murni (<em>drag-and-drop</em> <code>.txt</code>/<code>.md</code>/<code>.json</code>), <strong>Find &amp; Replace (Regex)</strong>, dan <strong>Safe Symbol Rename</strong> untuk ganti token (<code>LNY1</code>) atau <code>[CAM 03]</code> secara aman.</li>
      <li><strong>Script Library:</strong> Folder, tag, badge <strong>Inferred Scene Topology</strong>, <strong>Fork to Edit</strong>, dan <strong>Family Archive</strong>.</li>
    </ul>
  </div>
  <div>
    <h4><code>Snapshots</code> (<code>Cmd/Ctrl+S</code>) &amp; <code>Lineage Map</code></h4>
    <ul>
      <li><strong>Snapshots:</strong> Simpan <em>checkpoint</em> instan sebelum eksperimen besar (<code>02-test-01</code> -&gt; <code>part2_v2</code>); otomatis melewati duplikat jika isi tidak berubah.</li>
      <li><strong>Lineage Map:</strong> Peta silsilah visual dari mana sebuah revisi di-<em>fork</em> sehingga belasan draf tetap terlacak rapi.</li>
    </ul>
  </div>
</div>

Note:
Ideas to Talk About:
- Source View: editor teks polos dengan drag-and-drop, Find & Replace Regex, dan Safe Symbol Rename (aman ganti LNY1 atau [CAM 03] tanpa kena kata biasa).
- Local Script Library (Cmd/Ctrl+K Quick Switch): folder, tag, badge Inferred Scene Topology, Fork to Edit (termasuk 6 Example Scripts), dan Family Archive.
- Snapshots (Cmd/Ctrl+S atau tombol penghitung di bar atas; skip duplikat) dan Lineage Map untuk melacak cabang eksperimen.

Questions Answered:
- Bagaimana cara mengganti nama slot kamera atau token properti di puluhan baris sekaligus secara aman?
- Bagaimana cara melacak hubungan antara draf awal (02-test-01) dan versi perbaikan (part2_v2)?
- Bagaimana cara mengelola banyak bagian klip (Part 0-3) dalam satu proyek di browser lokal?

---
type: article-draft
title: "Deck Section 01: Why Auteur Script, Why ScriptFlow, & Example Case Study"
date: "2026-12-17"
status: draft
---

<!-- .slide: class="divider" -->
<div class="eyebrow">SESI 1 • 00:00 - 00:20</div>

## Why Auteur Script? -> Why ScriptFlow? -> *Incompleteness*

<p class="lead">Pengantar singkat 5 menit, gesekan menulis di teks polos, prinsip <em>Plain-Text-as-Truth</em>, dan pemutaran film studi kasus.</p>

---

<div class="eyebrow">SESI 1 • PENGANTAR 5 MENIT</div>

## Why Auteur Script?

<p class="lead">Memisahkan persiapan dunia (<strong>Staging</strong>) dari alur momen demi momen (<strong>Execution</strong>) agar setiap dimensi bisa diperbaiki secara terpisah.</p>

<div class="cols-2">
  <div>
    <h4>Phase 1 — Staging (S<sub>0</sub>)</h4>
    <ul>
      <li><code>[INTENT]</code> — tujuan adegan &amp; ikatan <code>@image</code> cast</li>
      <li><code>[LOGIC]</code> — poros ruang, kiri/kanan, batas suara</li>
      <li><code>[AESTHETIC]</code> — lokasi, wardrobe, props, cahaya, audio</li>
      <li><code>[OPENING]</code> — komposisi diam detik ke-0</li>
    </ul>
  </div>
  <div>
    <h4>Phase 2 — Execution (S<sub>1</sub> -&gt; S<sub>n</sub>)</h4>
    <ul>
      <li>Satu baris = satu <strong>Macro-State</strong></li>
      <li>Dipisah <code>-&gt;</code> (<em>Single-Dimension Law</em>): <code>[CAM XX]</code>, <code>[ACT]</code>, <code>Name says (tone) {line}</code>, <code>&lt;foley&gt;</code></li>
      <li>Opsional <code>(music)</code> &amp; <code>【on-screen text】</code></li>
    </ul>
  </div>
</div>

```text
[OPENING]
[CAM 01] MWS along the headland, cliff drop frame-left. Mark stands near the rock edge; Robert waits inland.

[EXECUTION]
[CAM 01] -> [ACT] Mark paces two steps and stops -> Robert says (quiet, dry) {Chasing a proof?} -> [ACT] Mark stays facing the drop
```

Note:
Ideas to Talk About:
- Masalah paragraf prompt biasa: lokasi, kostum, cahaya, gerak, dialog, dan suara campur jadi satu blok sehingga saat hasil meleset, kita tidak tahu bagian mana yang salah.
- Auteur Script v0.4.0 memisahkan Staging (dunia sebelum bergerak) vs Execution (urutan sebab-akibat per baris dengan ->).
- Karena tiap dimensi terpisah (Single-Dimension Law), mengubah satu gerak tangan atau jeda suara tidak mengganggu cahaya atau posisi awal dunia.

Questions Answered:
- Mengapa prompt deskriptif biasa sulit dipakai memperbaiki kegagalan video AI?
- Apa perbedaan fungsi Staging (Phase 1) dan Execution (Phase 2)?
- Apa sintaks minimal Auteur Script yang perlu dikenal sebelum membuka ScriptFlow?

---

<div class="eyebrow">SESI 1 • MASALAH TEKS POLOS</div>

## Why Use ScriptFlow?

<p class="lead">Auteur Script tetap portabel sebagai teks polos, tetapi mengedit langsung di Notepad memunculkan 4 gesekan nyata saat adegan tumbuh:</p>

1. **Blind Camera & Space Drift:** Di baris ke-18, mudah lupa `[CAM 02]` di baris ke-4 diarahkan ke mana atau karakter berada di sisi kiri/kanan.
2. **Pacing Guesswork:** Dialog padat terlihat ringkas di teks, tetapi saat dirender temponya terlalu terburu-buru (`02-test-01`).
3. **Typo Tag, Leak `@ref`, & Duplikasi:** Mudah salah tulis `stage-left`, membocorkan `@image1` ke `[EXECUTION]`, atau mengulang properti.
4. **Version Chaos:** Ragu bereksperimen mengedit naskah karena tidak ada riwayat versi sebelum dan sesudah perubahan.

Note:
Ideas to Talk About:
- Auteur Script memang portabel di Notepad, VS Code, atau catatan ponsel.
- Begitu adegan lewat 10-15 detik atau dipecah multi-part, empat gesekan nyata muncul: lupa koordinat kamera, salah takar ritme dialog, salah ketik tag / leak @ref / duplikasi aset, dan takut bereksperimen karena tidak ada riwayat versi.

Questions Answered:
- Jika Auteur Script cuma teks biasa, mengapa tidak cukup memakai Notepad, Google Docs, atau Notion saja?
- Masalah praktis apa yang muncul ketika adegan bertambah panjang atau dipecah menjadi beberapa klip?

---

<div class="eyebrow">SESI 1 • ARSITEKTUR TERBUKA</div>

## Prinsip ScriptFlow: *Plain-Text-as-Truth*

<p class="lead">Satu file teks Auteur Script menjadi satu-satunya sumber kebenaran yang menggerakkan 5 tampilan kerja dan lapisan pengaman lokal.</p>

- **5 Tampilan Terhubung:** `Live` (split 40/60) • `Graph` (node & kamera) • `Timeline` (ritme & video) • `Source` (teks murni) • `Export` (prompt studio)
- **Pengaman Bawaan:** *Deterministic Linter* di setiap ketikan, *Local Library* (`IndexedDB`), *Snapshots*, *Lineage Map*, dan *6 Example Scripts* siap *Fork to Edit*
- **Zero Lock-In + BYOK Opsional:** Edit di `Live` langsung memperbarui `Source`, `Graph`, dan `Timeline`; kapan saja bisa salin teks polos atau ekspor backup `.json`

Note:
Ideas to Talk About:
- Plain-Text-as-Truth: ScriptFlow bukan database tertutup; teks Auteur Script adalah satu-satunya sumber kebenaran.
- 1 teks menggerakkan 5 tampilan secara real-time: Live, Graph, Timeline, Source, dan Export.
- Ditambah lapisan pengaman lokal: Deterministic Linter, Local Library, Snapshots, Lineage Map, dan 6 Example Scripts.
- Zero lock-in: kapan pun bisa keluar membawa teks polos atau backup JSON.

Questions Answered:
- Apakah mengedit lewat tampilan visual akan mengunci naskah saya di dalam aplikasi?
- Apa saja 5 tampilan utama di ScriptFlow dan bagaimana sinkronisasi di antara semuanya?

---

<div class="eyebrow">SESI 1 • LIVE SCREENING & PETA PRODUKSI</div>

## Studi Kasus: *Incompleteness* (`01:42`)

<div class="demo-bar"><strong>[LIVE DEMO]</strong> Putar video final <em>Incompleteness</em> (<code>01:42</code>) dengan Zoom <em>"Optimize for video clip"</em> &amp; <em>"Share sound"</em> aktif.</div>

<p class="lead">Film 102 detik ini dirangkai dan dimodifikasi dari <strong>4 klip terpisah</strong> (urutan produksi: <code>Part 1 -&gt; Part 2 -&gt; Part 3 -&gt; Part 0</code>):</p>

- **Part 1 (Cliff Lip Opening):** Mark di tepi tebing, Robert turun menghampiri (*"Proofs are easy..."*).
- **Part 2 (Cliffside Confrontation):** Lanjut dari frame akhir `Part 1` + audio asli (*"'Taste...' Absurd word"*).
- **Part 3 (Uphill Return & Side-Hug):** Mundur dari tebing, jalan naik menuju observatorium (*"You'll grow into it."*).
- **Part 0 (Prequel Lead-In):** Dibuat terakhir! Adegan tanpa dialog yang menyambung tepat ke detik `00:00` milik `Part 1`.

Note:
Ideas to Talk About:
- Putar film utuh 01:42 lebih dulu agar peserta merasakan emosi, angin pantai, dan ritme dialog Mark & Robert.
- Bongkar peta 4 generasi terpisah: Part 1 (Cliff Lip), Part 2 (Cliffside Confrontation via still frame + audio), Part 3 (Uphill Return & Side-Hug), dan Part 0 (Prequel Lead-In yang dibuat belakangan).
- Jelaskan kenapa Incompleteness jadi studi kasus ideal: memaksa pemakaian staging pruning, timeline pacing, lineage branching, AI Audit, dan melahirkan pembaruan skill scene_continuation di 0.4.0-k11.

Questions Answered:
- Apakah film AI hampir 2 menit ini dibuat dari satu prompt raksasa?
- Mengapa urutan produksinya (Part 1 -> Part 2 -> Part 3 -> Part 0) tidak linear?
- Tantangan apa yang muncul saat menyambung 4 klip terpisah agar terasa satu dunia?

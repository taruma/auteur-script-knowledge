---
type: article-draft
title: "Deck Section 04: Worked Case Study & 0.4.0-k11 Iteration"
date: "2026-12-17"
status: draft
---

<!-- .slide: class="divider" -->
<div class="eyebrow">SESI 4 • 01:10 - 01:35</div>

## Studi Kasus *Incompleteness*: Dari Klip Gagal ke `0.4.0-k11`

<p class="lead">Bagaimana 4 gesekan nyata saat mengerjakan <code>Part 1</code>, <code>Part 2</code>, <code>Part 3</code>, dan <code>Part 0</code> memodifikasi skrip dan memperbarui pengetahuan ScriptFlow.</p>

---

<div class="eyebrow">SESI 4 • ITERASI PART 1</div>

## Kasus 1 (`Part 1` / `no-taste_01`): Redundansi & Jebakan `EWS`

<div class="cols-2">
  <div>
    <h4>Masalah di Draf Awal</h4>
    <ul>
      <li>Warna baju, rambut, kacamata, dan tebing diulang di <code>[INTENT]</code>, <code>[LOGIC]</code>, <code>[AESTHETIC]</code>, <code>[OPENING]</code>, sampai <code>[EXECUTION]</code>.</li>
      <li>Menulis <code>EWS</code> dengan detail wajah dan lanyard membuat model <strong>menarik kamera lebih dekat</strong> (<em>framing collapse</em>) demi merender detail kecil tersebut.</li>
    </ul>
  </div>
  <div>
    <h4>Modifikasi &amp; Aturan <code>0.4.0-k11</code></h4>
    <ul>
      <li><strong>Strict Section Ownership:</strong> Setiap blok hanya mengurus tugas tunggalnya tanpa mengulang isi <code>@image</code> atau blok lain.</li>
      <li><strong><code>EWS</code>/<code>WS</code> Scale-over-Detail:</strong> Ganti detail mikro dengan <strong>skala figur + <em>negative space</em></strong> (<em>"dwarfed by the vast unrailed headland, Mark appears as a small washed-sage figure..."</em>).</li>
    </ul>
  </div>
</div>

Note:
Ideas to Talk About:
- Kondisi awal draf Bab 1-2: banyak detail statis diulang di semua blok.
- Redundansi mengaburkan mana elemen statis vs aksi yang harus digerakkan.
- Strict Section Ownership membatasi tugas tiap blok ([INTENT], [LOGIC], [AESTHETIC], [OPENING], [EXECUTION]).
- Jebakan EWS: memasukkan detail wajah/kerah/lanyard di EWS menyebabkan model menarik kamera jadi Medium Shot; solusinya Scale-over-Detail (skala figur + negative space).

Questions Answered:
- Mengapa mengulang deskripsi baju atau wajah di [EXECUTION] memperburuk kualitas video?
- Bagaimana pembagian tugas bersih di antara blok Phase 1 Staging?
- Kenapa shot lebar (EWS/WS) sering gagal terlihat luas dan bagaimana memperbaikinya di skrip?

---

<div class="eyebrow">SESI 4 • LIVE DEMO & PERBANDINGAN KLIP</div>

## Kasus 2 (`Part 2`: `02-test-01` -> `no-taste_02`): Image + Ground-Truth Audio

<div class="demo-bar"><strong>[LIVE DEMO]</strong> Putar klip kasar <code>02-test-01.mp4</code> vs hasil jadi <code>no-taste_02.mp4</code>, lalu tampilkan perubahan ke <code>part2_v2</code> di ScriptFlow.</div>

<div class="cols-2">
  <div>
    <h4>Pola Baru: Boundary Image + Audio</h4>
    <ul>
      <li><strong>Masalah <code>@video1</code>:</strong> Melanjutkan video utuh terasa kaku dan menahan kamera memotong ke sudut baru.</li>
      <li><strong>Solusi <code>scene_continuation</code> (Mode 2):</strong> Pakai <strong>Frame Akhir (<code>@image3</code>)</strong> + <strong>Audio Asli (<code>@audio1</code>)</strong> (<em>vocal cadence &amp; coastal tone only</em>).</li>
      <li><strong>Wajib di <code>0.4.0-k11</code>:</strong> Pertahankan <strong><code>[AESTHETIC]</code> + <code>[OPENING]</code> utuh</strong> agar cahaya dan tebing tidak <em>drift</em> saat memotong ke <code>[CAM 02]</code>–<code>[CAM 04]</code>.</li>
    </ul>
  </div>
  <div>
    <h4>Memperbaiki Akting "Membaca Naskah"</h4>
    <ul>
      <li>Di <code>02-test-01</code>, dialog rapat plus <em>push-in</em> agresif terasa terburu-buru.</li>
      <li><strong>Bedah Sub-State di <code>part2_v2</code>:</strong> Hentikan <em>push-in</em>, pecah kalimat dengan <code>[ACT]</code> (<em>breath out</em>, <em>drops gaze, swallows</em>) &amp; <code>&lt;two seconds of coastal grass hissing&gt;</code>, plus tangan Robert di bahu Mark.</li>
    </ul>
  </div>
</div>

Note:
Ideas to Talk About:
- Mengganti ekstensi @video1 dengan Boundary Still Frame (@image3) + Ground-Truth Audio (@audio1) ketika frame akhir Part 1 tenang dan kita butuh kebebasan cutting multi-cam.
- Pembeda kritis 0.4.0-k11: berbeda dari ekstensi @video1, pola Image + Audio WAJIB mempertahankan [AESTHETIC] dan [OPENING] agar warna langit, cahaya sore, dan tebing tidak bergeser saat memotong ke CAM 02/03/04.
- Memperbaiki klip tes 02-test-01 yang terasa seperti "membaca naskah" lewat bedah Sub-State di Live & Timeline: matikan push-in agresif, pecah dialog "Taste..." dan "without a formula..." dengan jeda napas, swallows, <ambient pauses>, dan sentuhan bahu.

Questions Answered:
- Kapan dan mengapa lebih baik menyambung pakai Gambar Frame Terakhir + Audio Asli dibanding ekstensi Video penuh?
- Mengapa [AESTHETIC] dan [OPENING] tidak boleh dihapus pada pola Image + Audio?
- Bagaimana memodifikasi skrip di ScriptFlow ketika akting di klip tes terasa datar atau terlalu cepat?

---

<div class="eyebrow">SESI 4 • LIVE DEMO PART 3</div>

## Kasus 3 (`Part 3`: `03-test-01` -> `no-taste_03`): Copy-Paste Lock & Inline `LNY1`

<div class="demo-bar"><strong>[LIVE DEMO]</strong> Tampilkan <code>part3_v2.txt</code> di ScriptFlow dan putar klip <code>no-taste_03.mp4</code>.</div>

1. **Memutus *Reference Copy-Paste*:** Saat memotong ke `[CAM 02]` menghadap laut, model tetap memunculkan kubah observatorium dari foto set. **Fix:** Pasang `re-angle and re-pose freely` + tulis eksplisit apa yang keluar dari frame (*"the observatory out of frame behind camera"*).
2. **Label Hygiene & Inline `Props:`:** Pakai label *Proper-Noun* (`Headland Set`, `Opening Turning Frame`) agar tidak tabrakan dengan kata biasa. Untuk satu prop khusus, tulis inline sekali di `[AESTHETIC]`: `Props: worn observatory lanyard ... -> LNY1 (reference: @LANYARD)` (tanpa diulang di `Wardrobe:`).
3. **Two-Hand Accounting & Stitch Buffers:** Catat posisi **kedua tangan** saat satu tangan merapikan manset atau merangkul (*"keeping his right hand relaxed at his side"*), lalu tambah *settle line* (`S1`) & *wide buffer* (`[CAM 04]`) agar potongan klip bernapas.

Note:
Ideas to Talk About:
- Mengatasi model menjiplak sudut foto referensi (03-test-02): pagar re-angle and re-pose freely di [REFERENCES] + nyatakan eksplisit landmark yang keluar dari frame ("the observatory out of frame behind camera").
- Penamaan label Proper-Noun di [REFERENCES] agar tidak tabrakan dengan kata umum, serta pengecualian inline single-use prop LNY1 di [AESTHETIC] Props: tanpa mengulanginya di Wardrobe:.
- Two-Hand Accounting: catat kedua tangan termasuk tangan kosong saat menarik manset atau side-hug.
- Multi-Cam Stitch Buffers: baris penenang di awal (S1) dan wide buffer di akhir (CAM 04) untuk pemotongan mulus saat editing.

Questions Answered:
- Bagaimana mencegah model AI menjiplak sudut atau pose dari gambar referensi saat berpindah kamera?
- Kapan sebaiknya membuka blok [REFERENCES] vs menaruh @ref secara inline di [INTENT] atau [AESTHETIC]?
- Mengapa tangan yang menganggur tetap perlu ditulis, dan apa fungsi stitch buffer di awal/akhir klip?

---

<div class="eyebrow">SESI 4 • MODE 3 SCENE CONTINUATION</div>

## Kasus 4 (`Part 0` / `part0.txt`): Prequel Lead-In & Convergence

<p class="lead">Menyusun adegan pembuka <em>setelah</em> klip utamanya terlanjur jadi—dan menjaga <code>[EXECUTION]</code> bebas dari catatan meta.</p>

```text
[INTENT] -> [REFERENCES] (@image3 frame 00:00 Part 1, @image4/@image5 outfit cutout, @video1 akustik angin)
-> [CONTINUITY PROTOCOL] -> [AESTHETIC] -> [OPENING] -> [EXECUTION]
```

- **`[CONTINUITY PROTOCOL]`:** Mengunci posisi target akhir (`Mark frame-left`, `Robert frame-right`).
- **Bersihkan Meta-Instruksi di `[EXECUTION]`:** Hindari *"matching exact close spacing from Opening Cliff Frame"*—tuliskan geometri fisik yang terlihat di layar (*"Robert enters frame-right onto the flat turf a few paces upslope behind Mark and halts cleanly..."*).

Note:
Ideas to Talk About:
- Mengapa Part 0 dibuat paling akhir: memberi napas visual tanpa dialog (Mark sendiri di tebing, Robert keluar dari pintu observatorium) yang bermuara mulus ke detik 00:00 Part 1.
- Mode 3 scene_continuation (Prequel / Lead-In): [INTENT] -> [REFERENCES] -> [CONTINUITY PROTOCOL] -> [AESTHETIC] -> [OPENING] -> [EXECUTION].
- Aturan diegetic geometry: semua instruksi penyambungan lintas-klip dikunci di [CONTINUITY PROTOCOL], sementara 2 baris terakhir [EXECUTION] hanya menuliskan posisi fisik yang terlihat di layar (tanpa meta-instruksi).

Questions Answered:
- Bagaimana alur menyusun adegan pembuka (prequel) yang harus bermuara tepat ke frame awal klip yang sudah jadi?
- Di mana batas tempat menulis instruksi penyambungan antar-klip ([CONTINUITY PROTOCOL]) vs deskripsi aksi murni ([EXECUTION])?

---

<div class="eyebrow">SESI 4 • HASIL ITERASI INCOMPLETENESS</div>

## Rangkuman: 5 Pembaruan ScriptFlow `0.4.0-k11`

<p class="lead">Setiap gesekan di lapangan langsung dikodekan menjadi panduan <em>built-in</em> di dalam ScriptFlow.</p>

| # | Pembaruan di `0.4.0-k11` | Masalah Lapangan yang Diselesaikan |
|---|---|---|
| **1** | **Split `scene_continuation` vs `video_reference`** | Melampirkan `@video` untuk gaya/blokir tidak lagi memicu `[CONTINUITY PROTOCOL]`. |
| **2** | **Boundary Image + Ground-Truth Audio** | Pola resmi menyambung klip pakai still frame + audio dengan `[AESTHETIC]` & `[OPENING]` tetap terkunci. |
| **3** | **Multi-Cam Stitch Buffers & Geometri Diegetik** | Baris penenang di awal/akhir klip + nol catatan meta di `[EXECUTION]`. |
| **4** | **Aturan `@image` & `[REFERENCES]` Cerdas** | Cast inline di `[INTENT]`; `[REFERENCES]` khusus pagar selektif; label *Proper-Noun*; inline `Props:` (`LNY1`). |
| **5** | **`EWS` Scale, Sub-Zone, & Two-Hand Accounting** | Skala figur + *negative space*, koordinat `frame-center-left/right`, dan status kedua tangan tercatat. |

Note:
Ideas to Talk About:
- Menunjukkan bahwa ScriptFlow dan pengetahuannya bukan teori statis; setiap gesekan dari Incompleteness dikodekan ke 0.4.0-k11.
- Rangkum ke-5 poin utama secara padat: pemisahan scene_continuation vs video_reference, Boundary Image + Audio, Multi-Cam Stitch Buffers, aturan [REFERENCES] & inline LNY1, dan EWS Scale + Sub-Zones + Two-Hand Accounting.

Questions Answered:
- Pelajaran konkret apa dari produksi Incompleteness yang kini otomatis tersedia di ScriptFlow 0.4.0-k11?
- Apa perbedaan mendasar antara skill video_reference dan scene_continuation sekarang?

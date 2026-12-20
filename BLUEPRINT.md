# Blueprint: Cloud9 x JetBrains — Sky's The Limit 2026

- **Platform:** Devpost (`https://cloud9.devpost.com/`)
- **Deadline:** 13 Januari 2027, 02:00 WIB
- **Prize Pool:** $25.000 USD cash (+ GDC pass, tiket, hotel, JetBrains All Products Pack, $100 C9 store card)
  - Winner per kategori (3 kategori): **$6.000**
  - Runner-up per kategori: **$2.000**
  - Bonus *Best AI-Powered Workflow Story*: **$1.000**
- **Modal:** $0 (JetBrains WebStorm/IntelliJ Community gratis atau trial 30 hari; static demo gratis)
- **Kelayakan:** Global (WNI di Indonesia eligible, pajak lokal ditanggung pemenang)

## Strategi Pembeda (Anti-Duplikasi)
Banyak peserta kategori 2 membuat simulasi ban/pick Fearless Draft generik (`Series Planner`, `War Room`, `DraftOracle`).
Sudut kita lebih tajam dan langsung ke masalah pelatih: **C9 Fearless Pool Stress Lab** — simulator **tekanan kedalaman champion pool (pool exhaustion)** untuk seri Bo3/Bo5, bukan sekadar papan draft.
1. **Deterministic Fearless Lockout Engine (`src/engine.js`):** Melacak champion yang terkunci dari Game 1 sampai Game 5.
2. **Role Stress Score & Chokepoint Alert:** Menghitung persentase pool efektif tiap role (Top/Jungle/Mid/ADC/Support) yang tersisa untuk kedua tim, memberi peringatan merah saat suatu role tinggal `<= 2` comfort pick.
3. **Series-Aware Target Ban Advisor:** Menyarankan ban optimal berdasarkan **jumlah comfort pick lawan yang bisa dipaksa habis** di Game 3-5 (*series attrition value*).
4. **GRID-Compatible JSON Import (Sample):** Memakai format data contoh bergaya payload seri GRID (diberi label jelas *contoh ilustratif*).

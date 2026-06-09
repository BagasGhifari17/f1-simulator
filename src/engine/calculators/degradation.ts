import { Tyre } from '../../types/models';

/**
 * Mengalkulasi sisa persentase kondisi kesehatan ban (0% - 100%).
 * Penurunan kondisi dihitung secara linier berdasarkan umur ban saat ini terhadap batas absolutnya.
 * * @param tyreAge Jumlah lap yang telah ditempuh oleh ban
 * @param maxLifespan Batas maksimal teoritis umur ban sebelum hancur
 * @returns Persentase kesehatan ban dalam rentang 0 hingga 100
 */
export function calculateTyreCondition(tyreAge: number, maxLifespan: number): number {
  if (tyreAge <= 0) return 100;
  if (tyreAge >= maxLifespan) return 0;
  
  const condition = ((maxLifespan - tyreAge) / maxLifespan) * 100;
  return Math.max(0, Math.min(100, condition));
}

/**
 * Mengalkulasi penalti waktu (dalam detik) akibat degradasi karet ban.
 * Mengubah degRatePerLap menjadi koefisien skala, bukan penambah detik linier langsung,
 * agar menghasilkan penalti waktu yang realistis sesuai standar balapan Formula 1.
 * * Estimasi output penalti waktu:
 * - Awal stint: 0.1 - 0.5 detik
 * - Pertengahan stint: 0.5 - 1.5 detik
 * - Akhir stint: 1.5 - 3.0 detik
 * - Performance Cliff (>80% umur): 3.0 - 6.0+ detik
 * * @param tyreAge Jumlah lap yang telah ditempuh oleh ban
 * @param degRatePerLap Koefisien degradasi dasar dari karakteristik komponen ban (Soft: 4.5, Med: 2.2, Hard: 1.1)
 * @param maxLifespan Batas maksimal teoritis umur ban sebelum hancur (Soft: 18, Med: 30, Hard: 50)
 * @returns Penalti waktu tambahan dalam satuan detik
 */
export function calculateDegradationPenalty(
  tyreAge: number,
  degRatePerLap: number,
  maxLifespan: number
): number {
  if (tyreAge <= 0) return 0;

  // 1. Hitung rasio pemakaian ban saat ini (0.0 - 1.0)
  const lifeRatio = tyreAge / maxLifespan;

  // 2. Normalisasi Koefisien Degradasi Dasar
  const normalizedCoeff = degRatePerLap / 100;

  // 3. Akumulasi Penalti Progresif Kuadratik (Ban aus lebih lambat di awal, mulai terasa di tengah)
  const baseProgressivePenalty = normalizedCoeff * Math.pow(tyreAge, 1.4);

  // 4. Deteksi Titik Kritis (Performance Cliff) pada 80% dari Max Lifespan
  const CLIFF_THRESHOLD = 0.80;

  if (lifeRatio > CLIFF_THRESHOLD) {
    // Hitung seberapa jauh ban melewati batas aman 80% (rentang 0.0 - 1.0)
    const severityAboveCliff = (lifeRatio - CLIFF_THRESHOLD) / (1.0 - CLIFF_THRESHOLD);
    
    // Tambahan penalti cliff eksponensial tajam (Meroket hingga +4.5s mendekati umur maksimal)
    const cliffSinkingFactor = Math.pow(severityAboveCliff, 2) * 4.5;
    
    return baseProgressivePenalty + cliffSinkingFactor;
  }

  return baseProgressivePenalty;
}

/**
 * Memeriksa apakah ban telah melewati batas umur maksimal teoritis (Structural Failure).
 * Jika mengembalikan nilai true, ban dianggap tidak layak pakai dan berisiko memicu DNF/Bocor.
 * * @param tyreAge Jumlah lap yang telah ditempuh oleh ban
 * @param maxLifespan Batas maksimal teoritis umur ban sebelum hancur
 * @returns Boolean status kedaluwarsa ban
 */
export function isTyreExpired(tyreAge: number, maxLifespan: number): boolean {
  return tyreAge >= maxLifespan;
}
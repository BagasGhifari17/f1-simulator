export interface LapTimeParams {
  baseLapTime: number;
  driverPace: number;
  driverForm: number;
  teamPerformance: number;
  tyrePaceBonus: number;
  degradationPenalty: number;
  weatherPenalty: number;
  randomVariance?: number;
}

/**
 * Mengalkulasi kontribusi performa pembalap terhadap pengurangan waktu putaran.
 * Membatasi pengaruh skill driver agar realistis (Maksimal berkisar 0.8 - 1.0 detik).
 * @param pace Atribut baseline pace pembalap (1-100)
 * @param form Pengaruh momentum/performa saat ini (formModifier)
 */
export function calculateDriverPaceFactor(pace: number, form: number): number {
  const effectivePace = Math.max(0, Math.min(100, pace + form));
  // Kontribusi maksimal: 0.9s untuk pembalap dengan total performa sempurna (100)
  return (effectivePace / 100) * 0.9;
}

/**
 * Mengalkulasi kontribusi performa mobil/tim terhadap pengurangan waktu putaran.
 * Memberikan kontribusi yang sedikit lebih besar daripada skill pembalap.
 * @param teamPerformance Atribut performa sasis/mesin tim (1-100)
 */
export function calculateTeamPerformanceFactor(teamPerformance: number): number {
  const sanitizedPerformance = Math.max(0, Math.min(100, teamPerformance));
  // Kontribusi maksimal: 1.3s untuk spesifikasi mobil tercepat (100)
  return (sanitizedPerformance / 100) * 1.3;
}

/**
 * Fungsi murni (pure function) untuk mengalkulasi waktu putaran (lap time) total.
 * Memastikan selisih kombinasi terbaik vs terburuk berada di rentang realistis ~1.5 - 2.5 detik.
 * * Formula:
 * LapTime = baseLapTime - DriverPaceFactor - TeamPerformanceFactor - TyrePaceBonus + DegradationPenalty + WeatherPenalty + RandomVariance
 */
export function calculateLapTime(params: LapTimeParams): number {
  const {
    baseLapTime,
    driverPace,
    driverForm,
    teamPerformance,
    tyrePaceBonus,
    degradationPenalty,
    weatherPenalty,
    randomVariance = 0
  } = params;

  // 1. Dapatkan nilai faktor pengurang dari pembalap dan mobil
  const driverPaceFactor = calculateDriverPaceFactor(driverPace, driverForm);
  const teamPerformanceFactor = calculateTeamPerformanceFactor(teamPerformance);

  // 2. Akumulasi seluruh komponen sesuai formula inti
  const finalLapTime =
    baseLapTime -
    driverPaceFactor -
    teamPerformanceFactor -
    tyrePaceBonus +
    degradationPenalty +
    weatherPenalty +
    randomVariance;

  // Guardrail: Waktu putaran tidak boleh jatuh di bawah 50% dari baseLapTime akibat anomali input data
  return Math.max(baseLapTime * 0.5, finalLapTime);
}
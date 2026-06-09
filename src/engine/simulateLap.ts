import { Driver, Team, Track, Tyre, Weather } from '../types/models';
import { calculateTyreCondition, calculateDegradationPenalty, isTyreExpired } from './calculators/degradation';
import { calculateLapTime } from './calculators/lapTime';

export interface SimulateLapParams {
  driver: Driver;
  team: Team;
  track: Track;
  tyre: Tyre;
  weather: Weather;
  tyreAge: number;
  lapNumber: number;
}

export interface SimulateLapResult {
  lapNumber: number;
  driverId: string;
  lapTime: number;
  tyreAge: number;
  tyreCondition: number;
  degradationPenalty: number;
  tyreExpired: boolean;
}

/**
 * Mensimulasikan satu putaran (single lap) untuk satu pembalap secara terisolasi.
 * Fungsi ini bertindak sebagai orkestrator MVP yang menggabungkan kalkulator degradasi ban
 * dan kalkulator waktu putaran tanpa memutasi data input asli (pure function).
 */
export function simulateLap(params: SimulateLapParams): SimulateLapResult {
  const { driver, team, track, tyre, weather, tyreAge, lapNumber } = params;

  // STEP 1: Mengalkulasi sisa persentase kondisi ban sebelum putaran dimulai
  const tyreCondition = calculateTyreCondition(tyreAge, tyre.maxLifespan);

  // STEP 2: Mengalkulasi penalti waktu dalam detik akibat keausan karet ban
  const degradationPenalty = calculateDegradationPenalty(
    tyreAge,
    tyre.degRatePerLap,
    tyre.maxLifespan
  );

  // STEP 3: Mengambil penalti waktu statis akibat kondisi cuaca (basah/hujan)
  const weatherPenalty = weather.paceModifier;

  // STEP 4: Mengalkulasi waktu putaran final (lap time) menggunakan kompilator rumus matematika inti
  // Catatan: Random variance sengaja dipaksa 0 sesuai regulasi pengujian tanpa acak (No Randomness)
  const lapTime = calculateLapTime({
    baseLapTime: track.baseLapTime,
    driverPace: driver.pace,
    driverForm: driver.formModifier,
    teamPerformance: team.carPerformance,
    tyrePaceBonus: tyre.paceBonus,
    degradationPenalty: degradationPenalty,
    weatherPenalty: weatherPenalty,
    randomVariance: 0
  });

  // STEP 5: Menghitung umur ban baru untuk putaran berikutnya (bertambah 1 lap)
  const nextTyreAge = tyreAge + 1;

  // STEP 6: Memeriksa apakah ban sudah melewati batas maksimal struktur sebelum putaran berikutnya
  const tyreExpired = isTyreExpired(nextTyreAge, tyre.maxLifespan);

  // STEP 7: Mengembalikan objek hasil simulasi putaran secara lengkap dan terstruktur
  return {
    lapNumber: lapNumber,
    driverId: driver.id,
    lapTime: lapTime,
    tyreAge: nextTyreAge,
    tyreCondition: tyreCondition,
    degradationPenalty: degradationPenalty,
    tyreExpired: tyreExpired
  };
}
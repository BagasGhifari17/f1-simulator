import { Driver, Team, Track, Tyre, Weather } from '../types/models';
import { simulateLap } from './simulateLap';

export interface RaceClassificationEntry {
  position: number;
  driverId: string;
  driverName: string;
  teamName: string;
  lapTime: number;
}

/**
 * Menjalankan mesin klasifikasi deterministik untuk mensimulasikan satu putaran (Lap 1)
 * bagi seluruh 22 pembalap di lintasan, lalu mengurutkan hasilnya dari peringkat P1 hingga P22.
 * * Fungsi ini murni fungsional, tanpa efek samping (no side-effects), tanpa acak (no randomness),
 * dan fokus menjadi jangkar validasi awal keseimbangan statistik performa mobil dan pembalap.
 */
export function simulateRaceClassification(
  drivers: Driver[],
  teams: Team[],
  track: Track,
  tyre: Tyre,
  weather: Weather
): RaceClassificationEntry[] {
  
  // SECTION 1: Map data mentah pembalap menjadi hasil simulasi putaran individual
  const rawLapResults = drivers.map((driver) => {
    // Cari kecocokan data tim berdasarkan teamId pembalap
    const associatedTeam = teams.find((t) => t.id === driver.teamId);
    
    // Guardrail jika terjadi anomali data integritas relasi ID di database memori
    if (!associatedTeam) {
      throw new Error(`Integritas Data Gagal: Tim dengan ID '${driver.teamId}' tidak ditemukan untuk pembalap '${driver.name}'.`);
    }

    // Eksekusi fungsi sub-engine simulateLap murni dengan parameter awal (Fresh Tyres, Lap 1)
    const lapSimulation = simulateLap({
      driver,
      team: associatedTeam,
      track,
      tyre,
      weather,
      tyreAge: 0,
      lapNumber: 1
    });

    return {
      driverId: driver.id,
      driverName: driver.name,
      teamName: associatedTeam.name,
      lapTime: lapSimulation.lapTime
    };
  });

  // SECTION 2: Sortir data putaran seluruh pembalap berdasarkan lapTime terkecil (Ascending)
  // Pembalap dengan catatan waktu paling cepat otomatis berada di barisan terdepan
  const sortedResults = [...rawLapResults].sort((a, b) => a.lapTime - b.lapTime);

  // SECTION 3: Konstruksi data menjadi format entri klasifikasi resmi lengkap dengan nomor posisi (P1 -> P22)
  return sortedResults.map((entry, index) => ({
    position: index + 1, // Index array 0 bertindak sebagai P1 di lintasan
    driverId: entry.driverId,
    driverName: entry.driverName,
    teamName: entry.teamName,
    lapTime: entry.lapTime
  }));
}
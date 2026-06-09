export interface Driver {
  id: string;
  name: string;
  teamId: string;
  pace: number;              // Skala 1-100
  consistency: number;       // Mengontrol tingkat variasi acak (Random Variance)
  overtaking: number;        // Digunakan dalam Overtaking Engine vs OvertakingDifficulty
  tyreManagement: number;    // Faktor keawetan ban pembalap
  wetWeather: number;        // Performa saat kondisi lintasan basah
  experience: number;        // Pengalaman pembalap
  formModifier: number;      // V1.0.1: Mengontrol momentum musiman (misal: +8 Antonelli)
  aggression: number;        // V1.0.1: Mengontrol probabilitas manuver menyalip / risiko insiden
  
  // Future Expansion Hook: Career Mode Progression
  careerStats?: {
    marketValue: number;
    salary: number;
    contractLapsLeft: number;
  };
}

export interface Team {
  id: string;
  name: string;
  carPerformance: number;    // Skala 1-100
  reliability: number;       // Skala 1-100 (Survival rate dari DNF mekanis)
  pitStopSpeed: number;      // Efisiensi kru mekanik di pit lane
  tyreManagement: number;    // Efisiensi sasis mobil terhadap degradasi ban
  strategyQuality: number;   // V1.0.1: Kualitas keputusan AI merespons insiden/cuaca
  
  // Future Expansion Hook: Car Development / R&D
  rndBudget?: number;
  facilityLevels?: {
    aerodynamics: number;
    powertrain: number;
    durability: number;
  };
}

export interface Track {
  id: string;
  name: string;
  baseLapTime: number;          // Waktu dasar putaran dalam detik (clean air)
  trackLengthKm: number;        // V1.0.1: Berguna untuk kalkulasi visual gap & sektor
  overtakingDifficulty: number; // Skala 1-100 (Membatasi/nerf atribut Overtaking driver)
  tyreDegradation: number;      // Pengali tingkat keausan ban di trek ini
  pitLossTime: number;          // Waktu yang hilang di pit lane dalam detik (statis)
  incidentRate: number;         // Probabilitas dasar kecelakaan per lap (0.0 - 1.0)
  safetyCarSensitivity: number; // Probabilitas SC keluar jika terjadi insiden (0.0 - 1.0)
  laps: number;                 // Total lap balapan resmi
  weatherVolatility: number;    // Probabilitas perubahan cuaca di tengah balapan (1-100)
}

export interface Tyre {
  id: 'soft' | 'medium' | 'hard';
  paceBonus: number;     // Pemotongan waktu dalam detik (positif = makin cepat)
  degRatePerLap: number; // Penalti waktu yang ditambahkan per putaran
  maxLifespan: number;   // Batas teoritis umur ban sebelum hancur / bocor
}

export interface Weather {
  id: 'dry' | 'light_rain' | 'heavy_rain';
  paceModifier: number;       // Penalti waktu statis dalam detik jika hujan
  incidentMultiplier: number; // Pengali risiko insiden di trek basah
}
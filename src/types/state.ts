import { Tyre, Weather } from './models';

export interface DriverRaceState {
  driverId: string;
  teamId: string;
  currentPosition: number;
  totalRaceTime: number;   // Akumulasi total waktu balapan dalam detik
  lastLapTime: number;     // Waktu lap terakhir dalam detik
  bestLapTime: number;     // Rekor lap pribadi dalam sesi ini
  currentTyre: Tyre['id'];
  currentTyreAge: number;  // Sudah berapa lap ban ini dipakai
  tyreCondition: number;   // Persentase kesehatan ban (100.00% down to 0.00%)
  pitStopsCount: number;
  isDnf: boolean;
  dnfReason?: 'mechanical' | 'accident';
  
  // Future Expansion Hook: Technical Systems
  subSystems?: {
    ersBatteryPercent: number; // 0 - 100
    drsActiveThisLap: boolean;
    engineMode: 'strat_1' | 'strat_2' | 'strat_3';
  };
}

export interface RaceConfig {
  trackId: string;
  totalLaps: number;
  mandatoryPitStop: boolean;
  allowedTyres: Tyre['id'][];
  initialWeatherId: Weather['id'];
  
  // Future Expansion Hook: Full Season / Championship Mode
  sessionType: 'practice' | 'qualifying' | 'race';
  pointsSystemId: string;
}

export interface RaceState {
  currentLap: number;
  totalLaps: number;
  currentWeather: Weather['id'];
  safetyCarStatus: 'none' | 'safety_car' | 'vsc'; // VSC disiapkan untuk masa depan
  safetyCarLapsLeft: number;                     // Durasi sisa periode Safety Car
  drivers: Record<string, DriverRaceState>;      // Map [driverId] -> State dinamis
}

export interface DriverLapTelemetry {
  driverId: string;
  position: number;
  lapTime: number;
  tyreCondition: number;
  isDnf: boolean;
  dnfReason?: 'mechanical' | 'accident';
  pitStopExecuted: boolean;
  gapToLeader: number;    // Jarak waktu ke peringkat 1 dalam detik
  intervalToNext: number; // Jarak waktu ke mobil di depannya dalam detik
}

export interface LapResult {
  lapNumber: number;
  weather: Weather['id'];
  safetyCarStatus: RaceState['safetyCarStatus'];
  driverResults: DriverLapTelemetry[]; // Diurutkan berdasarkan posisi terdepan (P1 ke P20)
}
import { simulateRaceClassification } from "../src/engine/raceEngine";

import drivers from "../src/data/v1/drivers.json";
import teams from "../src/data/v1/teams.json";
import tracks from "../src/data/v1/tracks.json";
import tyres from "../src/data/v1/tyres.json";
import weatherData from "../src/data/v1/weather.json";

import type {
  Driver,
  Team,
  Track,
  Tyre,
  Weather,
} from "../src/types/models";

export default function Home() {
  const bahrain = tracks.find(
    (track) => track.id === "bahrain"
  ) as Track | undefined;

  const soft = tyres.find(
    (tyre) => tyre.id === "soft"
  ) as Tyre | undefined;

  const dry = weatherData.find(
    (weather) => weather.id === "dry"
  ) as Weather | undefined;

  if (!bahrain || !soft || !dry) {
    return (
      <main style={{ padding: 20 }}>
        <h1>Missing Data</h1>
      </main>
    );
  }

  const classification = simulateRaceClassification(
    drivers as Driver[],
    teams as Team[],
    bahrain,
    soft,
    dry
  );

  return (
    <main style={{ padding: 20 }}>
      <h1>🏎️ F1 Simulator</h1>

      <h2>Bahrain Classification</h2>

      <table border={1} cellPadding={8}>
        <thead>
          <tr>
            <th>Pos</th>
            <th>Driver</th>
            <th>Team</th>
            <th>Lap Time</th>
          </tr>
        </thead>

        <tbody>
          {classification.map((entry) => (
            <tr key={entry.driverId}>
              <td>P{entry.position}</td>
              <td>{entry.driverName}</td>
              <td>{entry.teamName}</td>
              <td>{entry.lapTime.toFixed(3)}s</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Raw Output</h2>

      <pre>
        {JSON.stringify(classification, null, 2)}
      </pre>
    </main>
  );
}
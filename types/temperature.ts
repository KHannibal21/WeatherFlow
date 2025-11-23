export interface TemperatureRecord {
    id: string;
    date: string; // ISO string
    morningTemp: number;
    afternoonTemp: number;
    eveningTemp: number;
    notes?: string;
  }

  export interface DailySummary {
    date: string;
    averageTemp: number;
    minTemp: number;
    maxTemp: number;
  }
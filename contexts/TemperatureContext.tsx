import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TemperatureRecord, DailySummary } from '@/types/temperature';

interface TemperatureContextType {
  records: TemperatureRecord[];
  addRecord: (record: Omit<TemperatureRecord, 'id'>) => void;
  updateRecord: (id: string, record: Partial<TemperatureRecord>) => void;
  deleteRecord: (id: string) => void;
  getDailyAverages: () => DailySummary[];
  getWeeklyForecast: () => { date: string; forecastTemp: number }[];
  getTemperatureTrend: () => 'rising' | 'falling' | 'stable';
  clearAllData: () => void;
}

const STORAGE_KEY = 'temperature_records';

const TemperatureContext = createContext<TemperatureContextType | undefined>(undefined);

export const TemperatureProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [records, setRecords] = useState<TemperatureRecord[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Загрузка данных при старте
  useEffect(() => {
    loadRecords();
  }, []);

  // Сохранение при изменении (только после загрузки)
  useEffect(() => {
    if (isLoaded) {
      saveRecords();
    }
  }, [records, isLoaded]);

  const loadRecords = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsedRecords = JSON.parse(stored);
        // Валидация данных при загрузке
        const validRecords = parsedRecords.filter((record: any) =>
          record.id &&
          record.date &&
          typeof record.morningTemp === 'number' &&
          typeof record.afternoonTemp === 'number' &&
          typeof record.eveningTemp === 'number'
        );
        setRecords(validRecords);
      }
      setIsLoaded(true);
    } catch (error) {
      console.error('Ошибка загрузки данных:', error);
      setIsLoaded(true);
    }
  };

  const saveRecords = async () => {
    if (!isLoaded) return;

    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch (error) {
      console.error('Ошибка сохранения данных:', error);
    }
  };

  const addRecord = (record: Omit<TemperatureRecord, 'id'>) => {
    // Валидация температурных значений
    const morningTemp = Math.max(-50, Math.min(60, record.morningTemp));
    const afternoonTemp = Math.max(-50, Math.min(60, record.afternoonTemp));
    const eveningTemp = Math.max(-50, Math.min(60, record.eveningTemp));

    const newRecord: TemperatureRecord = {
      ...record,
      morningTemp,
      afternoonTemp,
      eveningTemp,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    };

    setRecords(prev => {
      const newRecords = [...prev, newRecord];
      // Сортируем по дате (новые сверху)
      return newRecords.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    });
  };

  const updateRecord = (id: string, updatedRecord: Partial<TemperatureRecord>) => {
    setRecords(prev => prev.map(record =>
      record.id === id ? {
        ...record,
        ...updatedRecord,
        // Валидация обновленных значений
        ...(updatedRecord.morningTemp !== undefined && {
          morningTemp: Math.max(-50, Math.min(60, updatedRecord.morningTemp))
        }),
        ...(updatedRecord.afternoonTemp !== undefined && {
          afternoonTemp: Math.max(-50, Math.min(60, updatedRecord.afternoonTemp))
        }),
        ...(updatedRecord.eveningTemp !== undefined && {
          eveningTemp: Math.max(-50, Math.min(60, updatedRecord.eveningTemp))
        }),
      } : record
    ));
  };

  const deleteRecord = (id: string) => {
    setRecords(prev => prev.filter(record => record.id !== id));
  };

  const clearAllData = () => {
    setRecords([]);
  };

  const getDailyAverages = (): DailySummary[] => {
    if (records.length === 0) return [];

    const grouped = records.reduce((acc, record) => {
      const date = record.date.split('T')[0];
      if (!acc[date]) {
        acc[date] = [];
      }
      acc[date].push(record);
      return acc;
    }, {} as { [key: string]: TemperatureRecord[] });

    return Object.entries(grouped)
      .map(([date, dayRecords]) => {
        const temps = dayRecords.flatMap(r => [r.morningTemp, r.afternoonTemp, r.eveningTemp]);
        const averageTemp = temps.reduce((sum, temp) => sum + temp, 0) / temps.length;
        const minTemp = Math.min(...temps);
        const maxTemp = Math.max(...temps);

        return {
          date,
          averageTemp: Number(averageTemp.toFixed(1)),
          minTemp: Number(minTemp.toFixed(1)),
          maxTemp: Number(maxTemp.toFixed(1))
        };
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };

  const getWeeklyForecast = () => {
    const averages = getDailyAverages();
    if (averages.length === 0) return [];

    // Используем последнюю известную температуру (первый элемент после сортировки)
    const lastTemp = averages[0]?.averageTemp || 0;
    const trend = getTemperatureTrend();

    // Улучшенный расчет тренда с учетом большего количества данных
    let trendFactor = 0;
    if (averages.length >= 2) {
      if (trend === 'rising') {
        trendFactor = 0.3 + (0.4 * Math.min(1, averages.length / 7));
      } else if (trend === 'falling') {
        trendFactor = -0.3 - (0.4 * Math.min(1, averages.length / 7));
      }
    }

    // Более реалистичный прогноз
    return Array.from({ length: 7 }, (_, i) => {
      const daysAhead = i + 1;

      // Базовый прогноз на основе тренда
      let baseTemp = lastTemp + trendFactor * daysAhead;

      // Сезонные колебания
      const timeOfDayEffect = Math.sin((daysAhead * 0.8 + i * 0.5)) * 1.5;

      // Погрешность уменьшается с количеством данных
      const dataQuality = Math.min(1, averages.length / 7);
      const randomFactor = (Math.random() - 0.5) * (3 * (1 - dataQuality) + 1);

      const forecastTemp = Number((baseTemp + timeOfDayEffect + randomFactor).toFixed(1));

      return {
        date: new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000).toISOString(),
        forecastTemp: Math.max(-20, Math.min(50, forecastTemp))
      };
    });
  };

  const getTemperatureTrend = (): 'rising' | 'falling' | 'stable' => {
    const averages = getDailyAverages();
    if (averages.length < 2) return 'stable';

    // Берем последние 3 дня для более точного определения тренда
    const recentAverages = averages.slice(0, 3);
    if (recentAverages.length < 2) return 'stable';

    const last = recentAverages[0].averageTemp;
    const previous = recentAverages[1].averageTemp;

    // Учитываем разницу в 1°C для определения тренда
    const difference = last - previous;

    if (difference > 1) return 'rising';
    if (difference < -1) return 'falling';
    return 'stable';
  };

  return (
    <TemperatureContext.Provider value={{
      records,
      addRecord,
      updateRecord,
      deleteRecord,
      getDailyAverages,
      getWeeklyForecast,
      getTemperatureTrend,
      clearAllData,
    }}>
      {children}
    </TemperatureContext.Provider>
  );
};

export const useTemperature = () => {
  const context = useContext(TemperatureContext);
  if (context === undefined) {
    throw new Error('useTemperature must be used within a TemperatureProvider');
  }
  return context;
};
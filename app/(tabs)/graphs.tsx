import React from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { useTemperature } from '@/contexts/TemperatureContext';

export default function GraphsScreen() {
  const { getDailyAverages, records } = useTemperature();
  const dailyAverages = getDailyAverages();
  const screenWidth = Dimensions.get('window').width - 64;
  const chartHeight = 200;

  // Безопасное получение данных для графиков
  const getChartData = () => {
    const lastSevenDays = dailyAverages.slice(-7);
    return {
      labels: lastSevenDays.map(day =>
        new Date(day.date).toLocaleDateString('kk-KZ', { day: 'numeric', month: 'short' })
      ),
      datasets: [
        {
          data: lastSevenDays.map(day => day.averageTemp),
          color: () => '#007AFF',
          strokeWidth: 3,
        },
      ],
    };
  };

  const getDailyRangeData = () => {
    const lastFiveDays = dailyAverages.slice(-5);
    return {
      labels: lastFiveDays.map(day =>
        new Date(day.date).toLocaleDateString('kk-KZ', { day: 'numeric', month: 'short' })
      ),
      datasets: [
        {
          data: lastFiveDays.map(day => day.maxTemp),
          color: () => '#FF6B6B',
          strokeWidth: 3,
        },
        {
          data: lastFiveDays.map(day => day.minTemp),
          color: () => '#4ECDC4',
          strokeWidth: 3,
        },
      ],
    };
  };

  // Безопасное вычисление статистики
  const getStatistics = () => {
    if (dailyAverages.length === 0) {
      return {
        minTemp: 0,
        maxTemp: 0,
        overallAverage: 0,
        totalRecords: 0,
        totalDays: 0,
        averageRange: 0,
      };
    }

    const minTemp = Math.min(...dailyAverages.map(d => d.minTemp));
    const maxTemp = Math.max(...dailyAverages.map(d => d.maxTemp));
    const overallAverage = dailyAverages.reduce((sum, day) => sum + day.averageTemp, 0) / dailyAverages.length;
    const averageRange = dailyAverages.reduce((sum, day) => sum + (day.maxTemp - day.minTemp), 0) / dailyAverages.length;

    return {
      minTemp,
      maxTemp,
      overallAverage,
      totalRecords: records.length,
      totalDays: dailyAverages.length,
      averageRange,
    };
  };

  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 1,
    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 8,
    },
    propsForDots: {
      r: '5',
      strokeWidth: '2',
      stroke: '#ffffff',
    },
    propsForBackgroundLines: {
      strokeDasharray: '',
      strokeWidth: 1,
      stroke: '#f0f0f0',
    },
    propsForLabels: {
      fontSize: 11,
    },
  };

  const chartData = getChartData();
  const dailyRangeData = getDailyRangeData();
  const stats = getStatistics();

  if (dailyAverages.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Графиктер</Text>
        <View style={styles.placeholder}>
          <Text style={styles.placeholderIcon}>📊</Text>
          <Text style={styles.placeholderTitle}>Деректер жоқ</Text>
          <Text style={styles.placeholderText}>
            Графиктерді көру үшін алдымен температура өлшеулерін енгізіңіз
          </Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>Температура Графиктері</Text>

      {/* График средних температур */}
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Соңғы 7 күннің орташа температурасы</Text>
        <View style={styles.chartWrapper}>
          <LineChart
            data={chartData}
            width={screenWidth}
            height={chartHeight}
            chartConfig={chartConfig}
            bezier
            withVerticalLines={false}
            withHorizontalLines={true}
            withHorizontalLabels={true}
            withVerticalLabels={true}
            fromZero={false}
            style={styles.chart}
          />
        </View>
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendColor, { backgroundColor: '#007AFF' }]} />
            <Text style={styles.legendText}>Орташа температура</Text>
          </View>
        </View>
      </View>

      {/* График дневных колебаний */}
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Тәуліктік температура ауытқуы</Text>
        <Text style={styles.chartSubtitle}>
          Соңғы 5 күннің максималды және минималды температурасы
        </Text>
        <View style={styles.chartWrapper}>
          <LineChart
            data={dailyRangeData}
            width={screenWidth}
            height={chartHeight}
            chartConfig={chartConfig}
            bezier
            withVerticalLines={false}
            withHorizontalLines={true}
            withHorizontalLabels={true}
            withVerticalLabels={true}
            fromZero={false}
            style={styles.chart}
          />
        </View>
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendColor, { backgroundColor: '#FF6B6B' }]} />
            <Text style={styles.legendText}>Максималды</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendColor, { backgroundColor: '#4ECDC4' }]} />
            <Text style={styles.legendText}>Минималды</Text>
          </View>
        </View>
      </View>

      {/* Статистика */}
      <View style={styles.statsContainer}>
        <Text style={styles.statsTitle}>Статистикалық деректер</Text>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {stats.minTemp.toFixed(1)}°C
            </Text>
            <Text style={styles.statLabel}>Ең төмен температура</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {stats.maxTemp.toFixed(1)}°C
            </Text>
            <Text style={styles.statLabel}>Ең жоғары температура</Text>
          </View>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {stats.overallAverage.toFixed(1)}°C
            </Text>
            <Text style={styles.statLabel}>Жалпы орташа</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.totalRecords}</Text>
            <Text style={styles.statLabel}>Жалпы өлшеулер</Text>
          </View>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.totalDays}</Text>
            <Text style={styles.statLabel}>Күн саны</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {stats.averageRange.toFixed(1)}°C
            </Text>
            <Text style={styles.statLabel}>Орташа ауытқу</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#1a1a1a',
  },
  chartContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
    textAlign: 'center',
  },
  chartSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    textAlign: 'center',
    lineHeight: 18,
  },
  chartWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: 12,
    backgroundColor: '#ffffff',
    paddingVertical: 8,
  },
  chart: {
    borderRadius: 12,
    marginVertical: 8,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
    flexWrap: 'wrap',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
    marginVertical: 4,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 6,
  },
  legendText: {
    fontSize: 12,
    color: '#666',
  },
  statsContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 4,
    alignItems: 'center',
    minHeight: 80,
    justifyContent: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 4,
    textAlign: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    lineHeight: 14,
  },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 40,
    marginTop: 20,
  },
  placeholderIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  placeholderTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  placeholderText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
  },
});
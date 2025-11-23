import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import TemperatureInputForm from '../../components/TemperatureInputForm';
import { useTemperature } from '@/contexts/TemperatureContext';

export default function HomeScreen() {
  const { records, getDailyAverages, getTemperatureTrend } = useTemperature();
  const router = useRouter();
  const dailyAverages = getDailyAverages();
  const trend = getTemperatureTrend();

  const getTrendIcon = () => {
    switch (trend) {
      case 'rising': return '📈';
      case 'falling': return '📉';
      default: return '➡️';
    }
  };

  const getTrendText = () => {
    switch (trend) {
      case 'rising': return 'Температура көтерілуде';
      case 'falling': return 'Температура төмендеуде';
      default: return 'Температура тұрақты';
    }
  };

  // Безопасное получение последних записей
  const getRecentItems = () => {
    if (dailyAverages.length === 0) return [];

    // Берем последние 3 записи (первые в массиве после сортировки)
    return dailyAverages.slice(0, 3);
  };

  const recentItems = getRecentItems();

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Температура Күнделігі</Text>

      {/* Статистика */}
      {dailyAverages.length > 0 && (
        <View style={styles.statsContainer}>
          <Text style={styles.statsTitle}>Соңғы статистика</Text>

          <View style={styles.trendContainer}>
            <Text style={styles.trendIcon}>{getTrendIcon()}</Text>
            <Text style={styles.trendText}>{getTrendText()}</Text>
          </View>

          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{records.length}</Text>
              <Text style={styles.statLabel}>Жазбалар</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{dailyAverages.length}</Text>
              <Text style={styles.statLabel}>Күндер</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {dailyAverages[0]?.averageTemp.toFixed(1) ?? '0'}°C
              </Text>
              <Text style={styles.statLabel}>Соңғы орташа</Text>
            </View>
          </View>
        </View>
      )}

      {/* Форма ввода */}
      <TemperatureInputForm />

      {/* Быстрые действия */}
      <View style={styles.actionsContainer}>
        <Text style={styles.actionsTitle}>Жылдам әрекеттер</Text>

        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push('/(tabs)/history')}
          >
            <Text style={styles.actionButtonIcon}>📋</Text>
            <Text style={styles.actionButtonText}>Барлық жазбалар</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push('/(tabs)/graphs')}
          >
            <Text style={styles.actionButtonIcon}>📊</Text>
            <Text style={styles.actionButtonText}>Графиктерді көру</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push('/(tabs)/forecast')}
          >
            <Text style={styles.actionButtonIcon}>🔮</Text>
            <Text style={styles.actionButtonText}>Болжам алу</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Последние записи */}
      {recentItems.length > 0 && (
        <View style={styles.recentContainer}>
          <Text style={styles.recentTitle}>Соңғы өлшеулер</Text>
          {recentItems.map((day, index) => (
            <View key={index} style={styles.recentItem}>
              <View style={styles.recentDate}>
                <Text style={styles.recentDay}>
                  {new Date(day.date).toLocaleDateString('kk-KZ', { weekday: 'short' })}
                </Text>
                <Text style={styles.recentNumber}>
                  {new Date(day.date).getDate()}
                </Text>
              </View>
              <View style={styles.recentTemps}>
                <Text style={styles.recentAvg}>{day.averageTemp.toFixed(1)}°C орташа</Text>
                <Text style={styles.recentRange}>
                  {day.minTemp.toFixed(1)}°C - {day.maxTemp.toFixed(1)}°C
                </Text>
              </View>
              <View style={[
                styles.trendIndicator,
                { backgroundColor: day.averageTemp > 20 ? '#FF6B6B' : '#4ECDC4' }
              ]} />
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 20,
    color: '#1a1a1a',
  },
  statsContainer: {
    margin: 16,
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 16,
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
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
  },
  trendIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  trendText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  actionsContainer: {
    margin: 16,
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  actionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    alignItems: 'center',
    flex: 1,
    padding: 12,
  },
  actionButtonIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  actionButtonText: {
    fontSize: 12,
    textAlign: 'center',
    color: '#007AFF',
    fontWeight: '500',
  },
  recentContainer: {
    margin: 16,
    marginTop: 8,
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  recentTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  recentDate: {
    alignItems: 'center',
    marginRight: 16,
    minWidth: 50,
  },
  recentDay: {
    fontSize: 12,
    color: '#666',
    textTransform: 'uppercase',
  },
  recentNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  recentTemps: {
    flex: 1,
  },
  recentAvg: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  recentRange: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  trendIndicator: {
    width: 4,
    height: 40,
    borderRadius: 2,
  },
});
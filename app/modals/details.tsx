import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTemperature } from '@/contexts/TemperatureContext';

export default function DetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { records } = useTemperature();

  const record = records.find(r => r.id === id);

  if (!record) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Жазба табылмады</Text>
      </View>
    );
  }

  const date = new Date(record.date);
  const averageTemp = (record.morningTemp + record.afternoonTemp + record.eveningTemp) / 3;
  const tempRange = Math.max(record.morningTemp, record.afternoonTemp, record.eveningTemp) -
                   Math.min(record.morningTemp, record.afternoonTemp, record.eveningTemp);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Өлшеу Толығырақ</Text>

      {/* Кнопка закрытия */}
      <TouchableOpacity
        style={styles.closeButton}
        onPress={() => router.back()}
      >
        <Text style={styles.closeButtonText}>×</Text>
      </TouchableOpacity>

      <View style={styles.dateCard}>
        <Text style={styles.date}>
          {date.toLocaleDateString('kk-KZ', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })}
        </Text>
        <Text style={styles.time}>
          {date.toLocaleTimeString('kk-KZ', {
            hour: '2-digit',
            minute: '2-digit'
          })}
        </Text>
      </View>

      <View style={styles.tempsCard}>
        <Text style={styles.tempsTitle}>Температура өлшеулері</Text>

        <View style={styles.tempRow}>
          <View style={styles.tempItem}>
            <Text style={styles.tempTime}>Таңертең</Text>
            <Text style={styles.tempValue}>{record.morningTemp}°C</Text>
            <Text style={styles.tempTime}>сағ. 7:00</Text>
          </View>

          <View style={styles.tempItem}>
            <Text style={styles.tempTime}>Түсте</Text>
            <Text style={styles.tempValue}>{record.afternoonTemp}°C</Text>
            <Text style={styles.tempTime}>сағ. 13:00</Text>
          </View>

          <View style={styles.tempItem}>
            <Text style={styles.tempTime}>Кешке</Text>
            <Text style={styles.tempValue}>{record.eveningTemp}°C</Text>
            <Text style={styles.tempTime}>сағ. 19:00</Text>
          </View>
        </View>

        <View style={styles.averageContainer}>
          <Text style={styles.averageLabel}>Тәуліктік орташа:</Text>
          <Text style={styles.averageValue}>{averageTemp.toFixed(1)}°C</Text>
        </View>
      </View>

      {record.notes && (
        <View style={styles.notesCard}>
          <Text style={styles.notesTitle}>Ескертпелер</Text>
          <Text style={styles.notesText}>{record.notes}</Text>
        </View>
      )}

      <View style={styles.analysisCard}>
        <Text style={styles.analysisTitle}>Талдау</Text>

        <View style={styles.analysisItem}>
          <Text style={styles.analysisLabel}>Температура ауытқуы:</Text>
          <Text style={styles.analysisValue}>
            {tempRange}°C
          </Text>
        </View>

        <View style={styles.analysisItem}>
          <Text style={styles.analysisLabel}>Ең жоғары температура:</Text>
          <Text style={styles.analysisValue}>
            {Math.max(record.morningTemp, record.afternoonTemp, record.eveningTemp)}°C
          </Text>
        </View>

        <View style={styles.analysisItem}>
          <Text style={styles.analysisLabel}>Ең төмен температура:</Text>
          <Text style={styles.analysisValue}>
            {Math.min(record.morningTemp, record.afternoonTemp, record.eveningTemp)}°C
          </Text>
        </View>

        <View style={styles.analysisItem}>
          <Text style={styles.analysisLabel}>Температура тренді:</Text>
          <Text style={[
            styles.analysisValue,
            { color: record.afternoonTemp > record.morningTemp ? '#FF6B6B' : '#4ECDC4' }
          ]}>
            {record.afternoonTemp > record.morningTemp ? 'Көтерілу' : 'Төмендеу'}
          </Text>
        </View>
      </View>

      {/* Дополнительная информация */}
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>Қосымша ақпарат</Text>
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Жазба ID:</Text>
          <Text style={styles.infoValue}>{record.id}</Text>
        </View>
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Жасалған уақыты:</Text>
          <Text style={styles.infoValue}>
            {date.toLocaleString('kk-KZ')}
          </Text>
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
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  closeButtonText: {
    fontSize: 24,
    color: '#666',
    fontWeight: 'bold',
  },
  errorText: {
    fontSize: 18,
    textAlign: 'center',
    color: '#666',
    marginTop: 40,
  },
  dateCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  date: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  time: {
    fontSize: 16,
    color: '#666',
  },
  tempsCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  tempsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  tempRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  tempItem: {
    alignItems: 'center',
    flex: 1,
  },
  tempTime: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  tempValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  averageContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 16,
  },
  averageLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  averageValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF6B6B',
  },
  notesCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  notesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  notesText: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  analysisCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  analysisTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  analysisItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f8f8f8',
  },
  analysisLabel: {
    fontSize: 16,
    color: '#666',
  },
  analysisValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  infoCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f8f8f8',
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
  },
  infoValue: {
    fontSize: 14,
    color: '#333',
    fontFamily: 'monospace',
  },
});
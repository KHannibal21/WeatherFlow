import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useTemperature } from '@/contexts/TemperatureContext';

export default function HistoryScreen() {
  const { records, deleteRecord, getDailyAverages, clearAllData } = useTemperature();
  const router = useRouter();
  const dailyAverages = getDailyAverages();
  const [expandedDay, setExpandedDay] = useState<string | null>(null);

  const groupedRecords = records.reduce((acc, record) => {
    const date = record.date.split('T')[0];
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(record);
    return acc;
  }, {} as { [key: string]: typeof records });

  const handleDeleteRecord = (id: string) => {
    Alert.alert(
      'Жазбаны жою',
      'Бұл жазбаны жойғыңыз келе ме?',
      [
        { text: 'Болдырмау', style: 'cancel' },
        {
          text: 'Жою',
          style: 'destructive',
          onPress: () => deleteRecord(id)
        },
      ]
    );
  };

  const handleClearAllData = () => {
    if (records.length === 0) {
      Alert.alert('😊', 'Жойылатын деректер жоқ');
      return;
    }

    Alert.alert(
      'Барлық деректерді жою',
      `Сіз ${records.length} жазбаны жойғыңыз келе ме? Бұл әрекетті кері қайтару мүмкін емес.`,
      [
        {
          text: 'Болдырмау',
          style: 'cancel'
        },
        {
          text: `Иә, жою (${records.length})`,
          style: 'destructive',
          onPress: () => {
            clearAllData();
            setTimeout(() => {
              Alert.alert(
                '✅ Деректер жойылды',
                'Барлық температура өлшеулері сәтті жойылды',
                [{ text: 'Жақсы' }]
              );
            }, 300);
          }
        },
      ]
    );
  };

  const handleRecordPress = (record: any) => {
    router.push(`/modals/details?id=${record.id}`);
  };

  if (records.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Өлшеулер Тарихы</Text>
        <View style={styles.placeholder}>
          <Text style={styles.placeholderIcon}>📋</Text>
          <Text style={styles.placeholderTitle}>Әлі жазба жоқ</Text>
          <Text style={styles.placeholderText}>
            Температура өлшеулерінің тарихы бұл жерде көрсетіледі
          </Text>
          <TouchableOpacity
            style={styles.addFirstRecordButton}
            onPress={() => router.push('/')}
          >
            <Text style={styles.addFirstRecordText}>Алғашқы өлшеуді енгізу</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Өлшеулер Тарихы</Text>

      {/* Кнопка удалить все */}
      <TouchableOpacity
        style={styles.clearAllButton}
        onPress={handleClearAllData}
      >
        <Text style={styles.clearAllIcon}>🗑️</Text>
        <Text style={styles.clearAllText}>Барлық деректерді жою</Text>
        <View style={styles.recordCountBadge}>
          <Text style={styles.recordCountText}>{records.length}</Text>
        </View>
      </TouchableOpacity>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Жалпы статистика</Text>
        <View style={styles.summaryGrid}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{records.length}</Text>
            <Text style={styles.summaryLabel}>Жазбалар</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{Object.keys(groupedRecords).length}</Text>
            <Text style={styles.summaryLabel}>Күндер</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>
              {dailyAverages.length > 0 ?
                dailyAverages[0]?.averageTemp.toFixed(1) : '0'}°C
            </Text>
            <Text style={styles.summaryLabel}>Соңғы орташа</Text>
          </View>
        </View>
      </View>

      {Object.entries(groupedRecords)
        .sort(([dateA], [dateB]) => new Date(dateB).getTime() - new Date(dateA).getTime())
        .map(([date, dayRecords]) => {
          const dayAverage = dailyAverages.find(avg => avg.date === date);
          const isExpanded = expandedDay === date;

          return (
            <View key={date} style={styles.dayCard}>
              <TouchableOpacity
                style={styles.dayHeader}
                onPress={() => setExpandedDay(isExpanded ? null : date)}
              >
                <View style={styles.dayInfo}>
                  <Text style={styles.dayDate}>
                    {new Date(date).toLocaleDateString('kk-KZ', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </Text>
                  {dayAverage && (
                    <Text style={styles.dayAverage}>
                      Орташа: {dayAverage.averageTemp.toFixed(1)}°C
                    </Text>
                  )}
                </View>
                <Text style={styles.expandIcon}>
                  {isExpanded ? '▲' : '▼'}
                </Text>
              </TouchableOpacity>

              {isExpanded && (
                <View style={styles.recordsList}>
                  {dayRecords.map((record) => (
                    <TouchableOpacity
                      key={record.id}
                      style={styles.recordItem}
                      onPress={() => handleRecordPress(record)}
                    >
                      <View style={styles.recordMain}>
                        <View style={styles.tempRow}>
                          <Text style={styles.timeLabel}>Таң: </Text>
                          <Text style={styles.tempValue}>{record.morningTemp}°C</Text>

                          <Text style={styles.timeLabel}>Түс: </Text>
                          <Text style={styles.tempValue}>{record.afternoonTemp}°C</Text>

                          <Text style={styles.timeLabel}>Кеш: </Text>
                          <Text style={styles.tempValue}>{record.eveningTemp}°C</Text>
                        </View>

                        {record.notes && (
                          <Text style={styles.recordNotes}>{record.notes}</Text>
                        )}

                        <Text style={styles.recordTime}>
                          {new Date(record.date).toLocaleTimeString('kk-KZ', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </Text>
                      </View>

                      <TouchableOpacity
                        style={styles.deleteButton}
                        onPress={() => handleDeleteRecord(record.id)}
                      >
                        <Text style={styles.deleteButtonText}>×</Text>
                      </TouchableOpacity>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          );
        })}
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
    marginBottom: 16,
    color: '#1a1a1a',
  },
  clearAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF3B30',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    position: 'relative',
  },
  clearAllIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  clearAllText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  recordCountBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: 'white',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 2,
    borderColor: '#FF3B30',
  },
  recordCountText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FF3B30',
  },
  summaryCard: {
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
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  summaryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryItem: {
    alignItems: 'center',
    flex: 1,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  dayCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    overflow: 'hidden',
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  dayInfo: {
    flex: 1,
  },
  dayDate: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  dayAverage: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  expandIcon: {
    fontSize: 16,
    color: '#666',
    fontWeight: 'bold',
  },
  recordsList: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  recordItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f8f8f8',
  },
  recordMain: {
    flex: 1,
  },
  tempRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  timeLabel: {
    fontSize: 14,
    color: '#666',
    marginRight: 4,
  },
  tempValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginRight: 16,
  },
  recordNotes: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 4,
  },
  recordTime: {
    fontSize: 12,
    color: '#999',
  },
  deleteButton: {
    padding: 8,
    marginLeft: 8,
  },
  deleteButtonText: {
    fontSize: 20,
    color: '#FF3B30',
    fontWeight: 'bold',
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
    marginBottom: 20,
  },
  addFirstRecordButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  addFirstRecordText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
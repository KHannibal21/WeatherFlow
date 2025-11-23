import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Animated, Alert } from 'react-native';
import { useTemperature } from '../contexts/TemperatureContext';

const TemperatureInputForm: React.FC = () => {
  const { addRecord } = useTemperature();
  const [morningTemp, setMorningTemp] = useState('');
  const [afternoonTemp, setAfternoonTemp] = useState('');
  const [eveningTemp, setEveningTemp] = useState('');
  const [notes, setNotes] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const fadeAnim = useState(new Animated.Value(0))[0];

  const showSuccessMessage = () => {
    setShowSuccess(true);
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.delay(2000),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setShowSuccess(false);
    });
  };

  // Валидация температуры
  const isValidTemperature = (temp: string): boolean => {
    const num = parseFloat(temp);
    return !isNaN(num) && num >= -50 && num <= 60;
  };

  const handleSubmit = () => {
    // Проверяем, что все поля заполнены
    if (!morningTemp || !afternoonTemp || !eveningTemp) {
      Alert.alert('Қате', 'Барлық температура өрістерін толтырыңыз');
      return;
    }

    // Проверяем валидность температур
    if (!isValidTemperature(morningTemp) || !isValidTemperature(afternoonTemp) || !isValidTemperature(eveningTemp)) {
      Alert.alert('Қате', 'Температура -50°C мен 60°C аралығында болуы керек');
      return;
    }

    // Парсим температуры
    const morning = parseFloat(morningTemp);
    const afternoon = parseFloat(afternoonTemp);
    const evening = parseFloat(eveningTemp);

    addRecord({
      date: new Date().toISOString(),
      morningTemp: morning,
      afternoonTemp: afternoon,
      eveningTemp: evening,
      notes: notes.trim() || undefined,
    });

    // Очищаем форму
    setMorningTemp('');
    setAfternoonTemp('');
    setEveningTemp('');
    setNotes('');

    // Показываем сообщение об успехе
    showSuccessMessage();
  };

  // Проверка, можно ли отправить форму
  const canSubmit = morningTemp && afternoonTemp && eveningTemp &&
    isValidTemperature(morningTemp) &&
    isValidTemperature(afternoonTemp) &&
    isValidTemperature(eveningTemp);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Температураны өлшеу деректерін енгізу</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Таңертең (°C)</Text>
        <TextInput
          style={styles.input}
          value={morningTemp}
          onChangeText={setMorningTemp}
          keyboardType="numeric"
          placeholder="Мысалы: 15"
          maxLength={4}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Түсте (°C)</Text>
        <TextInput
          style={styles.input}
          value={afternoonTemp}
          onChangeText={setAfternoonTemp}
          keyboardType="numeric"
          placeholder="Мысалы: 24"
          maxLength={4}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Кешке (°C)</Text>
        <TextInput
          style={styles.input}
          value={eveningTemp}
          onChangeText={setEveningTemp}
          keyboardType="numeric"
          placeholder="Мысалы: 19"
          maxLength={4}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Ескертпелер (міндетті емес)</Text>
        <TextInput
          style={[styles.input, styles.notesInput]}
          value={notes}
          onChangeText={setNotes}
          placeholder="Ауа райы жағдайлары және т.б."
          multiline
          maxLength={200}
        />
      </View>

      <TouchableOpacity
        style={[
          styles.button,
          !canSubmit && styles.buttonDisabled
        ]}
        onPress={handleSubmit}
        disabled={!canSubmit}
      >
        <Text style={styles.buttonText}>Өлшеу деректерін сақтау</Text>
      </TouchableOpacity>

      {/* Сообщение об успешном сохранении */}
      {showSuccess && (
        <Animated.View style={[styles.successMessage, { opacity: fadeAnim }]}>
          <Text style={styles.successText}>✅ Деректер сәтті сақталды!</Text>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: 'white',
    borderRadius: 12,
    margin: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  inputGroup: {
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  notesInput: {
    height: 60,
    textAlignVertical: 'top',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  successMessage: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    alignItems: 'center',
  },
  successText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default TemperatureInputForm;
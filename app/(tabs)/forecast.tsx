import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTemperature } from '@/contexts/TemperatureContext';

export default function ForecastScreen() {
  const { getWeeklyForecast, getDailyAverages, getTemperatureTrend, records } = useTemperature();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  const forecast = getWeeklyForecast();
  const dailyAverages = getDailyAverages();
  const trend = getTemperatureTrend();

  // Улучшенная система вероятностей на основе количества данных
  const calculateDataQuality = () => {
    if (dailyAverages.length === 0) return 0;

    // Учитываем количество дней и полноту данных
    const uniqueDays = new Set(records.map(r => r.date.split('T')[0])).size;
    const daysQuality = Math.min(1, uniqueDays / 7);

    // Среднее количество записей в день
    const avgRecordsPerDay = records.length / Math.max(1, uniqueDays);
    const completenessQuality = Math.min(1, avgRecordsPerDay / 3);

    // Качество тренда (больше дней = лучше)
    const trendQuality = Math.min(1, uniqueDays / 3);

    return (daysQuality * 0.5 + completenessQuality * 0.3 + trendQuality * 0.2) * 100;
  };

  // Вероятность прогноза зависит от качества данных и дня прогноза
  const getForecastProbability = (dayIndex: number) => {
    const dataQuality = calculateDataQuality() / 100;

    // Базовые вероятности в зависимости от качества данных
    let baseProbability;
    if (dataQuality > 0.8) baseProbability = 85;
    else if (dataQuality > 0.5) baseProbability = 70;
    else if (dataQuality > 0.2) baseProbability = 55;
    else baseProbability = 40;

    // Уменьшаем вероятность с каждым днем прогноза
    return Math.max(20, baseProbability - (dayIndex * 12));
  };

  // Генерация сценариев с учетом качества данных
  const generateScenarios = () => {
    if (dailyAverages.length === 0) return [];

    const dataQuality = calculateDataQuality() / 100;
    const lastTemp = dailyAverages[0]?.averageTemp || 0;

    // Разброс температур зависит от качества данных
    const temperatureSpread = 3 * (1 - dataQuality) + 1;

    return [
      {
        type: 'optimistic' as const,
        title: 'Ыстық сценарий',
        icon: '☀️',
        description: 'Температура жоғарылауы мүмкін',
        color: '#FF6B6B',
        probability: Math.round(25 * dataQuality),
        temps: forecast.map(day => ({
          ...day,
          forecastTemp: Math.min(40, day.forecastTemp + temperatureSpread)
        }))
      },
      {
        type: 'most_likely' as const,
        title: 'Негізгі болжам',
        icon: '📊',
        description: 'Ең ықтимал даму',
        color: '#007AFF',
        probability: Math.round(60 * dataQuality),
        temps: forecast
      },
      {
        type: 'pessimistic' as const,
        title: 'Суық сценарий',
        icon: '🌧️',
        description: 'Температура төмендеуі мүмкін',
        color: '#4ECDC4',
        probability: Math.round(15 * dataQuality),
        temps: forecast.map(day => ({
          ...day,
          forecastTemp: Math.max(-10, day.forecastTemp - temperatureSpread)
        }))
      }
    ];
  };

  const getTrendData = () => {
    const dataQuality = calculateDataQuality();

    let trendText = '';
    let advice = '';

    switch (trend) {
      case 'rising':
        trendText = dataQuality > 50 ? 'Температура көтерілуде' : 'Температура көтерілуі мүмкін';
        advice = 'Жеңіл киімдер кию ұсынылады';
        break;
      case 'falling':
        trendText = dataQuality > 50 ? 'Температура төмендеуде' : 'Температура төмендеуі мүмкін';
        advice = 'Жылы киімдермен дайындалыңыз';
        break;
      default:
        trendText = dataQuality > 50 ? 'Температура тұрақты' : 'Температура тұрақты болуы мүмкін';
        advice = 'Ауа райы тұрақты, әртүрлі жағдайға дайын болыңыз';
    }

    return {
      icon: trend === 'rising' ? '📈' : trend === 'falling' ? '📉' : '➡️',
      text: trendText,
      color: trend === 'rising' ? '#FF6B6B' : trend === 'falling' ? '#4ECDC4' : '#FFD93D',
      advice
    };
  };

  const getWeatherIcon = (temp: number) => {
    if (temp >= 25) return '☀️';
    if (temp >= 20) return '⛅';
    if (temp >= 15) return '🌤️';
    if (temp >= 10) return '🌥️';
    if (temp >= 5) return '☁️';
    if (temp >= 0) return '🌨️';
    return '❄️';
  };

  const getDayName = (dateString: string, index: number) => {
    const date = new Date(dateString);

    if (index === 0) return 'Ертең';
    if (index === 1) return 'Бүрсігүні';

    const days = ['Жек', 'Дүй', 'Сей', 'Сәр', 'Бей', 'Жұм', 'Сен'];
    return days[date.getDay()];
  };

  const getDataQualityMessage = () => {
    const quality = calculateDataQuality();

    if (quality >= 80) return 'Жоғары сапалы деректер';
    if (quality >= 60) return 'Жақсы деректер';
    if (quality >= 40) return 'Орташа деректер';
    if (quality >= 20) return 'Шекті деректер';
    return 'Өте аз деректер';
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Температура Болжамы</Text>
        <View style={styles.placeholder}>
          <Text style={styles.placeholderIcon}>⏳</Text>
          <Text style={styles.placeholderTitle}>Болжамды есептеу...</Text>
          <Text style={styles.placeholderText}>
            Деректерді талдау және болжамды жасау
          </Text>
        </View>
      </View>
    );
  }

  if (dailyAverages.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Температура Болжамы</Text>
        <View style={styles.placeholder}>
          <Text style={styles.placeholderIcon}>🔮</Text>
          <Text style={styles.placeholderTitle}>Әлі деректер жоқ</Text>
          <Text style={styles.placeholderText}>
            Болжамды бастау үшін алдымен температура өлшеулерін енгізіңіз
          </Text>
          <View style={styles.dataRequirements}>
            <Text style={styles.requirementTitle}>Қаншалықты көп деректер, соңшалықты дәл болжам:</Text>
            <Text style={styles.requirementItem}>• 1 күн - негізгі тренд</Text>
            <Text style={styles.requirementItem}>• 3 күн - орташа дәлдік</Text>
            <Text style={styles.requirementItem}>• 7+ күн - жоғары дәлдік</Text>
          </View>
        </View>
      </View>
    );
  }

  const scenarios = generateScenarios();
  const dataQuality = calculateDataQuality();
  const trendData = getTrendData();

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Температура Болжамы</Text>

      {/* Информация о качестве данных */}
      <View style={styles.dataQualityCard}>
        <Text style={styles.dataQualityTitle}>Деректер сапасы</Text>
        <View style={styles.qualityInfo}>
          <View style={styles.qualityBadge}>
            <Text style={styles.qualityText}>{getDataQualityMessage()}</Text>
          </View>
          <View style={styles.qualityStats}>
            <Text style={styles.qualityStat}>{dailyAverages.length} күн</Text>
            <Text style={styles.qualityStat}>{records.length} өлшеу</Text>
            <Text style={styles.qualityStat}>{dataQuality.toFixed(0)}% сапа</Text>
          </View>
        </View>
        <Text style={styles.qualityDescription}>
          {dataQuality >= 70
            ? 'Болжамдар жоғары дәлдікке ие'
            : dataQuality >= 40
            ? 'Болжамдар орташа дәлдікке ие'
            : 'Болжамдар бағдарлама үшін ғана'
          }
        </Text>
      </View>

      {/* Тренд анализатор */}
      <View style={styles.trendAnalyzer}>
        <Text style={styles.trendTitle}>Ағымдағы тренд</Text>
        <View style={[styles.trendCard, { borderLeftColor: trendData.color }]}>
          <View style={styles.trendHeader}>
            <Text style={styles.trendIcon}>{trendData.icon}</Text>
            <View style={styles.trendTexts}>
              <Text style={styles.trendStatus}>{trendData.text}</Text>
              <Text style={styles.trendAdvice}>{trendData.advice}</Text>
            </View>
          </View>

          <View style={styles.trendStats}>
            <View style={styles.trendStat}>
              <Text style={styles.trendStatValue}>
                {dailyAverages[0]?.averageTemp.toFixed(1)}°C
              </Text>
              <Text style={styles.trendStatLabel}>Соңғы орташа</Text>
            </View>
            <View style={styles.trendStat}>
              <Text style={styles.trendStatValue}>{dailyAverages.length}</Text>
              <Text style={styles.trendStatLabel}>Талданатын күндер</Text>
            </View>
            <View style={styles.trendStat}>
              <Text style={styles.trendStatValue}>{dataQuality.toFixed(0)}%</Text>
              <Text style={styles.trendStatLabel}>Деректер сапасы</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Вероятные сценарии */}
      <View style={styles.scenariosSection}>
        <Text style={styles.scenariosTitle}>Болжам сценарийлері</Text>
        <Text style={styles.scenariosSubtitle}>
          Деректер сапасына байланысты ықтималдықтар
        </Text>

        {scenarios.map((scenario) => (
          <View key={scenario.type} style={[styles.scenarioCard, { borderLeftColor: scenario.color }]}>
            <View style={styles.scenarioHeader}>
              <View style={styles.scenarioTitle}>
                <Text style={styles.scenarioIcon}>{scenario.icon}</Text>
                <View>
                  <Text style={styles.scenarioName}>{scenario.title}</Text>
                  <Text style={styles.scenarioDescription}>{scenario.description}</Text>
                </View>
              </View>
              <View style={[styles.probabilityBadge, { backgroundColor: `${scenario.color}15` }]}>
                <Text style={[styles.probabilityText, { color: scenario.color }]}>
                  {scenario.probability}% ықтималдық
                </Text>
              </View>
            </View>

            {/* Прогноз на 3 дня для каждого сценария */}
            <View style={styles.scenarioForecast}>
              {scenario.temps.slice(0, 3).map((day: any, dayIndex: number) => (
                <View key={dayIndex} style={styles.scenarioDay}>
                  <Text style={styles.scenarioDayName}>{getDayName(day.date, dayIndex)}</Text>
                  <Text style={styles.scenarioTemp}>{day.forecastTemp.toFixed(1)}°C</Text>
                  <Text style={styles.scenarioWeather}>{getWeatherIcon(day.forecastTemp)}</Text>
                </View>
              ))}
            </View>
          </View>
        ))}
      </View>

      {/* Детальный прогноз на 7 дней */}
      <View style={styles.detailedForecast}>
        <Text style={styles.detailedTitle}>7 күндік егжей-тегжейлі болжам</Text>
        <Text style={styles.detailedSubtitle}>
          Негізгі сценарий бойынша
        </Text>

        {forecast.map((day, index) => {
          const probability = getForecastProbability(index);
          const mostLikelyScenario = scenarios.find(s => s.type === 'most_likely');
          const dayTemp = mostLikelyScenario ? mostLikelyScenario.temps[index].forecastTemp : day.forecastTemp;

          return (
            <View key={index} style={styles.detailedDay}>
              <View style={styles.detailedDayInfo}>
                <Text style={styles.detailedDayName}>{getDayName(day.date, index)}</Text>
                <Text style={styles.detailedDate}>
                  {new Date(day.date).toLocaleDateString('kk-KZ', {
                    day: 'numeric',
                    month: 'short'
                  })}
                </Text>
              </View>

              <View style={styles.detailedWeather}>
                <Text style={styles.detailedIcon}>{getWeatherIcon(dayTemp)}</Text>
                <Text style={styles.detailedTemp}>{dayTemp.toFixed(1)}°C</Text>
              </View>

              <View style={styles.detailedConfidence}>
                <Text style={[
                  styles.confidenceText,
                  { color: probability > 70 ? '#4CAF50' : probability > 50 ? '#FFA000' : '#F44336' }
                ]}>
                  {probability}%
                </Text>
                <Text style={styles.confidenceLabel}>сенімділік</Text>
              </View>
            </View>
          );
        })}
      </View>

      {/* Рекомендации по улучшению */}
      <View style={styles.improvementSection}>
        <Text style={styles.improvementTitle}>Болжамды жақсарту</Text>
        <View style={styles.improvementCard}>
          <Text style={styles.improvementIcon}>📈</Text>
          <View style={styles.improvementText}>
            <Text style={styles.improvementDescription}>
              {dataQuality < 60
                ? `Күнделікті өлшеулерді жалғастырыңыз. ${7 - dailyAverages.length} күннен кейін болжам дәлдігі айтарлықтай жақсарады.`
                : 'Жақсы жұмыс! Күнделікті өлшеулерді жалғастырып, болжамдардың дәлдігін сақтаңыз.'
              }
            </Text>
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
  dataQualityCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  dataQualityTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  qualityInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  qualityBadge: {
    backgroundColor: '#f0f8ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  qualityText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#007AFF',
  },
  qualityStats: {
    flexDirection: 'row',
  },
  qualityStat: {
    fontSize: 12,
    color: '#666',
    marginLeft: 12,
    fontWeight: '500',
  },
  qualityDescription: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  trendAnalyzer: {
    marginBottom: 20,
  },
  trendTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  trendCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  trendHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  trendIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  trendTexts: {
    flex: 1,
  },
  trendStatus: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  trendAdvice: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  trendStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 16,
  },
  trendStat: {
    alignItems: 'center',
  },
  trendStatValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 4,
  },
  trendStatLabel: {
    fontSize: 12,
    color: '#666',
  },
  scenariosSection: {
    marginBottom: 20,
  },
  scenariosTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  scenariosSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  scenarioCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  scenarioHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  scenarioTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  scenarioIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  scenarioName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  scenarioDescription: {
    fontSize: 12,
    color: '#666',
  },
  probabilityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  probabilityText: {
    fontSize: 10,
    fontWeight: '600',
  },
  scenarioForecast: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  scenarioDay: {
    alignItems: 'center',
    flex: 1,
  },
  scenarioDayName: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  scenarioTemp: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  scenarioWeather: {
    fontSize: 20,
  },
  detailedForecast: {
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
  detailedTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
    textAlign: 'center',
  },
  detailedSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    textAlign: 'center',
  },
  detailedDay: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f8f8f8',
  },
  detailedDayInfo: {
    flex: 1,
  },
  detailedDayName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  detailedDate: {
    fontSize: 14,
    color: '#666',
  },
  detailedWeather: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  detailedIcon: {
    fontSize: 24,
    marginRight: 8,
  },
  detailedTemp: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    minWidth: 50,
  },
  detailedConfidence: {
    alignItems: 'center',
    minWidth: 50,
  },
  confidenceText: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  confidenceLabel: {
    fontSize: 10,
    color: '#666',
  },
  improvementSection: {
    marginBottom: 40,
  },
  improvementTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  improvementCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  improvementIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  improvementText: {
    flex: 1,
  },
  improvementDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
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
  dataRequirements: {
    alignItems: 'flex-start',
  },
  requirementTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
    textAlign: 'center',
  },
  requirementItem: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
  },
});
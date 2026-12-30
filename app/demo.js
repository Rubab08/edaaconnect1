import { useAppTheme } from '../components/theme/ThemeManager';
import React, { useState, useEffect } from 'react';

import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Pressable,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import {
  VictoryChart,
  VictoryArea,
  VictoryAxis,
  VictoryScatter,
} from 'victory-native';

import { Defs, LinearGradient, Stop } from 'react-native-svg';

import { getRequest } from '../components/mainURL.js';
import { GET_DEMO } from '../components/EndPoints.js';

import { useTranslation } from '../components/providers/LanguageContext';
import PortfolioBottomTabs from '../components/navigation/PortfolioBottomTabs';


const Demo = ({ navigation }) => {

  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const [chartData, setChartData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // FETCH PERFORMANCE DATA

  useEffect(() => {

    const fetchPerformanceData = async () => {

      try {

        const response = await getRequest(GET_DEMO);

        console.log('---> ' + JSON.stringify(response));

        setChartData(response);
        setIsLoading(false);

      } catch (error) {

        console.error(
          'Failed to fetch performance data:',
          error
        );

        setIsLoading(false);

      }
    };

    fetchPerformanceData();

  }, []);


  return (

    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: theme.background,
      }}
    >

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingBottom: 20,
        }}
      >

        {/* HEADER */}

        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingHorizontal: 20,
            paddingTop: 20,
            paddingBottom: 10,
          }}
        >

          {/* HEADER TITLE */}

          <Text
            style={{
              color: theme.text,
              fontSize: theme.fonts.sizes.large,
              fontWeight: theme.fonts.weights.semibold,
            }}
          >
            {t('demoPortfolioPerformance')}
          </Text>


          {/* SEARCH AND NOTIFICATION ICONS */}

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >

            <Ionicons
              name="search"
              size={24}
              color={theme.text}
              style={{ marginRight: 14 }}
            />

            <Ionicons
              name="notifications-outline"
              size={24}
              color={theme.text}
            />

          </View>

        </View>


        {/* LINE CHART */}

        <View
          style={{
            paddingHorizontal: 20,
            marginTop: 30,
            alignItems: 'center',
          }}
        >

          {isLoading ? (

            // LOADING INDICATOR

            <View
              style={{
                height: 250,
                justifyContent: 'center',
              }}
            >

              <ActivityIndicator
                size="large"
                color={theme.accent}
              />

            </View>

          ) : (

            <VictoryChart
              width={380}
              height={300}
            >

              {/* GRADIENT */}

              <Defs>

                <LinearGradient
                  id="areaGradient"
                  x1="0%"
                  y1="0%"
                  x2="0%"
                  y2="100%"
                >

                  <Stop
                    offset="30%"
                    stopColor="#1f43c7"
                    stopOpacity={0.6}
                  />

                  <Stop
                    offset="100%"
                    stopColor="#1A1B41"
                    stopOpacity={0.0}
                  />

                </LinearGradient>

              </Defs>


              {/* X AXIS */}

              <VictoryAxis
                style={{
                  axis: {
                    stroke: theme.border,
                  },

                  tickLabels: {
                    fill: theme.muted,
                    fontSize: theme.fonts.sizes.small,
                    padding: 10,
                  },
                }}
              />


              {/* Y AXIS */}

              <VictoryAxis
                dependentAxis

                tickFormat={(t) => `$${t / 1000}k`}

                style={{
                  axis: {
                    stroke: theme.border,
                  },

                  tickLabels: {
                    fill: theme.muted,
                    fontSize: theme.fonts.sizes.small,
                    padding: 10,
                  },

                  grid: {
                    stroke: 'rgba(255, 255, 255, 0.07)',
                  },
                }}
              />


              {/* AREA CHART */}

              <VictoryArea
                data={chartData}

                animate={{
                  duration: 1000,
                  easing: 'exp',
                }}

                style={{
                  data: {
                    fill: 'url(#areaGradient)',
                    stroke: theme.accent,
                    strokeWidth: 3,
                  },
                }}
              />


              {/* CHART DATA POINTS */}

              <VictoryScatter
                data={chartData}
                size={4}

                style={{
                  data: {
                    fill: theme.accent,
                    stroke: theme.accent,
                    strokeWidth: 1,
                  },
                }}
              />

            </VictoryChart>

          )}

        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('CryptoList')}
          style={{
            alignSelf: 'center',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: theme.accent,
            borderRadius: 10,
            paddingHorizontal: 20,
            paddingVertical: 12,
            marginTop: 20,
          }}
        >
          <Ionicons
            name="pulse-outline"
            size={20}
            color="#FFFFFF"
            style={{ marginRight: 8 }}
          />
          <Text
            style={{
              color: '#FFFFFF',
              fontSize: 16,
              fontWeight: '600',
            }}
          >
            Live Chart
          </Text>
        </Pressable>

      </ScrollView>


      {/* BOTTOM TABS */}

      <PortfolioBottomTabs navigation={navigation} />

    </SafeAreaView>

  );
};

export default Demo;
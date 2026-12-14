import React, { useEffect } from 'react';

import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import LottieView from 'lottie-react-native';

import { useAppTheme } from '../components/theme/ThemeManager';

import { useTranslation } from '../components/providers/LanguageContext';


export default function SuccessScreen({ navigation, route }) {

  const { theme } = useAppTheme();

  const { t } = useTranslation();

  const styles = createStyles(theme);

  const {
    title = t('verificationSuccess'),
    message = t('otpVerifiedSuccessfully'),
    nextScreen = 'SetPassword',
    duration = 3000,
  } = route.params || {};


  useEffect(() => {

    const timer = setTimeout(() => {

      navigation.reset({
        index: 0,
        routes: [
          { name: nextScreen },
        ],
      });

    }, duration);


    return () => clearTimeout(timer);

  }, [navigation, nextScreen, duration]);


  return (

    <SafeAreaView style={styles.container}>

      <StatusBar
        barStyle={theme.statusBarStyle}
        backgroundColor={theme.background}
      />


      <View style={styles.content}>

        {/* LOTTIE ANIMATION */}

        <LottieView

          source={require('../assets/animation/Success.json')}

          autoPlay

          loop={false}

          speed={1}
          
          style={styles.animation}

        />


        {/* SUCCESS TITLE */}

        <Text style={styles.title}>

          {title}

        </Text>


        {/* SUCCESS MESSAGE */}

        <Text style={styles.message}>

          {message}

        </Text>

      </View>

    </SafeAreaView>

  );

}


const createStyles = (theme) => StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: theme.background,
  },

  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },

  animation: {
    width: 220,
    height: 220,
  },

  title: {
    color: theme.text,
    fontSize: 26,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 10,
  },

  message: {
    color: theme.muted,
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginTop: 12,
  },

});
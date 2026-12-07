import React, { useEffect } from 'react';

import {
  View,
  Text,
  Image,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
} from 'react-native';

import { useAppTheme } from '../components/theme/ThemeManager';
import { useTranslation } from '../components/providers/LanguageContext';

export default function SplashScreen({ navigation }) {

  const { theme } = useAppTheme();
  const { t } = useTranslation();

  // Navigate to onboarding after 3 seconds
  useEffect(() => {

    const timer = setTimeout(() => {

      navigation.replace('Onboarding');

    }, 1000);

    return () => clearTimeout(timer);

  }, [navigation]);


  return (

    <View
      style={[
        styles.container,
        { backgroundColor: theme.onboardingBackground },
      ]}
    >

      <StatusBar
        barStyle="light-content"
        backgroundColor={theme.onboardingBackground}
      />

      {/* App Logo */}

      <View style={styles.logoContainer}>
        <Image
          source={require('../assets/onboarding screen img.jpeg')}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      <View
        style={[
          styles.footer,
          { borderTopColor: theme.footerBorder },
        ]}
      >
        <Text
          style={{
            color: theme.copyrightText,
            textAlign: 'center',
            fontSize: theme.fonts.sizes.medium,
            lineHeight: 22,
          }}
        >
          {t('copyright')}
        </Text>
      </View>
    </View>

  );
}


const styles = StyleSheet.create({

  container: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 26,
  },

  logoContainer: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },

  logo: {
    width: 240,
    height: 220,
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 15,
  },


  footer: {
    width: '100%',
    borderTopWidth: 0.5,
    paddingTop: 7,
    paddingBottom: 16,
  },

});
import React from 'react';
import { useAppTheme } from '../components/theme/ThemeManager';
import Ionicons from '@expo/vector-icons/Ionicons';

import {
  Image,
  Pressable,
  StatusBar,
  Text,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from '../components/providers/LanguageContext';

export default function OnboardingScreen({ navigation }) {

  const { t, language, toggleLanguage } = useTranslation();
  const { theme, mode } = useAppTheme();
  const outlineColor =
    mode === 'dark' ? '#C4B5FD' : '#6D28D9';

  const text = {
    title: t('welcomeTitle'),
    language: language === 'en' ? 'العربية' : 'English',
    login: t('loginBtn'),
    createAccount: t('createAccountPrompt'),

    copyright: t('copyright') || '© Edaa Connect',
  };

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: theme.onboardingBackground,
      }}
      edges={['top', 'bottom']}
    >

      <StatusBar
        barStyle="light-content"
        backgroundColor={theme.onboardingBackground}
      />

      <View
        style={{
          flex: 1,
          paddingHorizontal: 16,
          paddingTop: 8,
        }}
      >

        {/* HEADER */}
        <View
          style={{
            height: 42,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'flex-end',
          }}
        >

          <Text
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              textAlign: 'center',
              color: theme.onboardingTitle,
              fontSize: theme.fonts.sizes.large,
              fontWeight: theme.fonts.weights.bold,
            }}
          >
            {text.title}
          </Text>

          {/* LANGUAGE BUTTON */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              language === 'en'
                ? 'Change language'
                : 'تغيير اللغة'
            }
            onPress={toggleLanguage}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              zIndex: 1,
            }}
          >

            <Ionicons
              name="language-outline"
              size={20}
              color={theme.languageText}
            />

            <Text
              style={{
                color: theme.languageText,
                fontSize: theme.fonts.sizes.large,
                fontWeight: theme.fonts.weights.medium,
              }}
            >
              {text.language}
            </Text>

          </Pressable>

        </View>


        {/* ONBOARDING IMAGE */}
        <View
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingBottom: 70,
          }}
        >

          <Image
            source={require('../assets/onboarding screen img.jpeg')}
            style={{
              width: 240,
              height: 220,
            }}
            resizeMode="contain"
            accessibilityLabel="Edaa Connect logo"
          />

        </View>


        <View
          style={{
            width: '100%',
            marginBottom: 24,
            gap: 20,
          }}
        >

          {/* LOGIN BUTTON */}
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate('Login')}

            // Direct style instead of pressed callback
            style={{
              width: '100%',
              height: 54,
              borderRadius: 14,
              backgroundColor: theme.loginButton,

              // Horizontal alignment
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingHorizontal: 18,
            }}
          >

            {/* LOGIN ICON */}
            <Ionicons
              name="log-in-outline"
              size={23}
              color={theme.loginButtonText}
            />

            {/* LOGIN TEXT */}
            <Text
              style={{
                color: theme.loginButtonText,
                fontSize: theme.fonts.sizes.large,
                fontWeight: '600',
                textAlign: 'center',
              }}
            >
              {text.login}
            </Text>

            {/* ARROW ICON */}
            <Ionicons
              name={
                language === 'en'
                  ? 'arrow-forward-outline'
                  : 'arrow-back-outline'
              }
              size={23}
              color={theme.loginButtonText}
            />

          </Pressable>


          {/* REGISTER BUTTON */}
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate('Register')}

            style={{
              width: '100%',
              height: 54,
              borderRadius: 14,

              // Transparent outlined button
              backgroundColor: 'transparent',
              borderWidth: 1.5,
              borderColor: outlineColor,

              // Horizontal alignment
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
            }}
          >

            {/* REGISTER ICON */}
            <Ionicons
              name="person-add-outline"
              size={22}
              color={outlineColor}
            />

            {/* REGISTER TEXT */}
            <Text
              style={{
                color: outlineColor,
                fontSize: theme.fonts.sizes.large,
                fontWeight: '600',
                textAlign: 'center',
              }}
            >
              {text.createAccount}
            </Text>

          </Pressable>

        </View>


        {/* FOOTER */}
        <View
          style={{
            borderTopWidth: 0.5,
            borderTopColor: theme.footerBorder,
            paddingTop: 7,
            paddingBottom: 4,
            marginHorizontal: 10,
          }}
        >

          <Text
            style={{
              color: theme.copyrightText,
              textAlign: 'center',
              fontSize: theme.fonts.sizes.medium,
              lineHeight: 22,
            }}
          >
            {text.copyright}
          </Text>

        </View>

      </View>


    </SafeAreaView>
  );
}

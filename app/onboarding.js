
import { useAppTheme } from '../components/theme/ThemeManager';
//import ThemeToggle from '../components/theme/ThemeToggle';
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
  const { theme } = useAppTheme();

  const text = {
    title: t('welcomeTitle'),
    language: language === 'en' ? 'العربية' : 'English',
    login: t('loginBtn'),
    createAccount: t('createAccountPrompt'),
    accountSetup: t('accountSetupTitle'),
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
        barStyle={theme.statusBarStyle}
        backgroundColor="#1e2343"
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
            source={require('../assets/onboarding scren 5.png')}
            style={{
              width: 300,
              height: 239,
            }}
            resizeMode="contain"
            accessibilityLabel="Edaa Connect logo"
          />
        </View>

        {/* BUTTONS */}
        <View style={{ marginBottom: 24 }}>

          {/*LOGIN BUTTON */}
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate('Login')}
            style={{
              height: 48,
              borderRadius: 9,
              backgroundColor: theme.loginButton,
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 32,
            }}
          >
            <Text
              style={{
                color: theme.loginButtonText,
                fontSize: theme.fonts.sizes.large,
                fontWeight: theme.fonts.weights.medium,
              }}
            >
              {text.login}
            </Text>
          </Pressable>

          {/* REGISTER BUTTON */}
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate('Register')}
            style={{
              height: 48,
              borderRadius: 9,
              backgroundColor: theme.registerButton,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text
              style={{
                color: theme.registerButtonText,
                fontSize: theme.fonts.sizes.large,
                fontWeight: theme.fonts.weights.medium,
                textAlign: 'center',
              }}
            >
              {text.createAccount}
            </Text>
          </Pressable>

          {/* ACCOUNT SETUP BUTTON ADDED */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={text.accountSetup}
            onPress={() => navigation.navigate('AccountSetup')}
            style={{
              height: 48,
              borderRadius: 9,
              backgroundColor: theme.registerButton,
              alignItems: 'center',
              justifyContent: 'center',
              marginTop: 16,
            }}
          >
            <Text
              style={{
                color: theme.registerButtonText,
                fontSize: theme.fonts.sizes.large,
                fontWeight: theme.fonts.weights.medium,
                textAlign: 'center',
              }}
            >
              {text.accountSetup}
            </Text>
          </Pressable>

        </View>

        {/* FOOTER  */}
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

      {/* <ThemeToggle /> */}

    </SafeAreaView>
  );
}

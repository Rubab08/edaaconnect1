import { useAppTheme } from '../components/theme/ThemeManager';
//import ThemeToggle from '../components/theme/ThemeToggle';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  Image,
  View,
} from 'react-native';
import { postRequest } from '../components/mainURL.js';
import { LOGIN_USER } from '../components/EndPoints.js';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useUser } from '../components/providers/UserContext';
import { useTranslation } from '../components/providers/LanguageContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import { useLoading } from '../components/providers/LoadingContext';

function BackgroundPattern({ theme }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={{ ...StyleSheet.absoluteFillObject, overflow: 'hidden' }}>
        {[...Array(25)].map((_, row) => (
          <View
            key={row}
            style={[
              { position: 'absolute', flexDirection: 'row', gap: 15, width: '120%' },
              { top: `${row * 4.5}%`, left: row % 2 ? -20 : 0 },
            ]}
          >
            {[...Array(15)].map((_, column) => (
              <Text
                key={column}
                style={{
                  color: theme.text,
                  opacity: 0.15,
                  fontSize: theme.fonts.sizes.large,
                  fontWeight: theme.fonts.weights.bold,
                  transform: [{ rotate: '15deg' }],
                }}
              >
                ›
              </Text>
            ))}
          </View>
        ))}
      </View>

      {/* Bottom glowing columns */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '25%', backgroundColor: 'rgba(57, 34, 150, 0.4)' }} />
      {[
        { left: '5%', height: '18%', width: 25 },
        { left: '15%', height: '12%', width: 20 },
        { left: '30%', height: '15%', width: 30 },
        { left: '50%', height: '20%', width: 15 },
        { left: '70%', height: '16%', width: 35 },
        { left: '85%', height: '19%', width: 20 },
        { left: '95%', height: '23%', width: 15 },
      ].map((col, index) => (
        <View
          key={index}
          style={[{ position: 'absolute', bottom: 0, backgroundColor: 'rgba(92, 114, 255, 0.25)' }, col]}
        />
      ))}
    </View>
  );
}

function BrandMark({ theme }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Image
        source={require('../assets/edaa-connect-icon.png')}
        style={{ width: 32, height: 32, resizeMode: 'contain' }}
      />
      <View style={{ width: 1.5, height: 28, marginLeft: 12, backgroundColor: theme.surfaceAlt }} />
    </View>
  );
}

export default function LoginScreen({ navigation }) {
  const { theme } = useAppTheme();
  const [identity, setIdentity] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const { setNin } = useUser();
  const { t, language, toggleLanguage, isRtl } = useTranslation();
  const { setIsLoading } = useLoading();

  const text = {
    title: t('loginTitle'),
    language: language === 'en' ? 'العربية' : 'English',
    identity: t('identity'),
    identityPlaceholder: t('identityPlaceholder'),
    password: t('password'),
    passwordPlaceholder: t('passwordPlaceholder'),
    keepSignedIn: t('keepSignedIn'),
    forgotPassword: t('forgotPassword'),
    login: t('loginBtn'),
    or: t('or'),
    biometric: t('biometric'),
    faceId: t('faceId'),
    faceIdPrompt: t('faceIdPrompt'),
    faceIdUnavailable: t('faceIdUnavailable'),
    biometricUnavailable: t('biometricUnavailable'),
    biometricFailed: t('biometricFailed'),
    biometricPrompt: t('biometricPrompt'),
    createAccount: t('createAccountPrompt'),
    register: t('register'),
    copyright: t('copyright') || '© Edaa Connect',
  };

  const handleBiometricLogin = async () => {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();

    if (!hasHardware || !isEnrolled) {
      Alert.alert(
        text.title,
        language === 'en'
          ? 'Biometrics not available on this device.'
          : 'البصمة غير متوفرة على هذا الجهاز.'
      );
      return;
    }

    const auth = await LocalAuthentication.authenticateAsync({
      promptMessage: language === 'en' ? 'Sign in to your account' : 'تسجيل الدخول إلى حسابك',
    });

    if (auth.success) {
      navigation.navigate('Home');
    }
  };

  const handleFaceIdLogin = async () => {
    if (Platform.OS === 'web') {
      Alert.alert(text.title, text.faceIdUnavailable);
      return;
    }

    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      const supportedTypes = await LocalAuthentication.supportedAuthenticationTypesAsync();

      if (
        !hasHardware ||
        !isEnrolled ||
        !supportedTypes.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)
      ) {
        Alert.alert(text.title, text.faceIdUnavailable);
        return;
      }

      const auth = await LocalAuthentication.authenticateAsync({
        promptMessage: text.faceIdPrompt,
        disableDeviceFallback: true,
        ...(Platform.OS === 'android' && {
          biometricsSecurityLevel: 'weak',
          promptDescription: text.faceIdPrompt,
        }),
      });

      if (auth.success) {
        navigation.navigate('Home');
      } else if (!['user_cancel', 'app_cancel', 'system_cancel'].includes(auth.error)) {
        Alert.alert(text.title, text.biometricFailed);
      }
    } catch (error) {
      console.error('Face ID login failed', error);
      Alert.alert(text.title, text.biometricFailed);
    }
  };

  const handleLogin = async () => {
    if (!identity.trim() || !password) {
      Alert.alert(text.title, 'Please enter both Identity and Password');
      return;
    }
    setIsLoading(true);
    try {
      const response = await postRequest(LOGIN_USER, {
        identity: identity.trim(),
        password: password,
      });

      if (response && response.status === 200) {
        setNin(identity.trim());

        await AsyncStorage.setItem('saved_identity', identity.trim());
        await AsyncStorage.setItem('saved_password', password);

        const hasSeenTutorial = await AsyncStorage.getItem(`@tutorialCompleted_${identity.trim()}`);

        if (hasSeenTutorial === 'true') {
          navigation.replace('Home');
        } else {
          navigation.replace('Tutorial', { identity: identity.trim() });
        }
      }
    } catch (error) {
      setIsLoading(false);

      if (error.response && error.response.status === 401) {
        Alert.alert('Login Failed', 'User does not match our records.');
      } else {
        Alert.alert('Error', 'Server error or connection failed');
        console.error('Login request error:', error);
      }
    }
  };

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: theme.background }}
      edges={['top', 'bottom']}
    >
      <StatusBar
        barStyle={theme.statusBarStyle}
        backgroundColor={theme.background}
      />
      <BackgroundPattern theme={theme} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingTop: 16 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', zIndex: 10 }}>
            <BrandMark theme={theme} />

            <Text
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                textAlign: 'center',
                color: theme.text,
                fontSize: theme.fonts.sizes.large,
                fontWeight: theme.fonts.weights.bold,
              }}
            >
              {text.title}
            </Text>

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Pressable
                onPress={toggleLanguage}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
              >
                <Ionicons
                  name="language-outline"
                  size={20}
                  color={theme.text}
                />
                <Text style={{ color: theme.text, fontSize: theme.fonts.sizes.medium, fontWeight: theme.fonts.weights.medium }}>
                  {text.language}
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Top Navigation Row: Back Button */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 }}>
            <Pressable
              onPress={() => navigation?.canGoBack?.() && navigation.goBack()}
              style={{ width: 40, height: 40, justifyContent: 'center' }}
            >
              <Ionicons
                name={isRtl ? 'arrow-forward' : 'arrow-back'}
                size={26}
                color={theme.text}
              />
            </Pressable>

            <View style={{ width: 40, height: 40 }} />
          </View>

          {/* Form */}
          <View style={{ marginTop: 24 }}>
            {/* Identity Input */}
            <Text
              style={{
                color: theme.text,
                fontSize: theme.fonts.sizes.medium,
                marginBottom: 8,
                textAlign: isRtl ? 'right' : 'left',
              }}
            >
              {text.identity}
            </Text>
            <TextInput
              value={identity}
              onChangeText={setIdentity}
              placeholder={text.identityPlaceholder}
              placeholderTextColor={theme.placeholder}
              keyboardType="default"
              autoCapitalize="none"
              style={[
                {
                  height: 52,
                  borderRadius: 8,
                  backgroundColor: theme.inputBackground,
                  borderWidth: 0,
                  borderColor: theme.border,
                  paddingHorizontal: 16,
                  color: theme.text,
                  fontSize: theme.fonts.sizes.medium,
                  marginBottom: 20,
                },
                isRtl && { textAlign: 'right' },
              ]}
            />

            {/* Password Input */}
            <Text
              style={{
                color: theme.text,
                fontSize: theme.fonts.sizes.medium,
                marginBottom: 8,
                textAlign: isRtl ? 'right' : 'left',
              }}
            >
              {text.password}
            </Text>
            <View
              style={{
                height: 52,
                borderRadius: 8,
                backgroundColor: theme.inputBackground,
                borderWidth: 0,
                borderColor: theme.border,
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: 16,
              }}
            >
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder={text.passwordPlaceholder}
                placeholderTextColor={theme.placeholder}
                secureTextEntry={!showPassword}
                style={[
                  { flex: 1, height: '100%', color: theme.text, fontSize: theme.fonts.sizes.medium },
                  isRtl && { textAlign: 'right' },
                ]}
              />
              <Pressable
                onPress={() => setShowPassword(!showPassword)}
                style={{ width: 40, height: 52, alignItems: 'flex-end', justifyContent: 'center' }}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={22}
                  color={theme.text}
                />
              </Pressable>
            </View>

            {/* Options Row */}
            <View
              style={{
                flexDirection: isRtl ? 'row-reverse' : 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: 20,
              }}
            >
              <Pressable
                onPress={() => setKeepSignedIn(!keepSignedIn)}
                style={{ flexDirection: isRtl ? 'row-reverse' : 'row', alignItems: 'center', gap: 10 }}
              >
                <View
                  style={[
                    {
                      width: 44,
                      height: 26,
                      borderWidth: 1,
                      borderColor: theme.border,
                      borderRadius: 15,
                      justifyContent: 'center',
                      paddingHorizontal: 2,
                    },
                    keepSignedIn && { borderColor: theme.border },
                  ]}
                >
                  <View
                    style={[
                      {
                        width: 20,
                        height: 20,
                        borderRadius: 10,
                        backgroundColor: theme.surfaceAlt,
                      },
                      keepSignedIn && { alignSelf: 'flex-end', backgroundColor: theme.surfaceAlt },
                    ]}
                  />
                </View>
                <Text style={{ color: theme.text, fontSize: theme.fonts.sizes.medium }}>
                  {text.keepSignedIn}
                </Text>
              </Pressable>

              <Pressable onPress={() => Alert.alert(text.forgotPassword)}>
                <Text style={{ color: theme.text, fontSize: theme.fonts.sizes.medium }}>
                  {text.forgotPassword}
                </Text>
              </Pressable>
            </View>

            {/* Login Button */}
            <Pressable
              onPress={handleLogin}
              style={{
                height: 54,
                borderRadius: 10,
                backgroundColor: theme.accent,
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: 32,
              }}
            >
              <Text style={{ color: theme.text, fontSize: theme.fonts.sizes.large, fontWeight: theme.fonts.weights.semibold }}>{text.login}</Text>
            </Pressable>

            {/* OR Divider */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 15, marginTop: 40, marginBottom: 20 }}>
              <View style={{ height: 1, flex: 1, backgroundColor: theme.surfaceAlt }} />
              <Text style={{ color: theme.text, fontSize: theme.fonts.sizes.large }}>{text.or}</Text>
              <View style={{ height: 1, flex: 1, backgroundColor: theme.surfaceAlt }} />
            </View>

            {/* Biometric & Face ID */}
            <View
              style={{
                flexDirection: isRtl ? 'row-reverse' : 'row',
                justifyContent: 'center',
                alignItems: 'flex-start',
                gap: 24,
                marginTop: 10,
              }}
            >
              <Pressable onPress={handleBiometricLogin} style={{ width: 110, alignItems: 'center' }}>
                <View
                  style={{
                    width: 75,
                    height: 60,
                    borderWidth: 1,
                    borderColor: theme.border,
                    backgroundColor: 'transparent',
                    borderRadius: 14,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Ionicons
                    name="finger-print-outline"
                    size={32}
                    color={theme.text}
                  />
                </View>
                <Text
                  style={{
                    color: theme.text,
                    fontSize: theme.fonts.sizes.medium,
                    marginTop: 10,
                    textAlign: 'center',
                  }}
                >
                  {text.biometric}
                </Text>
              </Pressable>

              <Pressable onPress={handleFaceIdLogin} style={{ width: 110, alignItems: 'center' }}>
                <View
                  style={{
                    width: 75,
                    height: 60,
                    borderWidth: 1,
                    borderColor: theme.border,
                    backgroundColor: 'transparent',
                    borderRadius: 14,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Ionicons
                    name="scan-outline"
                    size={32}
                    color={theme.text}
                  />
                </View>
                <Text
                  style={{
                    color: theme.text,
                    fontSize: theme.fonts.sizes.medium,
                    marginTop: 10,
                    textAlign: 'center',
                  }}
                >
                  {text.faceId}
                </Text>
              </Pressable>
            </View>

            {/* Register Link */}
            <View style={{ flexDirection: isRtl ? 'row-reverse' : 'row', justifyContent: 'center', marginTop: 45 }}>
              <Text style={{ color: theme.text, fontSize: theme.fonts.sizes.medium }}>
                {text.createAccount}{' '}
              </Text>
              <Pressable onPress={() => navigation.navigate('Register')}>
                <Text
                  style={{
                    color: theme.text,
                    fontSize: theme.fonts.sizes.medium,
                    textDecorationLine: 'underline',
                  }}
                >
                  {text.register}
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Footer */}
          <View
            style={{
              marginTop: 'auto',
              borderTopWidth: StyleSheet.hairlineWidth,
              borderTopColor: theme.border,
              paddingTop: 12,
              paddingBottom: 8,
              alignItems: 'center',
            }}
          >
            <Text style={{ color: theme.text, fontSize: theme.fonts.sizes.medium, textAlign: 'center' }}>
              {text.copyright}
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    {/*<ThemeToggle />*/}
    </SafeAreaView>
  );
}
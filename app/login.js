import { useAppTheme } from '../components/theme/ThemeManager';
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
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useUser } from '../components/providers/UserContext';
import { useTranslation } from '../components/providers/LanguageContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import { useLoading } from '../components/providers/LoadingContext';
import { registerForPushNotifications } from '../services/NotificationService';
import {
  LOGIN_USER,
  REGISTER_DEVICE
} from '../components/EndPoints';


function BrandMark({ theme }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
      }}
    >
      <Image
        source={require('../assets/edaa-connect-icon.png')}
        style={{
          width: 32,
          height: 32,
          resizeMode: 'contain',
        }}
      />

      <View
        style={{
          width: 1.5,
          height: 28,
          marginLeft: 12,
          backgroundColor: theme.surfaceAlt,
        }}
      />
    </View>
  );
}


export default function LoginScreen({ navigation }) {

  const { theme, mode } = useAppTheme();

  const [identity, setIdentity] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);

  const { setNin } = useUser();
  const { t, language, toggleLanguage, isRtl } = useTranslation();
  const { setIsLoading } = useLoading();


  //  Accent color according to theme
  const accentColor =
    mode === 'dark' ? '#C4B5FD' : '#6D28D9';


  const text = {
    title: t('loginTitle'),
    language: language === 'en' ? 'العربية' : 'English',
    identity: t('identity'),
    identityPlaceholder: t('identityPlaceholder'),
    password: t('password'),
    passwordPlaceholder: t('passwordPlaceholder'),
    keepSignedIn: t('keepSignedIn'),
    forgotPassword: t('forgotPassword?'),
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


  // EXISTING BIOMETRIC LOGIN
  const handleBiometricLogin = async () => {

    const hasHardware =
      await LocalAuthentication.hasHardwareAsync();

    const isEnrolled =
      await LocalAuthentication.isEnrolledAsync();

    if (!hasHardware || !isEnrolled) {

      Alert.alert(
        text.title,
        language === 'en'
          ? 'Biometrics not available on this device.'
          : 'البصمة غير متوفرة على هذا الجهاز.'
      );

      return;
    }

    const auth =
      await LocalAuthentication.authenticateAsync({
        promptMessage:
          language === 'en'
            ? 'Sign in to your account'
            : 'تسجيل الدخول إلى حسابك',
      });

    if (auth.success) {
      navigation.navigate('Home');
    }
  };


  // EXISTING FACE ID LOGIN
  const handleFaceIdLogin = async () => {

    if (Platform.OS === 'web') {
      Alert.alert(text.title, text.faceIdUnavailable);
      return;
    }

    try {

      const hasHardware =
        await LocalAuthentication.hasHardwareAsync();

      const isEnrolled =
        await LocalAuthentication.isEnrolledAsync();

      const supportedTypes =
        await LocalAuthentication.supportedAuthenticationTypesAsync();

      if (
        !hasHardware ||
        !isEnrolled ||
        !supportedTypes.includes(
          LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION
        )
      ) {
        Alert.alert(text.title, text.faceIdUnavailable);
        return;
      }

      const auth =
        await LocalAuthentication.authenticateAsync({
          promptMessage: text.faceIdPrompt,
          disableDeviceFallback: true,

          ...(Platform.OS === 'android' && {
            biometricsSecurityLevel: 'weak',
            promptDescription: text.faceIdPrompt,
          }),
        });

      if (auth.success) {

        navigation.navigate('Home');

      } else if (
        !['user_cancel', 'app_cancel', 'system_cancel'].includes(
          auth.error
        )
      ) {
        Alert.alert(text.title, text.biometricFailed);
      }

    } catch (error) {

      console.error('Face ID login failed', error);
      Alert.alert(text.title, text.biometricFailed);

    }
  };


  // EXISTING LOGIN FUNCTION
  const handleLogin = async () => {

    if (!identity.trim() || !password) {

      Alert.alert(
        text.title,
        'Please enter both Identity and Password'
      );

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

      const authToken = response.data?.authToken;


// REGISTER DEVICE FOR PUSH NOTIFICATIONS

registerForPushNotifications()

  .then(async (fcmToken) => {

    if (!fcmToken) {

      console.log('FCM token not available');

      return;

    }

    if (!authToken) {

      console.log('Authentication token not available');

      return;

    }

    await postRequest(

      REGISTER_DEVICE,

      {
        fcmToken: fcmToken,
      },

      {
        headers: {

          Authorization: `Bearer ${authToken}`,

        },
      }

    );

    console.log('FCM token saved successfully');

  })

  .catch((error) => {

    console.log(
      'Device registration failed:',
      error.message
    );

  });


        await AsyncStorage.setItem(
          'saved_identity',
          identity.trim()
        );

        await AsyncStorage.setItem(
          'saved_password',
          password
        );

        const hasSeenTutorial =
          await AsyncStorage.getItem(
            `@tutorialCompleted_${identity.trim()}`
          );

        if (hasSeenTutorial === 'true') {

            navigation.replace('Home', {
        screen: 'Stats',
    });


        } else {

          navigation.replace('Tutorial', {
            identity: identity.trim(),
          });

        }
      }

    } catch (error) {

      setIsLoading(false);

      if (error.response && error.response.status === 401) {

        Alert.alert(
          'Login Failed',
          'User does not match our records.'
        );

      } else {

        Alert.alert(
          'Error',
          'Server error or connection failed'
        );

        console.error('Login request error:', error);

      }
    }
  };

  const inputContainerStyle = {
    height: 52,
    borderRadius: 12,
    backgroundColor: theme.inputBackground,
    flexDirection: isRtl ? 'row-reverse' : 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 12,
  };


  return (

    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: theme.background,
      }}
      edges={['top', 'bottom']}
    >

      <StatusBar
        barStyle={theme.statusBarStyle}
        backgroundColor={theme.background}
      />


      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={
          Platform.OS === 'ios' ? 'padding' : undefined
        }
      >

        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 24,
            paddingTop: 16,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >


          {/* EXISTING HEADER */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              zIndex: 10,
            }}
          >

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


            {/* LANGUAGE BUTTON */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
              }}
            >

              <Pressable
                onPress={toggleLanguage}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                }}
              >

                <Ionicons
                  name="language-outline"
                  size={20}
                  color={theme.text}
                />

                <Text
                  style={{
                    color: theme.text,
                    fontSize: theme.fonts.sizes.medium,
                    fontWeight: theme.fonts.weights.medium,
                  }}
                >
                  {text.language}
                </Text>

              </Pressable>

            </View>

          </View>


          {/* BACK BUTTON */}
          <View
            style={{
              flexDirection: isRtl ? 'row-reverse' : 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: 16,
            }}
          >

            <Pressable
              onPress={() =>
                navigation?.canGoBack?.() &&
                navigation.goBack()
              }
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                backgroundColor: theme.inputBackground,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >

              <Ionicons
                name={isRtl ? 'arrow-forward' : 'arrow-back'}
                size={23}
                color={theme.text}
              />

            </Pressable>

          </View>


          {/* LOGIN FORM */}
          <View style={{ marginTop: 24 }}>


            {/* IDENTITY LABEL */}
            <Text
              style={{
                color: theme.text,
                fontSize: theme.fonts.sizes.medium,
                fontWeight: '500',
                marginBottom: 8,
                textAlign: isRtl ? 'right' : 'left',
              }}
            >
              {text.identity}
            </Text>


            {/*  IDENTITY INPUT WITH ICON */}
            <View
              style={{
                ...inputContainerStyle,
                marginBottom: 20,
              }}
            >

              <Ionicons
                name="card-outline"
                size={22}
                color={accentColor}
              />

              <TextInput
                value={identity}
                onChangeText={setIdentity}
                placeholder={text.identityPlaceholder}
                placeholderTextColor={theme.placeholder}
                keyboardType="default"
                autoCapitalize="none"
                style={{
                  flex: 1,
                  height: '100%',
                  color: theme.text,
                  fontSize: theme.fonts.sizes.medium,
                  textAlign: isRtl ? 'right' : 'left',
                }}
              />

            </View>


            {/* PASSWORD LABEL */}
            <Text
              style={{
                color: theme.text,
                fontSize: theme.fonts.sizes.medium,
                fontWeight: '500',
                marginBottom: 8,
                textAlign: isRtl ? 'right' : 'left',
              }}
            >
              {text.password}
            </Text>


            {/*  PASSWORD INPUT WITH LOCK ICON */}
            <View style={inputContainerStyle}>

              <Ionicons
                name="lock-closed-outline"
                size={21}
                color={accentColor}
              />

              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder={text.passwordPlaceholder}
                placeholderTextColor={theme.placeholder}
                secureTextEntry={!showPassword}
                style={{
                  flex: 1,
                  height: '100%',
                  color: theme.text,
                  fontSize: theme.fonts.sizes.medium,
                  textAlign: isRtl ? 'right' : 'left',
                }}
              />


              {/* PASSWORD VISIBILITY */}
              <Pressable
                onPress={() =>
                  setShowPassword(!showPassword)
                }
                style={{
                  width: 30,
                  height: 52,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >

                <Ionicons
                  name={
                    showPassword
                      ? 'eye-off-outline'
                      : 'eye-outline'
                  }
                  size={22}
                  color={theme.text}
                />

              </Pressable>

            </View>


            {/* OPTIONS ROW */}
            <View
              style={{
                flexDirection: isRtl ? 'row-reverse' : 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: 20,
                gap: 8,
              }}
            >


              {/*  KEEP ME SIGNED IN SWITCH */}
              <Pressable
                onPress={() =>
                  setKeepSignedIn(!keepSignedIn)
                }
                style={{
                  flexDirection: isRtl ? 'row-reverse' : 'row',
                  alignItems: 'center',
                  gap: 8,
                  flexShrink: 1,
                }}
              >

                <View
                  style={{
                    width: 42,
                    height: 24,
                    borderWidth: 1,
                    borderRadius: 15,

                    borderColor: keepSignedIn
                      ? theme.accent
                      : theme.border,

                    backgroundColor: keepSignedIn
                      ? theme.accent
                      : 'transparent',

                    justifyContent: 'center',
                    paddingHorizontal: 2,
                  }}
                >

                  <View
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: 10,

                      backgroundColor: keepSignedIn
                        ? '#FFFFFF'
                        : theme.surfaceAlt,

                      alignSelf: keepSignedIn
                        ? 'flex-end'
                        : 'flex-start',
                    }}
                  />

                </View>

                <Text
                  style={{
                    color: theme.text,
                    fontSize: theme.fonts.sizes.medium,
                    flexShrink: 1,
                  }}
                >
                  {text.keepSignedIn}
                </Text>

              </Pressable>


              {/* FORGOT PASSWORD COLOR */}

            <Pressable
              onPress={()=> 
              navigation.navigate('ForgotPassword')
              }
              style={{flexShrink:1}}
              >
              <Text
              style={{
              color: accentColor,
              fontSize:theme.fonts.sizes.medium,
              fontWeight: '500',

              }}
             >
              {text.forgotPassword}

             </Text>

              </Pressable>

            </View>


            {/* ORIGINAL LOGIN BUTTON */}
            <Pressable
              onPress={handleLogin}
              accessibilityRole="button"
              accessibilityLabel={text.login}
              style={{
                height: 52,
                borderRadius: 14,
                backgroundColor: theme.accent,
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: 24,
              }}
            >

              <Text
                style={{
                  color: '#FFFFFF',
                  fontSize: theme.fonts.sizes.medium,
                  fontWeight: theme.fonts.weights.medium,
                }}
              >
                {text.login}
              </Text>

            </Pressable>


            {/* ORIGINAL OR DIVIDER */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                marginTop: 28,
                marginBottom: 18,
              }}
            >

              <View
                style={{
                  height: 1,
                  flex: 1,
                  backgroundColor: theme.surfaceAlt,
                }}
              />

              <Text
                style={{
                  color: theme.muted,
                  fontSize: theme.fonts.sizes.medium,
                  fontWeight: theme.fonts.weights.regular,
                }}
              >
                {text.or}
              </Text>

              <View
                style={{
                  height: 1,
                  flex: 1,
                  backgroundColor: theme.surfaceAlt,
                }}
              />

            </View>


            {/* ORIGINAL BIOMETRIC AND FACE ID - UNCHANGED */}
            <View
              style={{
                flexDirection: isRtl ? 'row-reverse' : 'row',
                justifyContent: 'center',
                alignItems: 'flex-start',
                gap: 24,
                marginTop: 10,
              }}
            >


              {/* BIOMETRIC */}
              <Pressable
                onPress={handleBiometricLogin}
                style={{
                  width: 110,
                  alignItems: 'center',
                }}
              >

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


              {/* FACE ID */}
              <Pressable
                onPress={handleFaceIdLogin}
                style={{
                  width: 110,
                  alignItems: 'center',
                }}
              >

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


            {/*  REGISTER LINK */}
            <View
              style={{
                flexDirection: isRtl ? 'row-reverse' : 'row',
                justifyContent: 'center',
                alignItems: 'center',
                flexWrap: 'wrap',
                marginTop: 40,
                marginBottom: 24,
                gap: 5,
              }}
            >

              <Text
                style={{
                  color: theme.text,
                  fontSize: theme.fonts.sizes.medium,
                }}
              >
                {text.createAccount}
              </Text>

              <Pressable
                onPress={() =>
                  navigation.navigate('Register')
                }
              >

                <Text
                  style={{
                    color: accentColor,
                    fontSize: theme.fonts.sizes.medium,
                    fontWeight: '600',
                  }}
                >
                  {text.register}
                </Text>

              </Pressable>

            </View>

          </View>


          {/* ORIGINAL FOOTER */}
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

            <Text
              style={{
                color: theme.text,
                fontSize: theme.fonts.sizes.medium,
                textAlign: 'center',
              }}
            >
              {text.copyright}
            </Text>

          </View>

        </ScrollView>

      </KeyboardAvoidingView>

    </SafeAreaView>
  );
}
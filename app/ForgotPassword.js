
import React, { useState, useRef } from 'react';

import {
  View,
  Text,
  TextInput,
  Pressable,
  StatusBar,
  Keyboard,
  StyleSheet,
  ScrollView,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import Ionicons from '@expo/vector-icons/Ionicons';

import { useAppTheme } from '../components/theme/ThemeManager';

import { useTranslation } from '../components/providers/LanguageContext';

import CustomActionSheet from '../components/CustomActionSheet';

import CustomNumberKeyboard from '../components/CustomNumberKeyboard';


export default function ForgotPasswordScreen({ navigation }) {

  const { theme } = useAppTheme();

  const { t, isRtl } = useTranslation();

  const styles = createStyles(theme);


  // STATES

  const [identity, setIdentity] = useState('');

  const [otpVisible, setOtpVisible] = useState(false);

  const [otp, setOtp] = useState('');

  const [otpError, setOtpError] = useState('');

  const otpRef = useRef('');

  const verifiedRef = useRef(false);


  const correctOTP = '1234';

  const isValidIdentity = identity.length === 10;


  // HANDLE IDENTITY INPUT

  const handleIdentityChange = (value) => {

    const numericValue = value
      .replace(/[^0-9]/g, '')
      .slice(0, 10);

    setIdentity(numericValue);

  };


  // OPEN OTP ACTION SHEET

  const handleSendOTP = () => {

    if (!isValidIdentity) return;

    Keyboard.dismiss();

    otpRef.current = '';

    verifiedRef.current = false;

    setOtp('');

    setOtpError('');

    setOtpVisible(true);

  };


  // CLOSE OTP ACTION SHEET

  const closeOTP = () => {

    setOtpVisible(false);

    otpRef.current = '';

    setOtp('');

    setOtpError('');

  };


  // HANDLE CUSTOM KEYBOARD

  const handleNumberPress = (number) => {

    if (
      verifiedRef.current || //is otp already verified
      otpRef.current.length >= 4  
    ) return;

    const newOTP = otpRef.current + number;

    otpRef.current = newOTP;

    setOtp(newOTP);

    setOtpError('');


    // AUTOMATIC VERIFICATION

    if (newOTP.length === 4) {

      if (newOTP === correctOTP) {

        verifiedRef.current = true;

        setOtpVisible(false);

        navigation.replace('SetPassword', {
          identity: identity,
        });

      } else {

        setOtpError(t('incorrectOtp'));

      }

    }

  };


  // DELETE LAST OTP DIGIT

  const handleDelete = () => {

    if (verifiedRef.current) return;

    const newOTP = otpRef.current.slice(0, -1);

    otpRef.current = newOTP;

    setOtp(newOTP);

    setOtpError('');

  };


  // CLEAR INCORRECT OTP

  const clearOTP = () => {

    otpRef.current = '';

    setOtp('');

    setOtpError('');

  };


  return (

    <SafeAreaView style={styles.container}>

      <StatusBar
        barStyle={theme.statusBarStyle}
        backgroundColor={theme.background}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >

        {/* HEADER */}

        <View
          style={[
            styles.header,
            {
              flexDirection: isRtl
                ? 'row-reverse'
                : 'row',
            },
          ]}
        >

          <Pressable
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >

            <Ionicons
              name={isRtl ? 'arrow-forward' : 'arrow-back'}
              size={24}
              color={theme.text}
            />

          </Pressable>

          <Text style={styles.headerTitle}>

            {t('forgotPassword')}

          </Text>

          <View style={{ width: 40 }} />

        </View>


        {/* FORM */}

        <View style={styles.form}>

          <Text
            style={[
              styles.label,
              {
                textAlign: isRtl ? 'right' : 'left',
              },
            ]}
          >

            {t('identity')}

          </Text>


          {/* IQAMA INPUT */}

          <View
            style={[
              styles.inputContainer,
              {
                flexDirection: isRtl ? 'row-reverse' : 'row',
              },
            ]}
          >

            <Ionicons
              name="card-outline"
              size={22}
              color={theme.accent}
            />

            <TextInput
              value={identity}
              onChangeText={handleIdentityChange}
              placeholder={t('identityPlaceholder')}
              placeholderTextColor={theme.placeholder}
              keyboardType="number-pad"
              maxLength={10}
              style={[
                styles.input,
                {
                  textAlign: isRtl ? 'right' : 'left',
                },
              ]}
            />

          </View>


          {/* SEND OTP BUTTON */}

          <Pressable
            onPress={handleSendOTP}
            disabled={!isValidIdentity}
            style={[
              styles.button,
              {
                opacity: isValidIdentity ? 1 : 0.4,
              },
            ]}
          >

            <Text style={styles.buttonText}>

              {t('sendOtp')}

            </Text>

          </Pressable>

        </View>

      </ScrollView>


      {/* CUSTOM OTP ACTION SHEET */}

      <CustomActionSheet

        visible={otpVisible}

        onClose={closeOTP}

        title={t('otpVerification')}

        message={t('otpEnterCode')}

        icon="shield-checkmark-outline"

        showButtons={false}

      >

        {/* FOUR OTP BOXES */}

        <View style={styles.otpContainer}>

          {[0, 1, 2, 3].map((index) => (

            <View
              key={index}
              style={[
                styles.otpBox,
                {
                  borderColor: otpError
                    ? theme.danger
                    : otp.length === index || otp[index] 
                      ? theme.accent
                      : theme.border,
                },
              ]}
            >

              <Text style={styles.otpText}>

                {otp[index] || ''}

              </Text>

            </View>

          ))}

        </View>


        {/* OTP ERROR */}

        {otpError !== '' && (

          <View>

            <Text style={styles.errorText}>

              {otpError}

            </Text>

            <Pressable onPress={clearOTP}>

              <Text style={styles.retryText}>

                {t('tryAgain')}

              </Text>

            </Pressable>

          </View>

        )}


        {/* CUSTOM KEYBOARD */}

        <CustomNumberKeyboard

          onNumberPress={handleNumberPress}

          onDelete={handleDelete}

        />


        {/* CLOSE BUTTON */}

        <Pressable
          onPress={closeOTP}
          style={{ marginTop: 18, padding: 8 }}
        >

          <Text
            style={{
              color: theme.muted,
              textAlign: 'center',
              fontSize: theme.fonts.sizes.medium,
            }}
          >

            {t('cancel')}

          </Text>

        </Pressable>

      </CustomActionSheet>

    </SafeAreaView>

  );
}


const createStyles = (theme) => StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: theme.background,
  },

  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
  },

  header: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  backButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: theme.inputBackground,
    justifyContent: 'center',
    alignItems: 'center',
  },

  headerTitle: {
    flex: 1,
    color: theme.text,
    fontSize: theme.fonts.sizes.large,
    fontWeight: theme.fonts.weights.bold,
    textAlign: 'center',
  },

  form: {
    marginTop: 60,
  },

  label: {
    color: theme.text,
    fontSize: theme.fonts.sizes.medium,
    fontWeight: '500',
    marginBottom: 12,
  },

  inputContainer: {
    height: 52,
    borderRadius: 12,
    backgroundColor: theme.inputBackground,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 12,
  },

  input: {
    flex: 1,
    height: '100%',
    color: theme.text,
    fontSize: theme.fonts.sizes.medium,
  },

  button: {
    height: 52,
    borderRadius: 14,
    backgroundColor: theme.accent,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 30,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: theme.fonts.sizes.medium,
    fontWeight: '600',
  },

  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginVertical: 8,
  },

  otpBox: {
    width: 54,
    height: 58,
    borderWidth: 1.5,
    borderRadius: 12,
    backgroundColor: theme.inputBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },

  otpText: {
    color: theme.text,
    fontSize: 26,
    fontWeight: '600',
  },

  errorText: {
    color: theme.text,
    textAlign: 'center',
    marginTop: 10,
  },

  retryText: {
    color: theme.text,
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '600',
  },

});

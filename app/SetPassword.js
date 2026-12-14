
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  StatusBar,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import Ionicons from '@expo/vector-icons/Ionicons';

import { useAppTheme } from '../components/theme/ThemeManager';


export default function SetPasswordScreen({

  navigation,
  route,

}) {

  const { theme } = useAppTheme();

  const styles = createStyles(theme);

  const identity = route.params?.identity;


  // PASSWORD STATES

  const [password, setPassword] = useState('');

  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);


  // PASSWORD VALIDATION

  const isPasswordValid =

    password.length >= 8 &&

    password === confirmPassword;


  // SET PASSWORD

  const handleSetPassword = () => {

    if (!isPasswordValid ) return;

    Keyboard.dismiss();

    navigation.reset({
    index :0,
    routes: [{name: 'Login'}],
    });

  };


  return (

    <SafeAreaView style={styles.container}>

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
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >

          {/* HEADER */}

          <View style={styles.header}>

            <Pressable
              onPress={() => navigation.goBack()}
              style={styles.backButton}
            >

              <Ionicons
                name="arrow-back"
                size={24}
                color={theme.text}
              />

            </Pressable>

            <Text style={styles.headerTitle}>

              Set Password

            </Text>

            <View style={{ width: 40 }} />

          </View>


          {/* PASSWORD FORM */}

          <View style={styles.form}>

            <Text style={styles.label}>

              New Password

            </Text>


            {/* NEW PASSWORD INPUT */}

            <View style={styles.inputContainer}>

              <Ionicons
                name="lock-closed-outline"
                size={22}
                color={theme.accent}
              />

              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Enter new password"
                placeholderTextColor={theme.placeholder}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                style={styles.input}
              />

              <Pressable
                onPress={() =>
                  setShowPassword(!showPassword)
                }
                style={styles.eyeButton}
              >

                <Ionicons
                  name={
                    showPassword
                      ? 'eye-outline'
                      : 'eye-off-outline'
                  }
                  size={22}
                  color={theme.text}
                />

              </Pressable>

            </View>


            {/* PASSWORD LENGTH ERROR */}

            {password.length > 0 &&
              password.length < 8 && (

                <Text style={styles.errorText}>

                  Password must contain at least 8 characters.

                </Text>

              )}


            {/* CONFIRM PASSWORD LABEL */}

            <Text
              style={[
                styles.label,
                { marginTop: 24 },
              ]}
            >

              Confirm Password

            </Text>


            {/* CONFIRM PASSWORD INPUT */}

            <View style={styles.inputContainer}>

              <Ionicons
                name="lock-closed-outline"
                size={22}
                color={theme.accent}
              />

              <TextInput
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Confirm new password"
                placeholderTextColor={theme.placeholder}
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
                autoCorrect={false}
                style={styles.input}
              />

              <Pressable
                onPress={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                style={styles.eyeButton}
              >

                <Ionicons
                  name={
                    showConfirmPassword
                      ? 'eye-outline'
                      : 'eye-off-outline'
                  }
                  size={22}
                  color={theme.text}
                />

              </Pressable>

            </View>


            {/* PASSWORD MATCHING ERROR */}

            {confirmPassword.length > 0 &&
              password !== confirmPassword && (

                <Text style={styles.errorText}>

                  Passwords do not match.

                </Text>

              )}


            {/* SET PASSWORD BUTTON */}

            <Pressable

              onPress={handleSetPassword}

              disabled={!isPasswordValid }

              style={[
                styles.button,
                {
                  opacity:
                    isPasswordValid ? 1 : 0.4,
                },
              ]}

            >

              <Text style={styles.buttonText}>

                Set Password

              </Text>

            </Pressable>

          </View>

        </ScrollView>

      </KeyboardAvoidingView>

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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  backButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: theme.inputBackground,
    alignItems: 'center',
    justifyContent: 'center',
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
    marginBottom: 10,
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

  eyeButton: {
    width: 35,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },

  errorText: {
    color: theme.text,
    fontSize: 12,
    marginTop: 8,
  },

  button: {
    height: 52,
    backgroundColor: theme.accent,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 32,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: theme.fonts.sizes.medium,
    fontWeight: '600',
  },

});
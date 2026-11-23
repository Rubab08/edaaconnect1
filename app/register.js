import React, { useState } from 'react';
import { Formik } from 'formik';

import {
  Box,
  VStack,
  HStack,
  Input,
  InputField,
  Button,
  ButtonText,
  Checkbox,
  CheckboxIndicator,
  CheckboxIcon,
  CheckboxLabel,
  CheckIcon,
  Text as GText,
} from '@gluestack-ui/themed';

import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Dropdown } from 'react-native-element-dropdown';
import { useActionSheet } from '@expo/react-native-action-sheet';
// Formik validation
import { validateRegister } from '../components/validation/RegisterValidation';

import { useAppTheme } from '../components/theme/ThemeManager';
import { useTranslation } from '../components/providers/LanguageContext';
import { postRequest } from '../components/mainURL.js';
import { SAVE_USER } from '../components/EndPoints.js';

const currentYear = new Date().getFullYear();
const validationErrorColor = '#dc2626';


export default function RegisterScreen({ navigation }) {
  const { theme } = useAppTheme();
  const { showActionSheetWithOptions } = useActionSheet();
  const { t, language, toggleLanguage } = useTranslation();

  const text = {
    title: t('signUpTitle'),
    language: language === 'en' ? 'العربية' : 'English',
    cancel: t('cancel'),
    clearForm: t('clearForm'),
    deleteAll: t('deleteAll'),
    cancelTitle: t('cancelTitle'),
    email: t('email'),
    mobile: t('mobile'),
    identity: t('identity'),
    password: t('password'),
    passwordPlaceholder: t('passwordPlaceholder'),
    gender: t('gender'),
    selectGender: t('selectGender'),
    female: t('female'),
    male: t('male'),
    other: t('other'),
    birthDate: t('birthDate'),
    terms: t('terms'),
    termsLink: t('termsLink'),
    continue: t('continue'),
    done: t('done'),
  };

  // Date picker state
  const [datePickerVisible, setDatePickerVisible] = useState(false);

  const [datePickerValue, setDatePickerValue] = useState(
    new Date(currentYear - 25, 0, 1)
  );

  // Registration API function
  const submitRegistration = async (values) => {
    const formattedDate = 
      `${values.year}-${values.month}-${values.day}`;

    const payload = {
      email: values.email,
      mobile: values.mobile,
      identity: values.identity,
      password: values.password,
      gender: values.gender,
      birthDate: formattedDate,
    };
    try {
      const response = await postRequest(SAVE_USER, payload);

      if (
        response &&
        (response.status === 200 || response.status === 201)
      ) {
        Alert.alert(
          text.title,
          language === 'en'
            ? 'Registration successful!'
            : 'تم التسجيل بنجاح!'
        );

        navigation.navigate('Login');
      } else {
        Alert.alert(
          'Registration Failed',
          'Could not save user.'
        );
      }
    } catch (error) {
      console.error('Registration error:', error);

      Alert.alert(
        'Registration Failed',
        'Could not save user to the database.'
      );
    }
  };

  // Cancel, clear form, or delete all
  const showCancelActions = (values, setValues, resetForm) => {
    showActionSheetWithOptions(
      {
        options: [
          text.cancel,
          text.clearForm,
          text.deleteAll,
        ],
        cancelButtonIndex: 0,
        destructiveButtonIndex: [1, 2],
        title: text.cancelTitle,
      },
      (selectedIndex) => {
        if (selectedIndex === 1) {
          // Clear inputs
          setValues({
            ...values,
            email: '',
            mobile: '',
            identity: '',
            password: '',
			year: '',
			month: '',
			day: '',
          });
        }

        if (selectedIndex === 2) {
          // Reset complete form
          resetForm();
          setDatePickerVisible(false);
        }
      }
    );
  };

  // Open date picker
  const openDatePicker = (values) => {
    const selected =
      values.year && values.month && values.day
        ? new Date(
            Number(values.year),
            Number(values.month) - 1,
            Number(values.day)
          )
        : new Date(currentYear - 25, 0, 1);

    setDatePickerValue(
      selected > new Date() ? new Date() : selected
    );

    setDatePickerVisible(true);
  };

  // Save selected date in Formik
  const applySelectedDate = (date, setFieldValue) => {
    setFieldValue('year', String(date.getFullYear()));

    setFieldValue(
      'month',
      String(date.getMonth() + 1).padStart(2, '0')
    );

    setFieldValue(
      'day',
      String(date.getDate()).padStart(2, '0')
    );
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

      {/* Formik Form */}
      <Formik
        initialValues={{
          email: '',
          mobile: '',
          identity: '',
          password: '',
          gender: '',
          year: '',
          month: '',
          day: '',
          terms: false,
        }}

  validate={validateRegister}

  onSubmit={(values) => {
    submitRegistration(values);
  }}
>
        {({
          values,
          errors,
          touched,
          handleChange,
          handleBlur,
          handleSubmit,
          setFieldValue,
          setFieldTouched,
          setValues,
          resetForm,
          submitCount,
          isSubmitting,
        }) => {

          // Display selected DOB
          const birthDateValue =
            values.year && values.month && values.day
              ? `${values.day}/${values.month}/${values.year}`
              : '—';

          // Date picker change handler
          const handleNativeDateChange = (event, selectedDate) => {
            if (Platform.OS === 'android') {
              setDatePickerVisible(false);

              if (event.type === 'set' && selectedDate) {
                applySelectedDate(selectedDate, setFieldValue);
              }

              return;
            }

            if (selectedDate) {
              setDatePickerValue(selectedDate);
            }
          };

          return (
            <>
              <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={
                  Platform.OS === 'ios'
                    ? 'padding'
                    : undefined
                }
              >
                <ScrollView
                  contentContainerStyle={{
                    flexGrow: 1,
                    paddingHorizontal: 20,
                    paddingTop: 8,
                    paddingBottom: 24,
                  }}
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                >
                  {/* Header */}
                  <HStack
                    h={32}
                    alignItems="center"
                    justifyContent="flex-end"
                  >
                    <GText
                      position="absolute"
                      left={0}
                      right={0}
                      textAlign="center"
                      color={theme.text}
                      fontSize={theme.fonts.sizes.large}
                      fontWeight={theme.fonts.weights.bold}
                    >
                      {text.title}
                    </GText>

                    <Pressable
                      onPress={toggleLanguage}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 8,
                      }}
                    >
                      <Ionicons
                        name="language-outline"
                        size={18}
                        color={theme.text}
                      />

                      <GText
                        color={theme.text}
                        fontSize={theme.fonts.sizes.tiny}
                      >
                        {text.language}
                      </GText>
                    </Pressable>
                  </HStack>

                  {/* Back button and steps */}
                  <HStack
                    alignItems="center"
                    mt="$3"
                    justifyContent="center"
                  >
                    <Pressable
                      onPress={() => navigation.goBack()}
                      style={{
                        position: 'absolute',
                        left: 0,
                        width: 28,
                        height: 28,
                        justifyContent: 'center',
                      }}
                    >
                      <Ionicons
                        name="arrow-back"
                        size={18}
                        color={theme.text}
                      />
                    </Pressable>

                    <HStack
                      w="75%"
					  ml={60}
                      alignItems="center"
                    >
                      {[0, 1, 2, 3].map((step) => (
                        <HStack
                          key={step}
                          flex={1}
                          alignItems="center"
                        >
                          <Box
						  
                            w={18}
                            h={18}
                            borderWidth={step === 0 ? 2 : 1.5}
                            borderColor={theme.accent}
                            borderRadius={9}
                            alignItems="center"
                            justifyContent="center"
                          >
                            {step === 0 && (
                              <Box
                                w={11}
                                h={11}
                                borderWidth={1}
                                borderColor={theme.accent}
                                borderRadius={6}
                              />
                            )}
                          </Box>

                          {step < 3 && (
                            <Box
                              flex={1}
                              h={2}
                              bg={theme.accent}
                              mx="$1"
                            />
                          )}
                        </HStack>
                      ))}
                    </HStack>
                  </HStack>

                  <VStack mt={32}>

                   
                    {/* EMAIL INPUT */}
                   
                    <VStack mb="$3">
                      <GText
                        color={theme.text}
                        fontSize={theme.fonts.sizes.medium}
                        mb="$2"
                      >
                        {text.email}
                      </GText>

                      <Input
					    w= "95%"
					    mb="$1"
                        h={44}
                        borderRadius={8}
                        borderWidth={1}
                        borderColor={theme.border}
                        bg={theme.inputBackground}
                      >
                        <InputField
                          placeholder="email@domain.com"
                          placeholderTextColor={theme.placeholder}
                          color={theme.text}
                          fontSize={theme.fonts.sizes.medium}
                          keyboardType="email-address"
                          autoCapitalize="none"
                          autoCorrect={false}
                          textAlign={
                            language === 'ar' ? 'right' : 'left'
                          }
                          value={values.email}
                          onChangeText={handleChange('email')}
                          onBlur={handleBlur('email')}
                        />
                      </Input>

                      {(touched.email || submitCount > 0) &&
                        errors.email && (
                          <GText
                            color={validationErrorColor}
                            fontSize={theme.fonts.sizes.small}
                          >
                            {errors.email}
                          </GText>
                        )}
                    </VStack>

                    
                    {/*  MOBILE INPUT */}
                    

                    <VStack mb="$3">
                      <GText
                        color={theme.text}
                        fontSize={theme.fonts.sizes.medium}
                        mb="$2"
                      >
                        {text.mobile}
                      </GText>

                      <Input
					   w= "95%"
					    mb="$1"
                        h={44}
                        borderRadius={8}
                        borderWidth={1}
                        borderColor={theme.border}
                        bg={theme.inputBackground}
                      >
                        <InputField
                          placeholder="9665xxxxxx"
                          placeholderTextColor={theme.placeholder}
                          color={theme.text}
                          fontSize={theme.fonts.sizes.medium}
                          keyboardType="phone-pad"
                          autoCapitalize="none"
                          textAlign={
                            language === 'ar' ? 'right' : 'left'
                          }
                          value={values.mobile}

                          // Only allow numbers
                          onChangeText={(value) => {
                            if (/^\d*$/.test(value)) {
                              handleChange('mobile')(value);
                            }
                          }}

                          onBlur={handleBlur('mobile')}
                        />
                      </Input>

                      {(touched.mobile || submitCount > 0) &&
                        errors.mobile && (
                          <GText
                            color={validationErrorColor}
                            fontSize={theme.fonts.sizes.small}
                          >
                            {errors.mobile}
                          </GText>
                        )}
                    </VStack>

                    
                    {/* IQAMA IDENTITY INPUT */}
                   

                    <VStack mb="$3">
                      <GText
                        color={theme.text}
                        fontSize={theme.fonts.sizes.medium}
                        mb="$2"
                      >
                        {text.identity}
                      </GText>

                      <Input
					    w= "95%"
                        mb= "$1"
                        h={44}
                        borderRadius={8}
                        borderWidth={1}
                        borderColor={theme.border}
                        bg={theme.inputBackground}
                      >
                        <InputField
                          placeholder="National ID / IQAMA"
                          placeholderTextColor={theme.placeholder}
                          color={theme.text}
                          fontSize={theme.fonts.sizes.medium}
                          keyboardType="numeric"
                          autoCapitalize="none"
                          textAlign={
                            language === 'ar' ? 'right' : 'left'
                          }
                          value={values.identity}


                          onChangeText={(value) => {
                            if (/^\d*$/.test(value)) {
                              setFieldValue('identity', value);
                            }
                          }}

                          onBlur={handleBlur('identity')}
                        />
                      </Input>

                      {(touched.identity || submitCount > 0) &&
                        errors.identity && (
                          <GText
                            color={validationErrorColor}
                            fontSize={theme.fonts.sizes.small}
                          >
                            {errors.identity}
                          </GText>
                        )}
                    </VStack>

                    
                    {/* PASSWORD INPUT */}

                    <VStack mb="$3">
                      <GText
                        color={theme.text}
                        fontSize={theme.fonts.sizes.medium}
                        mb="$2"
                      >
                        {text.password}
                      </GText>

                      <Input
					   w= "95%"
					    mb="$1"
                        h={44}
                        borderRadius={8}
                        borderWidth={1}
                        borderColor={theme.border}
                        bg={theme.inputBackground}
                      >
                        <InputField
                          placeholder={text.passwordPlaceholder}
                          placeholderTextColor={theme.placeholder}
                          color={theme.text}
                          fontSize={theme.fonts.sizes.medium}
                          autoCapitalize="none"
                          autoCorrect={false}
                          secureTextEntry={true}
                          textAlign={
                            language === 'ar' ? 'right' : 'left'
                          }
                          value={values.password}
                          onChangeText={handleChange('password')}
                          onBlur={handleBlur('password')}
                        />
                      </Input>

                      {(touched.password || submitCount > 0) &&
                        errors.password && (
                          <GText
                            color={validationErrorColor}
                            fontSize={theme.fonts.sizes.small}
                          >
                            {errors.password}
                          </GText>
                        )}
                    </VStack>

                    
                    {/* GENDER DROPDOWN */}
                   

                    <VStack mb="$3">
                      <GText
                        color={theme.text}
                        fontSize={theme.fonts.sizes.medium}
                        mb="$2"
                      >
                        {text.gender}
                      </GText>

                      <Dropdown
                        accessibilityLabel={text.gender}
                        style={{
						 width: 330,
                          height: 44,
                          borderWidth: 1,
                          borderColor: theme.border,
                          borderRadius: 8,
                          backgroundColor: theme.inputBackground,
                          paddingHorizontal: 12,
                        }}
                        containerStyle={{
                          backgroundColor: theme.inputBackground,
                          borderColor: theme.border,
                          borderRadius: 8,
                        }}
                        itemTextStyle={{
                          color: theme.text,
                          fontSize: theme.fonts.sizes.medium,
                        }}
                        selectedTextStyle={{
                          color: theme.text,
                          fontSize: theme.fonts.sizes.medium,
                        }}
                        placeholderStyle={{
                          color: theme.muted,
                          fontSize: theme.fonts.sizes.medium,
                        }}
                        iconColor={theme.text}
                        activeColor={theme.inputBackground}
                        data={[
                          {
                            label: text.female,
                            value: 'female',
                          },
                          {
                            label: text.male,
                            value: 'male',
                          },
                          {
                            label: text.other,
                            value: 'other',
                          },
                        ]}
                        labelField="label"
                        valueField="value"
                        placeholder={text.selectGender}
                        value={values.gender}
                        maxHeight={140}
                        dropdownPosition="bottom"

                        // Save gender in Formik
                        onChange={(item) => {
                          setFieldValue('gender', item.value);
                        }}

                        renderRightIcon={(isOpen) => (
                          <Ionicons
                            name={
                              isOpen
                                ? 'chevron-up'
                                : 'chevron-down'
                            }
                            size={14}
                            color={theme.text}
                          />
                        )}
                      />
                    </VStack>

                    
                    {/* DATE OF BIRTH */}
                    

                    <VStack mb="$3">
                      <GText
                        color={theme.text}
                        fontSize={theme.fonts.sizes.medium}
                        mb="$2"
                      >
                        {text.birthDate}
                      </GText>

                      <HStack
                        w="95%"
                        alignItems="center"
                        space="sm"
                      >
                        <Pressable
                          onPress={() => {
                            setFieldTouched(
                              'birthDate',
                              true,
                              false
                            );

                            openDatePicker(values);
                          }}
                          style={{
                            flex: 1,
                            height: 44,
                            borderWidth: 1,
                            borderColor: theme.border,
                            borderRadius: 8,
                            backgroundColor: theme.inputBackground,
                            alignItems: 'stretch',
                            justifyContent: 'center',
                            paddingHorizontal: 12,
                          }}
                        >
                          <GText
                            textAlign={
                              language === 'ar' ? 'right' : 'left'
                            }
                            color={
                              birthDateValue === '—'
                                ? theme.placeholder
                                : theme.text
                            }
                            fontSize={theme.fonts.sizes.medium}
                          >
                            {birthDateValue}
                          </GText>
                        </Pressable>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={text.birthDate}
                          onPress={() => {
                            setFieldTouched('birthDate', true, false);
                            openDatePicker(values);
                          }}
                          style={{
                            width: 55,
                            height: 44,
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderRadius: 8,
                            backgroundColor: theme.accent,
                          }}
                        >
                          <Ionicons
                            name="calendar-outline"
                            size={25}
                            color={theme.text}
							
                          />
                        </Pressable>
                      </HStack>

                      {(touched.birthDate || submitCount > 0) &&
                        errors.birthDate && (
                          <GText
                            color={validationErrorColor}
                            fontSize={theme.fonts.sizes.small}
                            mt="$1"
                          >
                            {errors.birthDate}
                          </GText>
                        )}
                    </VStack>

                    
                    {/* TERMS CHECKBOX */}

                    <VStack mb="$3">
                      <HStack
                        alignItems="center"
                        flexWrap="wrap"
                        space="xs"
                      >
                        <Checkbox
                          value="accepted"
                          isChecked={values.terms}
                          onChange={(checked) => {
                            setFieldValue('terms', checked);
                          }}
                          accessibilityLabel={text.terms}
                        >
                          <CheckboxIndicator
                            mr="$3"
                            borderColor={theme.text}
                          >
                            <CheckboxIcon as={CheckIcon} />
                          </CheckboxIndicator>

                          <CheckboxLabel
                            color={theme.text}
                            fontSize={theme.fonts.sizes.medium}
                          >
                            {text.terms}
                          </CheckboxLabel>
                        </Checkbox>

                        <Pressable
                          onPress={() =>
                            Alert.alert(text.termsLink)
                          }
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                          }}
                        >
                          <GText
                            color={theme.accentMuted}
                            fontSize={theme.fonts.sizes.medium}
                            textDecorationLine="underline"
							mr={30}
                          >
                            {text.termsLink}
                          </GText>

                          <Ionicons
                            name="open-outline"
                            size={18}
                            color={theme.text}
							
                          />
                        </Pressable>
                      </HStack>

                      {(touched.terms || submitCount > 0) &&
                        errors.terms && (
                          <GText
						  
                            color={validationErrorColor}
                            fontSize={theme.fonts.sizes.small}
							mt="$1"
                          >

                            {errors.terms}
                          </GText>
                        )}
                    </VStack>

                    
                    {/*FORM BUTTONS */}
                    

                    <HStack space="md" mt="$4">

                      {/* Cancel Button */}
                      <Button
                        flex={1}
                        h={44}
                        borderRadius={7}
                        bg={theme.accent}
                        onPress={() =>
                          showCancelActions(
                            values,
                            setValues,
                            resetForm
                          )
                        }
                      >
                        <ButtonText
                          color={theme.text}
                          fontSize={theme.fonts.sizes.small}
                        >
                          {text.cancel}
                        </ButtonText>
                      </Button>

                      {/* Continue Button */}
                      <Button
                        flex={1}
                        h={44}
                        borderRadius={7}
                        bg={theme.accent}
                        onPress={handleSubmit}
                        isDisabled={isSubmitting}
                      >
                        <ButtonText
                          color={theme.text}
                          fontSize={theme.fonts.sizes.small}
                        >
                          {text.continue}
                        </ButtonText>
                      </Button>

                    </HStack>

                  </VStack>
                </ScrollView>
              </KeyboardAvoidingView>

              
              {/* ANDROID DATE PICKER */}
              

              {datePickerVisible &&
                Platform.OS === 'android' && (
                  <DateTimePicker
                    value={datePickerValue}
                    mode="date"
                    display="default"
                    minimumDate={new Date(1900, 0, 1)}
                    maximumDate={new Date()}
                    onChange={handleNativeDateChange}
                  />
                )}

              
              {/* IOS DATE PICKER */}
              

              {Platform.OS === 'ios' && (
                <Modal
                  visible={datePickerVisible}
                  transparent
                  animationType="slide"
                  onRequestClose={() =>
                    setDatePickerVisible(false)
                  }
                >
                  <View
                    style={{
                      flex: 1,
                      justifyContent: 'flex-end',
                      backgroundColor: 'rgba(0,0,0,0.58)',
                    }}
                  >
                    <Pressable
                      onPress={() =>
                        setDatePickerVisible(false)
                      }
                      style={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        bottom: 0,
                        left: 0,
                      }}
                    />

                    <View
                      style={{
                        backgroundColor: theme.surface,
                        borderTopLeftRadius: 26,
                        borderTopRightRadius: 26,
                        paddingHorizontal: 20,
                        paddingTop: 18,
                        paddingBottom: 24,
                      }}
                    >
                      <HStack
                        alignItems="center"
                        justifyContent="space-between"
                        pb="$3"
                      >
                        <Pressable
                          onPress={() =>
                            setDatePickerVisible(false)
                          }
                        >
                          <Text
                            style={{
                              color: theme.accent,
                            }}
                          >
                            {text.cancel}
                          </Text>
                        </Pressable>

                        <Text
                          style={{
                            color: theme.text,
                            fontWeight: theme.fonts.weights.semibold,
                          }}
                        >
                          {text.birthDate}
                        </Text>

                        <Pressable
                          onPress={() => {
                            applySelectedDate(
                              datePickerValue,
                              setFieldValue
                            );

                            setDatePickerVisible(false);
                          }}
                        >
                          <Text
                            style={{
                              color: theme.accent,
                            }}
                          >
                            {text.done}
                          </Text>
                        </Pressable>
                      </HStack>

                      <DateTimePicker
                        value={datePickerValue}
                        mode="date"
                        display="spinner"
                        minimumDate={new Date(1900, 0, 1)}
                        maximumDate={new Date()}
                        onChange={handleNativeDateChange}
                      />
                    </View>
                  </View>
                </Modal>
              )}
            </>
          );
        }}
      </Formik>
    </SafeAreaView>
  );
}


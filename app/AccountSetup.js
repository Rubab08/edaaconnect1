import React, { useState, useRef } from 'react';

import {
  ScrollView,
  Alert,
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
  Pressable, 
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import {
  VStack,
  HStack,
  Text,
  Button,
  ButtonText,
  Box,
} from '@gluestack-ui/themed';

import { Formik } from 'formik';
import Ionicons from '@expo/vector-icons/Ionicons';

import { useAppTheme } from '../components/theme/ThemeManager';
import { useTranslation } from '../components/providers/LanguageContext';
import { validateAccountSetup } from '../components/validation/AccountSetupValidation';

import PersonalScreen from '../components/accountSetup/PersonalScreen';
import ContactScreen from '../components/accountSetup/ContactScreen';
import BankScreen from '../components/accountSetup/BankScreen';
import DemoScreen from '../components/accountSetup/DemoScreen';
import ReviewScreen from '../components/accountSetup/ReviewScreen';

const stepNames = [
  'accountStepPersonal',
  'accountStepContact',
  'accountStepBank',
  'accountStepDemo',
  'accountStepReview',
];

// Icons for each step
const stepIcons = [
  'person-outline',
  'call-outline',
  'business-outline',
  'document-text-outline',
  'clipboard-outline',
];

// Formik initial values
const initialValues = {
  fullName: '',
  identity: '',
  birthDate: '',
  gender: '',
  nationality: '',
  email: '',
  mobile: '',
  address: '',
  bankName: '',
  accountNumber: '',
  iban: '',
  bankType: '',
  demo: '',
};

export default function AccountSetup({ navigation }) {

  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const [step, setStep] = useState(0);

  const [maxReachedStep, setMaxReachedStep] = useState(0);

  const [isNationalityOne, setIsNationalityOne] = useState(false);

  const [isAnimating, setIsAnimating] = useState(false);

  // Animation values for connecting lines
  const lineAnimations = useRef(
    stepNames.slice(1).map(() => new Animated.Value(0))
  ).current;

  // Stepper colors
  const primary = '#087DE3';
  const success = '#16A34A';

  const surface = theme.background === '#FFFFFF'
    ? '#F1F5F9'
    : `${theme.text}0D`;

  const border = 'rgba(128, 145, 175, 0.35)';

  // Registration function
  const handleFinalSubmit = async (values, actions) => {

    try {

      Alert.alert(
        t('accountReviewComplete'),
        t('accountDetailsReady'),
        [
          {
            text: 'OK',
            onPress: () => {
              navigation.getParent().reset({
                index: 0,
                routes: [{ name: 'Login' }],
              });
            },
          },
        ],
        { cancelable: false }
      );

    } catch (error) {

      Alert.alert(
        t('accountError'),
        t('accountSetupFailed')
      );

    } finally {

      actions.setSubmitting(false);

    }
  };

  return (

    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: theme.background,
      }}
    >

      <KeyboardAvoidingView
        style={{ flex: 1 }}
       behavior={Platform.OS === 'ios' ? 'padding': 'height'}
        keyboardVerticalOffset={0}
      >

        <Formik
          initialValues={initialValues}

          validate={(values) =>
            validateAccountSetup(step, values)
          }

          onSubmit={handleFinalSubmit}
        >

          {({
            values,
            setErrors,
            setTouched,
            submitForm,
            isSubmitting,
          }) => {

            // NEXT BUTTON
            const handleNext = () => {
            
              const errors = validateAccountSetup(step, values);

              // Validate current form
              if (Object.keys(errors).length > 0) {

                setErrors(errors);

                const touchedFields = {};

                Object.keys(errors).forEach((key) => {
                  touchedFields[key] = true;
                });

                setTouched(touchedFields, false);

                return;
              }

              setErrors({});
              if (step < maxReachedStep) {

                setStep((previous) => previous + 1);
                return;
              }

              setIsAnimating(true);

              Animated.timing(lineAnimations[step], {

                toValue: 25,

                duration: 650,

                easing: Easing.inOut(Easing.ease),

                

              }).start(({ finished }) => {

                if (finished) {
                  const nextStep = step + 1;

                  // Move to the next screen
                  setStep(nextStep);
                  setMaxReachedStep((previous) =>
                    Math.max(previous, nextStep)
                  );


                } else {

                  // Reset line if animation is interrupted
                  lineAnimations[step].setValue(0);

                }

                setIsAnimating(false);

              });

            };

            // BACK BUTTON
            const handleBack = () => {

              if (isAnimating || isSubmitting) return;

              setErrors({});

              setTouched({}, false);

              if (step > 0) {

                setStep((previous) => previous - 1);

              } else {

                navigation.goBack();

              }

            };

          
            const handleStepPress = (index) => {

              // Prevent clicking during animation or submission
              if (isAnimating || isSubmitting) return;

              if (index >= maxReachedStep) return; //uncheck

              if (index === step) return;

              // Clear previous validation errors
              setErrors({});

              setTouched({}, false);

              // Open the selected form screen
              setStep(index);

            };

            return (

              <VStack
                flex={1}
                px={18}
                pt={12}
                pb={10}
                space="lg"
              >

                {/* MAIN HEADER */}

                <HStack
                  alignItems="center"
                  justifyContent="space-between"
                >

                  <Text
                    color={theme.text}
                    fontSize={22}
                    fontWeight="$bold"
                  >
                    {t('accountSetupTitle')}
                  </Text>

                  {/* Step counter */}

                  <Box
                    bg={surface}
                    borderRadius={8}
                    px={12}
                    py={6}
                  >

                    <Text
                      color={primary}
                      fontSize={13}
                      fontWeight="$semibold"
                    >
                      {step + 1} / {stepNames.length}
                    </Text>

                  </Box>

                </HStack>

                {/* HORIZONTAL SCROLLVIEW ICON CONTAINER */}

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  style={{ flexGrow: 0 }}
                  contentContainerStyle={{
                    paddingVertical: 8,
                  }}
                >

                  <HStack alignItems="flex-start">

                    {stepNames.map((name, index) => {

                    
                      const completed = index < maxReachedStep;

                      const active = index === step;

                      return (

                        <React.Fragment key={name}>

                          {/* Make completed icons clickable */}

                          <Pressable

                            onPress={() => handleStepPress(index)}

                            //  Disable unchecked icons
                            disabled={
                              !completed ||
                              isAnimating ||
                              isSubmitting
                            }

                          >

                            <VStack
                              w={57}
                              alignItems="center"
                              space="sm"
                            >

                              {/* Step icon container */}

                              <Box
                                w={44}
                                h={44}
                                borderRadius={25}
                                alignItems="center"
                                justifyContent="center"
                                borderWidth={1}

                              
                                // Active screen is blue.
                                // Completed screens are green.
                                bg={
                                  active
                                    ? primary
                                    : completed
                                      ? success
                                      : surface
                                }

                                borderColor={
                                  active
                                    ? primary
                                    : completed
                                      ? success
                                      : border
                                }
                              >

                                <Ionicons

                                  // Keep checkmarks on completed steps
                                  name={
                                    completed
                                      ? 'checkmark'
                                      : stepIcons[index]
                                  }

                                  size={19}

                                  color={
                                    completed || active
                                      ? '#FFFFFF'
                                      : theme.text
                                  }
                                />

                              </Box>

                              {/* Step label */}

                              <Text
                                fontSize={11}
                                textAlign="center"

                                fontWeight={
                                  active ? '$bold' : '$medium'
                                }

                                //  Active step gets priority
                                color={
                                  active
                                    ? primary
                                    : completed
                                      ? success
                                      : theme.text
                                }

                                opacity={
                                  active || completed ? 1 : 0.6
                                }
                              >

                                {t(name)}

                              </Text>

                            </VStack>

                          </Pressable>

                          {/* Animated connecting lines */}

                          {index < stepNames.length - 1 && (

                            // Grey background of the line
                            <Box
                              w={25}
                              h={3}
                              mt={21}
                              borderRadius={5}
                              bg={border}
                              overflow="hidden"
                            >

                              {/* Animated green loading line */}

                              <Animated.View
                                style={{

                                  height: '100%',

                                  backgroundColor: success,

                                  borderRadius: 5,

                                  width: lineAnimations[index],

                                }}
                              />

                            </Box>

                          )}

                        </React.Fragment>

                      );

                    })}

                  </HStack>

                </ScrollView>

                <Box
                  h={1}
                  bg={border}
                  mb={2}
                />

                {/* CURRENT FORM */}

                <ScrollView
                  style={{ flex: 1 }}
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                  keyboardDismissMode="on-drag"

                  contentContainerStyle={{
                    paddingBottom: 20,
                  }}
                >

                  {step === 0 && (

                    <PersonalScreen
                      setIsNationalityOne={setIsNationalityOne}
                    />

                  )}

                  {step === 1 && <ContactScreen />}

                  {step === 2 && (

                    <BankScreen
                      isNationalityOne={isNationalityOne}
                    />

                  )}

                  {step === 3 && <DemoScreen />}

                  {step === 4 && <ReviewScreen />}

                </ScrollView>

                <Box h={1} bg={border} />

                <HStack space="md" alignItems="center">

                  {/* BACK BUTTON */}

                  <Button
                    flex={1}
                    h={48}
                    borderRadius={10}
                    variant="outline"
                    borderColor={border}
                    bg={surface}
                    onPress={handleBack}

                    isDisabled={isAnimating || isSubmitting}
                  >

                    <HStack
                      space="sm"
                      alignItems="center"
                    >

                      <Ionicons
                        name="arrow-back-outline"
                        size={18}
                        color={theme.text}
                      />

                      <ButtonText
                        color={theme.text}
                        fontSize={14}
                      >
                        {t('accountBack')}
                      </ButtonText>

                    </HStack>

                  </Button>

                  {/* NEXT / SUBMIT BUTTON */}

                  <Button
                    flex={2}
                    h={48}
                    bg={primary}
                    borderRadius={10}

                    // Disable during animation or form submission
                    isDisabled={isSubmitting || isAnimating}

                    onPress={
                      step === stepNames.length - 1
                        ? submitForm
                        : handleNext
                    }
                  >

                    <HStack
                      space="sm"
                      alignItems="center"
                    >

                      <ButtonText
                        color="#FFFFFF"
                        fontSize={14}
                        fontWeight="$semibold"
                      >

                        {step === stepNames.length - 1
                          ? t('accountSubmit')
                          : t('accountNext')}

                      </ButtonText>

                      <Ionicons
                        name={
                          step === stepNames.length - 1
                            ? 'checkmark-circle-outline'
                            : 'arrow-forward-outline'
                        }

                        size={20}
                        color="#FFFFFF"
                      />

                    </HStack>

                  </Button>

                </HStack>

              </VStack>

            );

          }}

        </Formik>

      </KeyboardAvoidingView>

    </SafeAreaView>

  );

}
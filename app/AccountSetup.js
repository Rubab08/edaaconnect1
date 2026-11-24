
import React, { useState } from 'react';
import { ScrollView, Alert } from 'react-native';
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
import ReviewScreen from '../components/accountSetup/ReviewScreen';

const stepNames = [
  'accountStepPersonal',
  'accountStepContact',
  'accountStepBank',
  'accountStepReview',
];

// Icons for each step
const stepIcons = [
  'person-outline',
  'call-outline',
  'business-outline',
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
};

export default function AccountSetup({ navigation }) {

  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const [step, setStep] = useState(0);

  const [isNationalityOne, setIsNationalityOne] = useState(false);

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
        t('accountDetailsReady')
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
            setStep((previous) => previous + 1);
          };

          // BACK BUTTON
          const handleBack = () => {

            setErrors({});

            if (step > 0) {
              setStep((previous) => previous - 1);
            } else {
              navigation.goBack();
            }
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
                    {step + 1} / 4
                  </Text>
                </Box>

              </HStack>

              {/* PROFESSIONAL ICON STEPPER */}

              <HStack
                alignItems="flex-start"
                justifyContent="space-between"
                mt={8}
                mb={8}
              >

                {stepNames.map((name, index) => {

                  // Check step status
                  const completed = index < step;
                  const active = index === step;

                  return (
                    <React.Fragment key={name}>

                      <VStack
                        flex={1}
                        alignItems="center"
                        space="sm"
                      >

                        {/* Step icon container */}

                        <Box
                          w={44}
                          h={44}
                          borderRadius={12}
                          alignItems="center"
                          justifyContent="center"
                          borderWidth={1}

                          bg={
                            completed
                              ? success
                              : active
                                ? primary
                                : surface
                          }

                          borderColor={
                            completed
                              ? success
                              : active
                                ? primary
                                : border
                          }
                        >

                          {/* Completed steps show checkmark */}

                          <Ionicons
                            name={
                              completed
                                ? 'checkmark'
                                : stepIcons[index]
                            }
                            size={22}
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
                          color={
                            completed
                              ? success
                              : active
                                ? primary
                                : theme.text
                          }
                          opacity={
                            active || completed ? 1 : 0.6
                          }
                        >
                          {t(name)}
                        </Text>

                      </VStack>

                      {/* Connecting lines */}

                      {index < stepNames.length - 1 && (
                        <Box
                          flex={0.3}
                          h={2}
                          mt={21}
                          borderRadius={5}
                          bg={
                            index < step
                              ? success
                              : border
                          }
                        />
                      )}

                    </React.Fragment>
                  );
                })}

              </HStack>

              <Box
                h={1}
                bg={border}
                mb={2}
              />

              {/* Current form */}

              <ScrollView
                style={{ flex: 1 }}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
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

                {step === 3 && <ReviewScreen />}

              </ScrollView>

              <Box h={1} bg={border} />

              <HStack space="md" alignItems="center">

                {/* Back button */}

                <Button
                  flex={1}
                  h={48}
                  borderRadius={10}
                  variant="outline"
                  borderColor={border}
                  bg={surface}
                  onPress={handleBack}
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

                {/* Next / Submit button */}

                <Button
                  flex={2}
                  h={48}
                  bg={primary}
                  borderRadius={10}
                  isDisabled={isSubmitting}

                  onPress={
                    step === 3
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
                      {step === 3
                        ? t('accountSubmit')
                        : t('accountNext')}
                    </ButtonText>

                    <Ionicons
                      name={
                        step === 3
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
    </SafeAreaView>
  );
}

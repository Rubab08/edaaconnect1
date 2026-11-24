
import React from 'react';

import {
  VStack,
  HStack,
  Box,
  Text,
  Input,
  InputField,
} from '@gluestack-ui/themed';

import { useFormikContext } from 'formik';
import { useAppTheme } from '../theme/ThemeManager';
import { useTranslation } from '../providers/LanguageContext';
import { Dropdown } from 'react-native-element-dropdown';
import Ionicons from '@expo/vector-icons/Ionicons';



export default function PersonalScreen({ setIsNationalityOne }) {

  const { theme } = useAppTheme();
  const { t } = useTranslation();

  // Colors
  const primary = '#087DE3';
  const surface = 'rgba(128, 145, 175, 0.10)';
  const border = 'rgba(128, 145, 175, 0.35)';
  const placeholderColor = '#8B96B1';
  const errorColor = '#EF4444';

  // Formik Context
  const {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    setFieldValue,
    setFieldTouched,
  } = useFormikContext();

  // Personal fields
  const fields = [
    {
      name: 'fullName',
      label: 'accountFullName',
      placeholder: 'accountEnterFullName',
    },
    {
      name: 'identity',
      label: 'accountNationalId',
      placeholder: 'accountEnterIdentity',
      keyboardType: 'numeric',
    },
    {
      name: 'birthDate',
      label: 'accountDateOfBirth',
      placeholder: 'accountDatePlaceholder',
    },
    {
      name: 'gender',
      label: 'accountGender',
      placeholder: 'accountEnterGender',
    },
  ];

  // Nationality dropdown
  const nationalityData = [
    {
      label: t('accountNationalityPakistani'),
      value: '1',
    },
    {
      label: t('accountNationalitySaudi'),
      value: '2',
    },
    {
      label: t('accountNationalityOther'),
      value: '3',
    },
  ];

  return (
    <VStack space="lg">

      {/* Section heading */}

      <HStack
        alignItems="center"
        space="md"
        mb={4}
      >

        <Box
          w={40}
          h={40}
          borderRadius={10}
          bg="rgba(8, 125, 227, 0.15)"
          alignItems="center"
          justifyContent="center"
        >
          <Ionicons
            name="person-outline"
            size={22}
            color={primary}
          />
        </Box>

        <Text
          flex={1}
          color={theme.text}
          fontSize={20}
          fontWeight="$semibold"
        >
          {t('accountPersonalInformation')}
        </Text>

      </HStack>

      {/* Input fields */}

      {fields.map((field) => {

        // Check field error
        const hasError = Boolean(
          touched[field.name] && errors[field.name]
        );

        return (
          <VStack key={field.name} space="xs">

            {/* Smaller field labels */}

            <Text
              color={theme.text}
              fontSize={theme.fonts.sizes.medium}
              fontWeight="$medium"
              opacity={0.85}
            >
              {t(field.label)}

              <Text color={primary}>
                {' *'}
              </Text>

            </Text>

            {/* Modern filled input */}

            <Input
              h={48}
              bg={surface}
              borderRadius={8}
              borderWidth={0}
              borderBottomWidth={1}
              borderColor={
                hasError ? errorColor : border
              }
              isInvalid={hasError}
              $focus={{
                borderColor: hasError
                  ? errorColor
                  : primary,
              }}
            >

              <InputField
                placeholder={t(field.placeholder)}
                placeholderTextColor={placeholderColor}
                fontSize={theme.fonts.sizes.medium}

                value={values[field.name]}
                onChangeText={handleChange(field.name)}
                onBlur={handleBlur(field.name)}

                keyboardType={
                  field.keyboardType || 'default'
                }

                color={theme.text}
              />

            </Input>

            {/* Error message with icon */}

            {hasError && (
              <HStack
                space="xs"
                alignItems="center"
              >
                <Ionicons
                  name="alert-circle-outline"
                  size={14}
                  color={errorColor}
                />

                <Text
                  flex={1}
                  color={errorColor}
                  fontSize={theme.fonts.sizes.small}
                >
                  {t(errors[field.name])}
                </Text>

              </HStack>
            )}

          </VStack>
        );
      })}

      {/* NATIONALITY DROPDOWN */}

      <VStack space="xs">
        <Text
          color={theme.text}
          fontSize={theme.fonts.sizes.medium}
          fontWeight="$medium"
          opacity={0.85}
        >
          {t('accountNationality')}

          <Text color={primary}>
            {' *'}
          </Text>

        </Text>

        <Dropdown
          style={{
            height: 48,
            backgroundColor: surface,
            borderRadius: 8,
            borderBottomWidth: 1,

            borderColor:
              touched.nationality && errors.nationality
                ? errorColor
                : border,

            paddingHorizontal: 12,
          }}

          placeholderStyle={{
            color: placeholderColor,
            fontSize: theme.fonts.sizes.medium,
          }}

          selectedTextStyle={{
            color: theme.text,
            fontSize: theme.fonts.sizes.medium,
          }}

          itemTextStyle={{
            color: theme.text,
            fontSize: theme.fonts.sizes.medium,
          }}

          containerStyle={{
            backgroundColor: theme.background,
            borderColor: border,
            borderRadius: 10,
          }}

          activeColor={surface}

          iconColor={placeholderColor}

          // Dropdown functionality
          data={nationalityData}

          labelField="label"
          valueField="value"

          placeholder={t('accountSelectNationality')}

          value={values.nationality}

          onChange={(item) => {

            
            const isNationalityOne = item.value === '1';

            setIsNationalityOne(isNationalityOne);
            
            setFieldValue('nationality', item.value); //save to formik for review and submission

            if (!isNationalityOne) {
              setFieldValue('bankType', '', false);
            }

          }}

          onBlur={() => {
            setFieldTouched('nationality', true);
          }}
        />

        {/* Nationality error styling */}

        {touched.nationality && errors.nationality && (
          <HStack space="xs" alignItems="center">

            <Ionicons
              name="alert-circle-outline"
              size={14}
              color={errorColor}
            />

            <Text
              flex={1}
              color={errorColor}
              fontSize={theme.fonts.sizes.small}
            >
              {t(errors.nationality)}
            </Text>

          </HStack>
        )}

      </VStack>

    </VStack>
  );
}

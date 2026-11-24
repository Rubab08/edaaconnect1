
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

// Import icons
import Ionicons from '@expo/vector-icons/Ionicons';
export default function BankScreen({ isNationalityOne }) {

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


  // Bank Type options
  const bankTypeData = [
    {
      label: t('accountLocalBank'),
      value: '1',
    },
    {
      label: t('accountInternationalBank'),
      value: '2',
    },
  ];

  // Bank fields
  const fields = [
    {
      name: 'bankName',
      label: 'accountBankName',
      placeholder: 'accountEnterBankName',
      required: true,
    },
    {
      name: 'accountNumber',
      label: 'accountNumber',
      placeholder: 'accountEnterAccountNumber',
      required: true,
    },
    {
      name: 'iban',
      label: 'accountIban',
      placeholder: 'accountEnterIban',
      required: isNationalityOne,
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
            name="business-outline"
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
          {t('accountBankInformation')}
        </Text>

      </HStack>

      {/* Bank input fields */}

      {fields.map((field) => {

        // Check field error
        const hasError = Boolean(
          touched[field.name] && errors[field.name]
        );

        return (
          <VStack key={field.name} space="xs">

            {/* Field label */}

            <Text
              color={theme.text}
              fontSize={theme.fonts.sizes.medium}
              fontWeight="$medium"
              opacity={0.85}
            >

              {t(field.label)}

              {/* Conditional IBAN indicator */}

              <Text
                color={
                  field.required
                    ? primary
                    : placeholderColor
                }
                fontSize={theme.fonts.sizes.small}
              >
                {field.required
                  ? ' *'
                  : ` ${t('accountOptional')}`}
              </Text>

            </Text>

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

                // Placeholder styling
                placeholder={t(field.placeholder)}
                placeholderTextColor={placeholderColor}
                fontSize={theme.fonts.sizes.medium}

                // Input functionality
                value={values[field.name]}
                onChangeText={handleChange(field.name)}
                onBlur={handleBlur(field.name)}

                autoCapitalize={
                  field.name === 'iban'
                    ? 'characters'
                    : 'none'
                }

                color={theme.text}
              />

            </Input>

            {/* Validation error with icon */}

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

      {/* BANK TYPE DROPDOWN */}

      <VStack space="xs">

        {/* Dropdown label with lock icon */}

        <HStack
          alignItems="center"
          justifyContent="space-between"
        >

          <Text
            color={theme.text}
            fontSize={theme.fonts.sizes.medium}
            fontWeight="$medium"
            opacity={0.85}
          >
            {t('accountBankType')}
          </Text>


          {!isNationalityOne && (
            <Ionicons
              name="lock-closed-outline"
              size={15}
              color={placeholderColor}
            />
          )}

        </HStack>

        <Dropdown
          style={{
            height: 48,
            backgroundColor: surface,
            borderRadius: 8,
            borderBottomWidth: 1,

            borderColor:
              isNationalityOne &&
              touched.bankType &&
              errors.bankType
                ? errorColor
                : border,

            paddingHorizontal: 12,

            // Faded appearance when locked
            opacity: isNationalityOne ? 1 : 0.5,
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

          // Dropdown menu
          containerStyle={{
            backgroundColor: theme.background,
            borderColor: border,
            borderRadius: 10,
          }}

          activeColor={surface}

          iconColor={placeholderColor}

          // Dropdown data
          data={bankTypeData}

          labelField="label"
          valueField="value"

          // Conditional placeholder
          placeholder={
            isNationalityOne
              ? t('accountSelectBankType')
              : t('accountBankTypeLocked')
          }

          value={values.bankType}

    
          disable={!isNationalityOne}

          onChange={(item) => {
            setFieldValue('bankType', item.value);
          }}

          onBlur={() => {
            setFieldTouched('bankType', true);
          }}
        />

        {/* Bank Type error styling */}

        {isNationalityOne &&
          touched.bankType &&
          errors.bankType && (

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
                {t(errors.bankType)}
              </Text>

            </HStack>
          )}

      </VStack>

    </VStack>
  );
}

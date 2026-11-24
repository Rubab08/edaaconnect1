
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

// UI CHANGE: Import icons
import Ionicons from '@expo/vector-icons/Ionicons';

export default function ContactScreen() {

  const { theme } = useAppTheme();
  const { t } = useTranslation();

  // UI CHANGE: Colors
  const primary = '#087DE3';
  const surface = 'rgba(128, 145, 175, 0.10)';
  const border = 'rgba(128, 145, 175, 0.35)';
  const placeholderColor = '#8B96B1';
  const errorColor = '#EF4444';

  // EXISTING: Formik Context
  const {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
  } = useFormikContext();

  // EXISTING: Contact fields
  const fields = [
    {
      name: 'email',
      label: 'accountEmail',
      placeholder: 'accountEnterEmail',
      keyboardType: 'email-address',
    },
    {
      name: 'mobile',
      label: 'accountMobile',
      placeholder: 'accountEnterMobile',
      keyboardType: 'phone-pad',
    },
    {
      name: 'address',
      label: 'accountAddress',
      placeholder: 'accountEnterAddress',
    },
  ];

  return (
    <VStack space="lg">

      {/* UI CHANGE: Section heading */}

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
            name="call-outline"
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
          {t('accountContactInformation')}
        </Text>

      </HStack>


      {/* EXISTING: Contact fields */}

      {fields.map((field) => {

        // UI CHANGE: Check field error
        const hasError = Boolean(
          touched[field.name] && errors[field.name]
        );

        return (
          <VStack key={field.name} space="xs">

            {/* UI CHANGE: Field label */}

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


            {/* UI CHANGE: Modern filled input */}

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

                // UI CHANGE: Placeholder styling
                placeholder={t(field.placeholder)}
                placeholderTextColor={placeholderColor}
                fontSize={theme.fonts.sizes.medium}

                // EXISTING: Input functionality
                value={values[field.name]}
                onChangeText={handleChange(field.name)}
                onBlur={handleBlur(field.name)}

                keyboardType={
                  field.keyboardType || 'default'
                }

                autoCapitalize={
                  field.name === 'email'
                    ? 'none'
                    : 'sentences'
                }

                color={theme.text}
              />

            </Input>


            {/* UI CHANGE: Validation error with icon */}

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

    </VStack>
  );
}

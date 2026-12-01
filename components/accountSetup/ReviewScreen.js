
import React, { useState } from 'react';
import { Pressable } from 'react-native';

import {
  VStack,
  HStack,
  Box,
  Text,
} from '@gluestack-ui/themed';

import { useFormikContext } from 'formik';
import { useAppTheme } from '../theme/ThemeManager';
import { useTranslation } from '../providers/LanguageContext';
import Ionicons from '@expo/vector-icons/Ionicons';

export default function ReviewScreen() {

  const { values } = useFormikContext();
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const [expandedSections, setExpandedSections] = useState({});

  //  Colors
  const primary = '#087DE3';
  const surface = 'rgba(128, 145, 175, 0.10)';
  const border = 'rgba(128, 145, 175, 0.35)';


  const sections = [

    {
      title: 'accountPersonalInformation',
      icon: 'person-outline',

      details: [
        ['accountFullName', values.fullName],
        ['accountIdentity', values.identity],
        ['accountDateOfBirth', values.birthDate],
        ['accountGender', values.gender],
        ['accountNationality', values.nationality],
      ],
    },

    {
      title: 'accountContactInformation',
      icon: 'call-outline',

      details: [
        ['accountEmail', values.email],
        ['accountMobile', values.mobile],
        ['accountAddress', values.address],
      ],
    },

    {
      title: 'accountBankInformation',
      icon: 'business-outline',

      details: [
        ['accountBankName', values.bankName],
        ['accountNumber', values.accountNumber],
        ['accountIban', values.iban],
        ['accountBankType', values.bankType],
      ],
    },

    {
      title: 'Demo Information',
      icon: 'document-text-outline',

       details: [
        ['Demo', values.demo],
  ],
},

  ];


  //  Convert dropdown values into labels

  const displayValue = (label, value) => {

    if (!value) {
      return t('accountNotProvided');
    }

    if (label === 'accountNationality') {

      const nationalityKey = {
        1: 'accountNationalityPakistani',
        2: 'accountNationalitySaudi',
        3: 'accountNationalityOther',
      }[value];

      return nationalityKey
        ? t(nationalityKey)
        : value;
    }

    if (label === 'accountBankType') {

      const bankTypeKey = {
        1: 'accountLocalBank',
        2: 'accountInternationalBank',
      }[value];

      return bankTypeKey
        ? t(bankTypeKey)
        : value;
    }

    return value;
  };


  return (
    <VStack space="lg">

      {/* Review heading */}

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
            name="clipboard-outline"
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
          {t('accountReviewDetails')}
        </Text>

      </HStack>


      {/* Display grouped review cards */}

      {sections.map((section) => {
        const isExpanded = Boolean(expandedSections[section.title]);

        return (
          <VStack
            key={section.title}
            bg={surface}
            borderWidth={1}
            borderColor={border}
            borderRadius={12}
            p={14}
            space="md"
          >
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: isExpanded }}
              onPress={() => {
                setExpandedSections((previous) => ({
                  ...previous,
                  [section.title]: !previous[section.title],
                }));
              }}
            >
              <HStack alignItems="center" space="sm">
                <Box
                  w={34}
                  h={34}
                  borderRadius={8}
                  bg="rgba(8, 125, 227, 0.15)"
                  alignItems="center"
                  justifyContent="center"
                >
                  <Ionicons
                    name={section.icon}
                    size={18}
                    color={primary}
                  />
                </Box>

                <Text
                  flex={1}
                  color={theme.text}
                  fontSize={16}
                  fontWeight="$semibold"
                >
                  {t(section.title)}
                </Text>

                <Ionicons
                  name={isExpanded ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color={theme.text}
                />
              </HStack>
            </Pressable>

            {isExpanded && (
              <>
                <Box h={1} bg={border} />

                {section.details.map(([label, value], index) => (
                  <VStack key={label} space="sm">
                    <HStack
                      justifyContent="space-between"
                      alignItems="flex-start"
                      space="md"
                      py={4}
                    >
                      <Text
                        flex={1}
                        color={theme.text}
                        opacity={0.65}
                        fontSize={theme.fonts.sizes.medium}
                      >
                        {t(label)}
                      </Text>

                      <Text
                        flex={1}
                        color={theme.text}
                        fontSize={theme.fonts.sizes.medium}
                        fontWeight="$medium"
                        textAlign="right"
                      >
                        {displayValue(label, value)}
                      </Text>
                    </HStack>

                    {index < section.details.length - 1 && (
                      <Box
                        h={1}
                        bg={border}
                        opacity={0.5}
                      />
                    )}
                  </VStack>
                ))}
              </>
            )}
          </VStack>
        );
      })}

    </VStack>
  );
}

import React from 'react';
import {
  VStack,
  Text,
  Input,
  InputField,
} from '@gluestack-ui/themed';

import { useFormikContext } from 'formik';
import { useAppTheme } from '../theme/ThemeManager';

export default function DemoScreen() {

  const { theme } = useAppTheme();

  const { values, handleChange, handleBlur } =
    useFormikContext();

  return (
    <VStack space="lg">

      <Text
        color={theme.text}
        fontSize={20}
        fontWeight="$semibold"
      >
        Demo Information
      </Text>

      <Input
        h={48}
        bg="rgba(128, 145, 175, 0.10)"
        borderRadius={8}
        borderWidth={0}
        borderBottomWidth={1}
        borderColor="rgba(128, 145, 175, 0.35)"
      >
        <InputField
          placeholder="Type anything"
          placeholderTextColor="#8B96B1"
          value={values.demo}
          onChangeText={handleChange('demo')}
          onBlur={handleBlur('demo')}
          color={theme.text}
          fontSize={theme.fonts.sizes.medium}
        />
      </Input>

    </VStack>
  );
}
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRoute } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { useAppTheme } from '../theme/ThemeManager';
import { useTranslation } from '../providers/LanguageContext';

export default function PortfolioBottomTabs({ navigation }) {
  const { theme, mode } = useAppTheme();
  const { t } = useTranslation();
  const route = useRoute();

  const tabs = [
    {
      label: t('navChat'),
      icon: 'chatbubble-ellipses-outline',
      route: 'Chat',
    },
    {
      label: t('statsAccountStatement'),
      icon: 'document-text-outline',
      route: 'TestScreen',
    },
    {
      label: t('navDemo'),
      icon: 'layers-outline',
      route: 'Demo',
    },
  ];

  return (
    <View
      style={{
        backgroundColor: theme.navBackground,
        flexDirection: 'row',
        borderTopWidth: 1,
        borderTopColor: theme.border,
        paddingVertical: 8,
      }}
    >
      {tabs.map((tab) => {
        const isActive = route.name === tab.route;
        const color = isActive
          ? theme.accent
          : mode === 'light'
            ? '#000000'
            : '#FFFFFF';

        return (
          <Pressable
            key={tab.route}
            style={{
              alignItems: 'center',
              justifyContent: 'center',
              flex: 1,
              minHeight: 48,
            }}
            onPress={() => navigation.navigate(tab.route)}
            accessibilityRole="button"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected: isActive }}
          >
            <Ionicons name={tab.icon} size={20} color={color} />
            <Text
              style={{
                color,
                fontSize: theme.fonts.sizes.tiny,
                marginTop: 4,
              }}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

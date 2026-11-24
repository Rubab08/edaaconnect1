import { useAppTheme } from '../components/theme/ThemeManager';
//import ThemeToggle from '../components/theme/ThemeToggle';
import React from 'react';
import { Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { useLoading } from '../components/providers/LoadingContext';
import { useTranslation } from '../components/providers/LanguageContext';

export default function HomeScreen({ navigation }) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const styles = createStyles(theme);
  const { setIsLoading } = useLoading();

  useEffect(() => {

    setIsLoading(false);
  }, [setIsLoading]);


  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle={theme.statusBarStyle} backgroundColor="transparent"/>

      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.getParent()?.openDrawer()}
          style={styles.menuButton}
        >
          <Ionicons name="menu" size={28} color={theme.text} />
        </Pressable>
        <Text style={styles.headerTitle}>{t('navHome')}</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.container}>
        <Text style={styles.eyebrow}>{t('homeWelcome')}</Text>
        <Text style={styles.title}>{t('navHome')}</Text>
        <Text style={styles.subtitle}>{t('homeSubtitle')}</Text>


        <Pressable
          style={styles.button}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.buttonText}>{t('homeBackToLogin')}</Text>
        </Pressable>
      </View>
    {/*<ThemeToggle />*/}
    </SafeAreaView>
  );
}

const createStyles = (theme) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  menuButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  headerTitle: {
    color: theme.text,
    fontSize: theme.fonts.sizes.large,
    fontWeight: theme.fonts.weights.bold,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  eyebrow: {
    color: theme.muted,
    fontSize: theme.fonts.sizes.medium,
    fontWeight: theme.fonts.weights.bold,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  title: {
    color: theme.text,
    fontSize: theme.fonts.sizes.large,
    fontWeight: theme.fonts.weights.bold,
    marginBottom: 8,
  },
  subtitle: {
    color: theme.muted,
    fontSize: theme.fonts.sizes.medium,
    lineHeight: 22,
    marginBottom: 24,
  },
  card: {
    backgroundColor: theme.surface,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: theme.border,
  },
  cardTitle: {
    color: theme.text,
    fontSize: theme.fonts.sizes.large,
    fontWeight: theme.fonts.weights.bold,
    marginBottom: 8,
  },
  cardText: {
    color: theme.muted,
    fontSize: theme.fonts.sizes.medium,
    lineHeight: 22,
  },
  button: {
    backgroundColor: theme.accent,
    borderRadius: 10,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: theme.text,
    fontSize: theme.fonts.sizes.medium,
    fontWeight: theme.fonts.weights.bold,
  },
});

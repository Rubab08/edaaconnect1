import React, { useRef } from 'react';
import { StyleSheet, Text, View, Alert } from 'react-native';
import UserInactivity from 'react-native-user-inactivity';
import { NavigationContainer, useNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createDrawerNavigator, DrawerContentScrollView } from '@react-navigation/drawer';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTranslation } from '../providers/LanguageContext';

import OnboardingScreen from '../../app/onboarding';
import LoginScreen from '../../app/login';
import RegisterScreen from '../../app/register';
import HomeScreen from '../../app/home';
import ChatScreen from '../../app/chat';
import ProfileScreen from '../../app/profile';
import SettingsScreen from '../../app/settings';
import TestScreen from '../../app/TestScreen';
import StatsScreen from '../../app/stats';
import DemoScreen from '../../app/demo';
import TutorialScreen from '../../app/tutorial';
import AccountSetup from '../../app/AccountSetup';

const Stack = createNativeStackNavigator();
const Drawer = createDrawerNavigator();
const Tabs = createBottomTabNavigator();

function CustomDrawerContent(props) {
  const { t } = useTranslation();
  const drawerItems = [
    { label: t('navHome'), target: 'HomeMain' },
    { label: t('navChat'), target: 'Chat' },
    { label: t('navPortfolio'), target: 'Stats' },
    { label: t('navDemo'), target: 'Demo' },
    { label: t('navTestScreen'), target: 'TestScreen' },
    { label: t('navLogin'), target: 'Login' },
    { label: t('navRegister'), target: 'Register' },
  ];

  return (
    <DrawerContentScrollView {...props} style={styles.drawerContent}>
      <View style={styles.drawerHeader}>
        <Text style={styles.drawerTitle}>{t('navMainMenu')}</Text>
      </View>

      {drawerItems.map((item) => (
        <View key={item.label} style={styles.drawerItemWrap}>
          <Text
            style={styles.drawerItem}
            onPress={() => {
              props.navigation.navigate(item.target);
            }}
          >
            {item.label}
          </Text>
        </View>
      ))}
    </DrawerContentScrollView>
  );
}

function HomeDrawer() {

const navigation = useNavigation();
const { t } = useTranslation();
const alertshown = useRef(false);

const handleInactivity = (isInactive) => {
  if (isInactive && !alertshown.current) {
    alertshown.current = true;
    Alert.alert(
      "session Expired",
      "You have been inactive for a while. Please log in again.",
      [
        {
          text: "OK",
          onPress: () => {
            navigation.navigate('Onboarding');
          },
        },
      ],
       { cancelable : false}
    );
    
  }
  if (!isInactive) {
      alertshown.current = false;
    }
  };
 




  return (


    <UserInactivity
      timeForInactivity={1800000}
      onAction={handleInactivity}
      style={{ flex: 1 }}
    >
    <Drawer.Navigator
      initialRouteName="HomeMain"
      screenOptions={{
        headerShown: false,
        drawerStyle: {
          width: 220,
        },
      }}
      drawerContent={(props) => <CustomDrawerContent {...props} />}
    >
      <Drawer.Screen name="HomeMain" component={HomeTabs} />
      <Drawer.Screen name="Chat" component={ChatScreen}
        options={{
          headerShown: true,
          headerTitle: t('navChat'),
          headerStyle: { backgroundColor: '#e2aeef' },
          headerTintColor: '#1F2937'
        }}

      />
      <Drawer.Screen 
        name="Stats" 
        component={StatsScreen}  
        options={({ navigation }) => ({ 
          headerShown: true,
          headerTitle: t('navPortfolio'),
          headerStyle: { backgroundColor: '#1A1B41' },
          headerTintColor: 'white',
          headerLeft: () => (
            <Ionicons
              name="menu"
              size={26}
              color="white"
              style={{ marginLeft: 5, marginRight: 20 }}
              onPress={() => navigation.openDrawer()} // <-- This will now work!
            />
          ),
          headerRight: () => (
            <View style={{ flexDirection: 'row', marginRight: 15 }}>
              <Ionicons name="search" size={24} color="white" style={{ marginRight: 14 }} />
              <Ionicons name="notifications-outline" size={24} color="white" />
            </View>
          ),
        })} 
      />
      <Drawer.Screen name="Demo" component={DemoScreen} />
      <Drawer.Screen name="TestScreen" component={TestScreen} />
    </Drawer.Navigator>
    </UserInactivity>
  );
}

function HomeTabs() {
  const { t } = useTranslation();
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#8b3dff',
        tabBarInactiveTintColor: '#64748b',
        tabBarStyle: {
          height: 68,
          paddingTop: 8,
          paddingBottom: 8,
          borderTopColor: '#e2e8f0',
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        tabBarIcon: ({ color, size }) => {
          const icons = {
            HomeMain: 'home-outline',
            Profile: 'person-outline',
            Settings: 'settings-outline',
          };

          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tabs.Screen name="HomeMain" component={HomeScreen} options={{ tabBarLabel: t('navHome') }} />
      <Tabs.Screen name="Profile" component={ProfileScreen} options={{ tabBarLabel: t('navProfile') }} />
      <Tabs.Screen name="Settings" component={SettingsScreen} options={{ tabBarLabel: t('navSettings') }} />
    </Tabs.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Onboarding" screenOptions={{ headerShown: true }}>
        <Stack.Screen 
          name="Onboarding" 
          component={OnboardingScreen} 
          options={{ headerShown: false }} 
        />
        <Stack.Screen name="Login"  component={LoginScreen} 
          options={{ headerShown: false }} 
        />
        <Stack.Screen name="Register" component={RegisterScreen}
        options={{headerShown: false}}
        />
        <Stack.Screen 
          name="Home" 
          component={HomeDrawer} 
          options={{ headerShown: false }} 
        />

        <Stack.Screen 
          name="Tutorial" 
          component={TutorialScreen}
          options={{ headerShown: false }}
        />

        <Stack.Screen
  name="AccountSetup"
  component={AccountSetup}
  options={{ headerShown: false }}
/>
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  drawerContent: {
    backgroundColor: '#7e48ae',
    paddingTop: 12,
  },
  drawerHeader: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  drawerTitle: {
    color: '#1b0835',
    fontSize: 17,
    fontWeight: '700',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(27, 8, 53, 0.12)',
  },
  drawerItemWrap: {
    paddingHorizontal: 20,
    paddingVertical: 40,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(27, 8, 53, 0.12)',
  },
  drawerItem: {
    color: '#1b0835',
    fontSize: 16,
    fontWeight: '600',
  },
});

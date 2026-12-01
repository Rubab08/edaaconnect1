import React, { useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Alert,
  Pressable,
  Switch,
} from 'react-native';

import UserInactivity from 'react-native-user-inactivity';

import {NavigationContainer, useNavigation,
} from '@react-navigation/native';

import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createDrawerNavigator,DrawerContentScrollView,} from '@react-navigation/drawer';

import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';

import Ionicons from '@expo/vector-icons/Ionicons';

import { useTranslation } from '../providers/LanguageContext';
import { useAppTheme,toggleTheme} from '../theme/ThemeManager';


// screen imports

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


// CUSTOM DRAWER CONTENT

function CustomDrawerContent(props) {

  const { t } = useTranslation();

  // Get current theme
  const { mode } = useAppTheme();

  const isDark = mode === 'dark';


  // Dynamic drawer colors

  const colors = {
    background: isDark ? '#15192C' : '#FFFFFF',
    text: isDark ? '#E2E8F0' : '#1E293B',
    muted: isDark ? '#A5ADC2' : '#64748B',
    border: isDark ? '#30364B' : '#E2E8F0',
    primary: '#7C3AED',
  };
  

  // Get currently active drawer route

  const activeRoute =
    props.state.routes[props.state.index]?.name;


  // Added icons to drawer items

  const drawerItems = [
    {
      label: t('navHome'),
      target: 'HomeMain',
      icon: 'home-outline',
    },
    {
      label: t('navChat'),
      target: 'Chat',
      icon: 'chatbubble-ellipses-outline',
    },
    {
      label: t('navPortfolio'),
      target: 'Stats',
      icon: 'wallet-outline',
    },
    {
      label: t('navDemo'),
      target: 'Demo',
      icon: 'layers-outline',
    },
    {
      label: t('navTestScreen'),
      target: 'TestScreen',
      icon: 'flask-outline',
    },
    {
      label: t('navLogin'),
      target: 'Login',
      icon: 'log-in-outline',
    },
    {
      label: t('navRegister'),
      target: 'Register',
      icon: 'person-add-outline',
    },
  ];


  return (
    <DrawerContentScrollView
      {...props}
      style={[
        styles.drawerContent,
        {
          backgroundColor: colors.background,
        },
      ]}

      //  Keep footer towards the bottom
      contentContainerStyle={{
        flexGrow: 1,
      }}

      showsVerticalScrollIndicator={false}
    >

      
      {/* PROFILE HEADER */}

      <View style={styles.drawerHeader}>

        {/* Profile icon */}

        <View style={styles.avatarContainer}>

          <Ionicons
            name="person-outline"
            size={25}
            color="#FFFFFF"
          />

        </View>


        {/* Welcome text */}

        <View style={styles.headerTextContainer}>

          <Text
            style={[
              styles.welcomeText,
              { color: colors.text },
            ]}
          >
            Welcome back
          </Text>

          <Text
            style={[
              styles.accountText,
              { color: colors.muted },
            ]}
          >
            My Account
          </Text>

        </View>


        {/*  Close drawer button */}

        <Pressable
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Close menu"
          onPress={() => {
            props.navigation.closeDrawer();
          }}
        >

          <Ionicons
            name="close-outline"
            size={25}
            color={colors.muted}
          />

        </Pressable>

      </View>


      {/* Header divider */}

      <View
        style={[
          styles.drawerDivider,
          { backgroundColor: colors.border },
        ]}
      />


      {/* Main menu heading */}

      <Text
        style={[
          styles.drawerTitle,
          { color: colors.muted },
        ]}
      >
        {t('navMainMenu')}
      </Text>


      
      {/* DRAWER ITEMS */}

      {drawerItems.map((item) => {

        // Check if the item is active

        const isActive =
          activeRoute === item.target;

        return (
          <Pressable
            key={item.target}

            //  Active item background
            style={[
              styles.drawerItemWrap,
              {
                backgroundColor: isActive
                  ? colors.primary
                  : 'transparent',
              },
            ]}

            accessibilityRole="button"

            accessibilityState={{
              selected: isActive,
            }}

            // navigation functionality
            onPress={() => {

              props.navigation.closeDrawer();

              props.navigation.navigate(
                item.target
              );

            }}
          >

            {/* NEW: Menu icon */}

            <Ionicons
              name={item.icon}
              size={22}
              color={
                isActive
                  ? '#FFFFFF'
                  : colors.muted
              }
            />


            {/* Menu label */}

            <Text
              style={[
                styles.drawerItem,
                {
                  color: isActive
                    ? '#FFFFFF'
                    : colors.text,
                },
              ]}
            >
              {item.label}
            </Text>


            {/* Arrow for active menu item */}

            {isActive && (
              <Ionicons
                name="chevron-forward"
                size={18}
                color="#FFFFFF"
              />
            )}

          </Pressable>
        );
      })}


      
      {/* DRAWER FOOTER */}

      <View style={styles.drawerFooter}>

        {/* Footer divider */}

        <View
          style={[
            styles.drawerDivider,
            {
              backgroundColor: colors.border,
            },
          ]}
        />


        {/*  Settings shortcut */}

        <Pressable
          style={styles.drawerItemWrap}

          onPress={() => {

            props.navigation.navigate(
              'HomeMain',
              {
                screen: 'Settings',
              }
            );

            props.navigation.closeDrawer();

          }}
        >

          <Ionicons
            name="settings-outline"
            size={22}
            color={colors.muted}
          />

          <Text
            style={[
              styles.drawerItem,
              { color: colors.text },
            ]}
          >
            {t('navSettings')}
          </Text>

        </Pressable>


        {/*  Dark mode switch */}

        <View style={styles.drawerItemWrap}>

          <Ionicons
            name={
              isDark
                ? 'moon-outline'
                : 'sunny-outline'
            }
            size={22}
            color={colors.muted}
          />

          <Text
            style={[
              styles.drawerItem,
              { color: colors.text },
            ]}
          >
            Dark Mode
          </Text>

          <Switch
            value={isDark}

            onValueChange={() => {
              toggleTheme();
            }}

            trackColor={{
              false: '#64748B',
              true: '#7C3AED',
            }}

            thumbColor="#FFFFFF"
          />

        </View>

      </View>

    </DrawerContentScrollView>
  );
}



// HOME DRAWER


function HomeDrawer() {

  const navigation = useNavigation();
  const { t } = useTranslation();

  //  Get theme mode for drawer background
  const { mode } = useAppTheme();

  const alertshown = useRef(false);


  // Existing session inactivity functionality

  const handleInactivity = (isInactive) => {

    if (isInactive && !alertshown.current) {

      alertshown.current = true;

      Alert.alert(
        'session Expired',
        'You have been inactive for a while. Please log in again.',
        [
          {
            text: 'OK',

            onPress: () => {
              navigation.navigate('Onboarding');
            },
          },
        ],

        { cancelable: false }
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

          // Wider modern drawer
          drawerStyle: {
            width: '78%',

            // Theme-based background
            backgroundColor:
              mode === 'dark'
                ? '#15192C'
                : '#FFFFFF',
          },

          //  Dark overlay behind drawer
          overlayColor: 'rgba(0, 0, 0, 0.55)',

        }}

        drawerContent={(props) => (
          <CustomDrawerContent {...props} />
        )}
      >

        {/*  Home screen */}

        <Drawer.Screen
          name="HomeMain"
          component={HomeTabs}
        />


        {/* Chat screen */}

        <Drawer.Screen
          name="Chat"
          component={ChatScreen}

          options={{
            headerShown: true,
            headerTitle: t('navChat'),

            headerStyle: {
              backgroundColor: '#e2aeef',
            },

            headerTintColor: '#1F2937',
          }}
        />


        {/* Portfolio screen */}

        <Drawer.Screen
          name="Stats"
          component={StatsScreen}

          options={({ navigation }) => ({

            headerShown: true,

            headerTitle: t('navPortfolio'),

            headerStyle: {
              backgroundColor: '#1A1B41',
            },

            headerTintColor: 'white',

            headerLeft: () => (
              <Ionicons
                name="menu"
                size={26}
                color="white"

                style={{
                  marginLeft: 5,
                  marginRight: 20,
                }}

                onPress={() => {
                  navigation.openDrawer();
                }}
              />
            ),

            headerRight: () => (

              <View
                style={{
                  flexDirection: 'row',
                  marginRight: 15,
                }}
              >

                <Ionicons
                  name="search"
                  size={24}
                  color="white"
                  style={{ marginRight: 14 }}
                />

                <Ionicons
                  name="notifications-outline"
                  size={24}
                  color="white"
                />

              </View>
            ),

          })}
        />


        {/*Demo screen */}

        <Drawer.Screen
          name="Demo"
          component={DemoScreen}
        />


        {/*  Test screen */}

        <Drawer.Screen
          name="TestScreen"
          component={TestScreen}
        />

      </Drawer.Navigator>

    </UserInactivity>
  );
}



// HOME TABS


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

          return (
            <Ionicons
              name={icons[route.name]}
              size={size}
              color={color}
            />
          );

        },

      })}
    >

      <Tabs.Screen
        name="HomeMain"
        component={HomeScreen}

        options={{
          tabBarLabel: t('navHome'),
        }}
      />

      <Tabs.Screen
        name="Profile"
        component={ProfileScreen}

        options={{
          tabBarLabel: t('navProfile'),
        }}
      />

      <Tabs.Screen
        name="Settings"
        component={SettingsScreen}

        options={{
          tabBarLabel: t('navSettings'),
        }}
      />

    </Tabs.Navigator>

  );
}



// MAIN APP NAVIGATOR


export default function AppNavigator() {

  return (

    <NavigationContainer>

      <Stack.Navigator

        initialRouteName="Onboarding"

        screenOptions={{
          headerShown: true,
        }}
      >

        <Stack.Screen
          name="Onboarding"
          component={OnboardingScreen}

          options={{
            headerShown: false,
          }}
        />

        <Stack.Screen
          name="Login"
          component={LoginScreen}

          options={{
            headerShown: false,
          }}
        />

        <Stack.Screen
          name="Register"
          component={RegisterScreen}

          options={{
            headerShown: false,
          }}
        />

        <Stack.Screen
          name="Home"
          component={HomeDrawer}

          options={{
            headerShown: false,
          }}
        />

        <Stack.Screen
          name="Tutorial"
          component={TutorialScreen}

          options={{
            headerShown: false,
          }}
        />

        <Stack.Screen
          name="AccountSetup"
          component={AccountSetup}

          options={{
            headerShown: false,
          }}
        />

      </Stack.Navigator>

    </NavigationContainer>

  );
}



//  MODERN DRAWER STYLING


const styles = StyleSheet.create({

  //  Removed fixed purple background

  drawerContent: {
    flex: 1,
  },


  //  Horizontal profile header

  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 22,
    gap: 12,
  },


  //  Circular profile icon

  avatarContainer: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
  },


  //  Header text container

  headerTextContainer: {
    flex: 1,
  },


  // Welcome heading

  welcomeText: {
    fontSize: 16,
    fontWeight: '700',
  },


  // Account subtitle

  accountText: {
    fontSize: 12,
    marginTop: 4,
  },


  //  Divider styling

  drawerDivider: {
    height: 1,
    marginHorizontal: 16,
    marginVertical: 12,
  },


  //  Main menu heading

  drawerTitle: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginHorizontal: 20,
    marginTop: 8,
    marginBottom: 12,
  },


  // Compact menu item container

  drawerItemWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 50,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginHorizontal: 12,
    marginVertical: 3,
    borderRadius: 10,
    gap: 12,
  },


  //  Menu text

  drawerItem: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
  },


  // Footer container

  drawerFooter: {
    marginTop: 'auto',
    paddingTop: 20,
    paddingBottom: 12,
  },

});
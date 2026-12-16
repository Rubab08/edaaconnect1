import React, { useState, useRef, useEffect } from 'react';

import { Alert } from 'react-native';

import { GestureHandlerRootView } from 'react-native-gesture-handler';

import UserInactivity from 'react-native-user-inactivity';

import { createNavigationContainerRef } from '@react-navigation/native';

import * as Notifications from 'expo-notifications';

import ActionSheetProvider from './components/providers/ActionSheetProvider';

import { UserProvider } from './components/providers/UserContext';

import AppNavigator from './components/navigation/AppNavigator';

import { LanguageProvider } from './components/providers/LanguageContext';

import { LoadingProvider } from './components/providers/LoadingContext';

import { GluestackUIProvider } from '@gluestack-ui/themed';

import { config } from '@gluestack-ui/config';

import {
  registerForPushNotifications,
} from './services/NotificationService';


// NAVIGATION REFERENCE

export const navigationRef = createNavigationContainerRef();


// NOTIFICATION HANDLER

Notifications.setNotificationHandler({

  handleNotification: async () => ({

    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,

  }),

});


export default function App() {

  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const [isSessionExpired, setIsSessionExpired] = useState(false);

  const expiredRef = useRef(false);


  // REGISTER FOR REMOTE PUSH NOTIFICATIONS

  useEffect(() => {

    const setupNotifications = async () => {

      try {

        const token = await registerForPushNotifications();

        if (token) {

          console.log('Expo Push Token:', token);

          //Alert.alert('Expo Push Token', token);

        } else {
          

          console.log('Push token was not generated');

        }

      } catch (error) {

        console.log('Push Notification Error:', error);

      }

    };

    setupNotifications();

  }, []);


  // NOTIFICATION RECEIVED LISTENER

  useEffect(() => {

    const subscription =
      Notifications.addNotificationReceivedListener(
        (notification) => {

          console.log(
            'Notification Received:',
            notification.request.content
          );

        }
      );

    return () => subscription.remove();

  }, []);


  // NOTIFICATION PRESSED LISTENER

  useEffect(() => {

    const subscription =
      Notifications.addNotificationResponseReceivedListener(
        (response) => {

          console.log(
            'Notification Pressed:',
            response.notification.request.content
          );

        }
      );

    return () => subscription.remove();

  }, []);


  // CHECK IF USER IS INSIDE HOME

  const handleNavigationChange = () => {

    if (!navigationRef.isReady()) return;

    const currentScreen =
      navigationRef.getCurrentRoute()?.name;

    setIsLoggedIn(currentScreen === 'Home');

  };


  // HANDLE SESSION TIMEOUT

  const handleInactivity = (isInactive) => {

    if (
      !isInactive ||
      !isLoggedIn ||
      expiredRef.current
    ) return;

    expiredRef.current = true;

    setIsSessionExpired(true);

    Alert.alert(

      'Session Expired',

      'Please log in again.',

      [
        {
          text: 'OK',

          onPress: () => {

            navigationRef.resetRoot({

              index: 0,

              routes: [{ name: 'Onboarding' }],

            });

            setIsLoggedIn(false);

            setIsSessionExpired(false);

            expiredRef.current = false;

          },

        },

      ],

      { cancelable: false }

    );

  };


  return (

    <GestureHandlerRootView style={{ flex: 1 }}>

      <GluestackUIProvider config={config}>

        <LanguageProvider>

          <UserProvider>

            <ActionSheetProvider>

              <LoadingProvider>

                <UserInactivity

                  timeForInactivity={1800000}

                  onAction={handleInactivity}

                  isActive={
                    isLoggedIn && !isSessionExpired
                  }

                  style={{ flex: 1 }}

                >

                  <AppNavigator

                    navigationRef={navigationRef}

                    onNavigationChange={
                      handleNavigationChange
                    }

                    onNavigationReady={
                      handleNavigationChange
                    }

                  />

                </UserInactivity>

              </LoadingProvider>

            </ActionSheetProvider>

          </UserProvider>

        </LanguageProvider>

      </GluestackUIProvider>

    </GestureHandlerRootView>

  );

}
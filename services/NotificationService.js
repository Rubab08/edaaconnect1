import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Handle notifications when the app is in foreground

Notifications.setNotificationHandler({

  handleNotification: async () => ({

    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,

  }),

});


// Register device for remote push notifications

export const registerForPushNotifications = async () => {

  try {

    // Currently support Android only

    if (Platform.OS !== 'android') {

      console.log('FCM registration is currently Android only');

      return null;

    }


    // Create Android notification channel

    await Notifications.setNotificationChannelAsync(

      'profile-channel',

      {

        name: 'General Notifications',

        importance: Notifications.AndroidImportance.MAX,

        vibrationPattern: [0, 250, 250, 250],

        sound: 'default',

      }

    );


    // Check existing notification permission

    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();

    let finalStatus = existingStatus;


    // Request notification permission

    if (existingStatus !== 'granted') {

      const { status } =
        await Notifications.requestPermissionsAsync();

      finalStatus = status;

    }


    // Check if permission is granted

    if (finalStatus !== 'granted') {

      console.log('Notification permission denied');

      return null;

    }


    // Generate native Firebase FCM device token

    const deviceToken =
      await Notifications.getDevicePushTokenAsync();


    // Validate Android FCM token

    if (
      deviceToken.type !== 'android' ||
      typeof deviceToken.data !== 'string'
    ) {

      console.log('Invalid FCM token');

      return null;

    }


    const fcmToken = deviceToken.data;


    console.log('FCM token generated successfully');


    return fcmToken;


  } catch (error) {

    console.log('Notification Error:', error);

    return null;

  }

};
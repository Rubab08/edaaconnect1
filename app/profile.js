import { useAppTheme } from '../components/theme/ThemeManager';

import React, { useCallback, useState } from 'react';

import {
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  Switch,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import axios from 'axios';

import { useUser } from '../components/providers/UserContext';
import { useTranslation } from '../components/providers/LanguageContext';
import CustomActionSheet from '../components/CustomActionSheet';

import * as ImagePicker from 'expo-image-picker';


export default function ProfileScreen({ navigation }) {

  const { theme, mode, setTheme } = useAppTheme();

  const styles = createStyles(theme);

  const [storedIdentity, setStoredIdentity] = useState('');
  const [profilePic, setProfilePic] = useState(null);
  const [logoutVisible, setLogoutVisible] = useState(false);

  const { nin } = useUser();

  const { t, language, setLanguage } = useTranslation();


  const text = {
    storedId: t('ninLabel') || 'ID',
  };


  // REUSABLE MENU ITEM

  const renderMenuItem = (
    icon,
    title,
    value,
    onPress,
    showSwitch = false,
    switchValue = false,
    onSwitchChange
  ) => (

    <View style={styles.menuItem}>


      {/* LEFT ICON */}

      <Ionicons
        name={icon}
        size={24}
        color={theme.accent}
        style={styles.menuIcon}
      />


      {/* TITLE AND CURRENT VALUE */}

      <View style={styles.menuTextContainer}>

        <Text style={styles.menuTitle}>
          {title}
        </Text>

        {value ? (

          <Text style={styles.menuValue}>
            {value}
          </Text>

        ) : null}

      </View>


      {/* SWITCH OR CHEVRON */}

      {showSwitch ? (

        <Switch
          value={switchValue}
          onValueChange={onSwitchChange}
          accessibilityLabel={title}
          trackColor={{
            false: theme.border,
            true: theme.accent,
          }}
          thumbColor="#FFFFFF"
          ios_backgroundColor={theme.border}
        />

      ) : (

        <Pressable
          onPress={onPress}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={title}
        >

          <Ionicons
            name="chevron-forward"
            size={22}
            color={theme.muted}
          />

        </Pressable>

      )}

    </View>

  );


  // LOAD SAVED IDENTITY

  useFocusEffect(

    useCallback(() => {

      const loadCredentials = async () => {

        try {

          const savedId = await AsyncStorage.getItem(
            'saved_identity'
          );

          if (savedId !== null) {

            setStoredIdentity(savedId);

          }

        } catch (error) {

          console.error(
            'Error loading credentials',
            error
          );

        }

      };

      loadCredentials();

    }, [])

  );


  // PICK AND UPLOAD PROFILE IMAGE

  const PickAndUploadImage = async () => {

    let result = await ImagePicker.launchImageLibraryAsync({

      mediaTypes: ImagePicker.MediaTypeOptions.Images,

      allowsEditing: true,

      aspect: [1, 1],

      quality: 0.8,

    });


    if (!result.canceled) {

      const uri = result.assets[0].uri;


      // SHOW LOCAL IMAGE

      setProfilePic(uri);


      // FORM DATA FOR BACKEND

      const formData = new FormData();

      formData.append('photo', {

        uri:
          Platform.OS === 'ios'
            ? uri.replace('file://', '')
            : uri,

        name: 'profile.jpg',

        type: 'image/jpeg',

      });


      formData.append(
        'userId',
        storedIdentity || nin || 'unknown'
      );


      try {

        const response = await axios.post(

          'http://192.168.5.196:3000/api/upload-profile-pic',

          formData,

          {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          }

        );


        setProfilePic(response.data.imageUrl);

        Alert.alert(
          'Success',
          'Profile picture updated!'
        );

      } catch (error) {

        console.error('Upload error:', error);

        Alert.alert(
          'Error',
          'Failed to upload image.'
        );

      }

    }

  };
// HANDLE LOGOUT
      const handleLogout = () => {

       setLogoutVisible(false);

      navigation.reset({
        index: 0,
      routes: [{ name: 'Onboarding' }],
     });

       };


  return (

    <SafeAreaView style={styles.safeArea}>

      <StatusBar
        barStyle={theme.statusBarStyle}
        backgroundColor={theme.surfaceAlt}
      />


      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >


        {/* PROFILE SECTION */}

        <View style={styles.heading}>


          {/* PROFILE PICTURE */}

          <Pressable
            onPress={PickAndUploadImage}
            style={styles.profilePicContainer}
          >

            {profilePic ? (

              <Image
                source={{ uri: profilePic }}
                style={styles.profilePic}
              />

            ) : (

              <View style={styles.profilePicPlaceholder}>

                <Text style={styles.profilePicText}>
                  +
                </Text>

              </View>

            )}

          </Pressable>


          {/* PROFILE DETAILS */}

          <View style={styles.profileDetails}>

            <Text style={styles.eyebrow}>

              {text.storedId}: {nin || storedIdentity || 'None'}

            </Text>

          </View>

        </View>


        {/* KYC FORM */}

        {renderMenuItem(

          'list-outline',

          t('kycForm'),

          null,

          () => navigation.navigate('AccountSetup')

        )}

        {/* LOGIN */}

        {renderMenuItem(

          'log-in-outline',

          t('navLogin'),

          null,

          () => navigation.navigate('Login')

        )}

        {/* Logout */}

         {renderMenuItem(

          'log-out-outline',

          t('profileLogout'),

          null,
            () => setLogoutVisible(true)

        )}


        {/* THEME SWITCH */}

        {renderMenuItem(

          mode === 'dark'
            ? 'moon-outline'
            : 'sunny-outline',

          t('profileTheme'),

          mode === 'dark'
            ? t('profileDark')
            : t('profileLight'),

          null,

          true,

          mode === 'dark',

          (value) => setTheme(
            value ? 'dark' : 'light'
          )

        )}


        {/* LANGUAGE SWITCH */}

        {renderMenuItem(

          'language-outline',

          t('profileLanguage'),

          language === 'en'
            ? t('profileEnglish')
            : t('profileArabic'),

          null,

          true,

          language === 'ar',

          (value) => setLanguage(
            value ? 'ar' : 'en'
          )

        )}

      </ScrollView>

       {/* LOGOUT ACTION SHEET */}

      <CustomActionSheet
        visible={logoutVisible}

        onClose={() => setLogoutVisible(false)}

        title="Logout"

        message="Are you sure you want to logout?"

        icon="log-out-outline"

        cancelText="OK"

        confirmText="Logout"

        confirmColor={theme.accent}

        onConfirm={handleLogout}

      />

    </SafeAreaView>

  );

}


// STYLES

const createStyles = (theme) => StyleSheet.create({

  safeArea: {
    flex: 1,
    backgroundColor: theme.background,
  },


  content: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 32,
  },


  // PROFILE SECTION

  heading: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 12,
    width: '100%',
    maxWidth: 520,
    marginBottom: 22,
  },


  profileDetails: {
    width: '100%',
    alignItems: 'center',
  },


  eyebrow: {
    color: theme.accent,
    fontSize: theme.fonts.sizes.small,
    fontWeight: theme.fonts.weights.bold,
    letterSpacing: 2,
    marginBottom: 8,
    textAlign: 'center',
  },


  // PROFILE PICTURE

  profilePicContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    overflow: 'hidden',
    backgroundColor: theme.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: theme.border,
  },


  profilePic: {
    width: '100%',
    height: '100%',
  },


  profilePicPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },


  profilePicText: {
    color: theme.accent,
    fontSize: theme.fonts.sizes.large,
    fontWeight: theme.fonts.weights.bold,
  },


  // MENU ROW WITHOUT BOX

  menuItem: {
    width: '100%',
    maxWidth: 520,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 14,
    minHeight: 65,
    gap: 14,
    marginBottom: 7,
  },


  // LEFT ICON

  menuIcon: {
    width: 30,
    textAlign: 'center',
  },


  // TITLE AND VALUE CONTAINER

  menuTextContainer: {
    flex: 1,
    gap: 4,
  },


  // MENU TITLE

  menuTitle: {
    color: theme.text,
    fontSize: theme.fonts.sizes.medium,
    fontWeight: theme.fonts.weights.semibold,
  },


  // CURRENT THEME OR LANGUAGE

  menuValue: {
    color: theme.muted,
    fontSize: theme.fonts.sizes.small,
  },

});
import { useAppTheme } from '../components/theme/ThemeManager';
//import ThemeToggle from '../components/theme/ThemeToggle';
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
   useWindowDimensions,
 } from 'react-native';
 import { Carousel } from 'react-native-reanimated-carousel';
 import { SafeAreaView } from 'react-native-safe-area-context';
 import AsyncStorage from '@react-native-async-storage/async-storage';
 import { useFocusEffect } from '@react-navigation/native';
 import axios from 'axios';
 import * as Notifications from 'expo-notifications';
 import { useUser } from '../components/providers/UserContext';
 import { useTranslation } from '../components/providers/LanguageContext';
 import * as ImagePicker from 'expo-image-picker';

 Notifications.setNotificationHandler({
    handleNotification: async () => ({
     shouldShowAlert: true,
     shouldPlaySound: true,
     shouldSetBadge: false,
     shouldShowBanner: true,
     shouldShowList: true,
   }),
 });

 const slides = [
   { id: 'flower1', title: 'Daisy', image: require('../assets/flower1.png') },
   { id: 'flower2', title: 'Hibiscus', image: require('../assets/flower2.png') },
   { id: 'flower3', title: 'Sunflower', image: require('../assets/flower3.png') },
   { id: 'flower4', title: 'Tulip', image: require('../assets/flower4.png') },
 ];


 export default function ProfileScreen() {
  const { theme } = useAppTheme();
  const styles = createStyles(theme);
   const [currentSlide, setCurrentSlide] = useState(0);
   const { width } = useWindowDimensions();
   const carouselWidth = Math.max(width - 40, 0);
   const [storedIdentity, setStoredIdentity] = useState('');
   const [storedPassword, setStoredPassword] = useState('');
   // const [apiResponse, setApiResponse] = useState('');
   const [profilePic, setProfilePic] = useState(null);
   const { nin , password } = useUser();
   const { t } = useTranslation();

   const text = {
     title: t('flowersTitle'),
     storedId: t('ninLabel') || 'ID',
     storedPass: t('password') || 'Password',
     welcome: 'Welcome!',
     welcomeBody: 'Good to see you.',
   };

   useFocusEffect(
     useCallback(() => {
       const loadCredentials = async () => {
         try {
           const savedId = await AsyncStorage.getItem('saved_identity');
           const savedPass = await AsyncStorage.getItem('saved_password');

           if (savedId !== null) setStoredIdentity(savedId);
           if (savedPass !== null) setStoredPassword(savedPass);
         } catch (error) {
           console.error('Error loading credentials', error);
         }
       };

       loadCredentials();
     }, [])
   );
      const PickAndUploadImage = async ()=>{
      
        let result = await ImagePicker.launchImageLibraryAsync({
         mediaTypes: ImagePicker.MediaTypeOptions.Images,
         allowsEditing: true,
         aspect : [1,1],
         quality: 0.8

        });
         if(!result.canceled){
             const uri = result.assets[0].uri;
             setProfilePic(uri); // Show local 


             //form data for backend
             const formData = new FormData();
      formData.append('photo', {
        uri: Platform.OS === 'ios' ? uri.replace('file://', '') : uri,
        name: 'profile.jpg',
        type: 'image/jpeg',

         });
         formData.append('userId', storedIdentity || nin || 'unknown');

         try {
        
        const response = await axios.post('http://192.168.5.196:3000/api/upload-profile-pic', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });

        setProfilePic(response.data.imageUrl); 
        Alert.alert('Success', 'Profile picture updated!');
      } catch (error) {
        console.error('Upload error:', error);
        Alert.alert('Error', 'Failed to upload image.');
      }
    }
   };

      
   /*
   const handleGetdata = async () => {
      try {
        const response = await axios.get('https://jsonplaceholder.typicode.com/posts/1')
    
    setApiResponse(JSON.stringify(response.data));
  } catch (error) {
    console.error('Error retrieving data', error);
    Alert.alert('Error','Failed to retrieve data');
  }
};

    const handlePostData = async () => {
      try {
        const response = await axios.post('https://jsonplaceholder.typicode.com/posts', {
          title: 'user',
          body: 'posting data',
          userId:1,
        });
        setApiResponse(JSON.stringify(response.data));
      } catch (error) {
        console.error('Error posting data', error);
        Alert.alert('Error', 'Failed to post data.');
      }
    };
    */

   const handleWelcomeNotification = async () => {
     if (Platform.OS !== 'ios') return;

       try {
         await Notifications.scheduleNotificationAsync({
           content: {
             title: text.welcome,
             body: text.welcomeBody,
             sound: true,
           },
           trigger: 
             null,
           
         });
       } catch (error) {
         console.error('Error scheduling notification', error);
         Alert.alert('Notification error', 'The notification could not be scheduled.');
       }
   }; 

   return (
     <SafeAreaView style={styles.safeArea}>
       <StatusBar barStyle={theme.statusBarStyle} backgroundColor={theme.surfaceAlt} />
       <ScrollView contentContainerStyle={styles.content}>

        <View style={styles.heading}>
          <View style={styles.profileDetails}>
            <Text style={styles.eyebrow}>
              {text.storedId}: { nin || storedIdentity  || 'None'}
            </Text>
            <Text style={styles.eyebrow}>
              {text.storedPass}: {password || storedPassword || 'None'}
            </Text>
          </View>

          {/* Profile Picture at Top Right */}
          <Pressable onPress={PickAndUploadImage} style={styles.profilePicContainer}>
            {profilePic ? (
              <Image source={{ uri: profilePic }} style={styles.profilePic} />
            ) : (
              <View style={styles.profilePicPlaceholder}>
                <Text style={styles.profilePicText}>+</Text>
              </View>
            )}
          </Pressable>
        </View>


         {/*
         <View style={styles.apiButtonsContainer}>
           <Pressable style={styles.actionBtn} onPress={handleGetdata}>
             <Text style={styles.btnText}>Get Data</Text>
            </Pressable>
            <Pressable styles={styles.actionBtn} onPress={handlePostData}>
             <Text style={styles.btnText}>Post Data</Text>
           </Pressable>
         </View>
         {apiResponse !==''&&(
        <View style={styles.responseContainer}>
          <Text style={styles.responseText}>{apiResponse}</Text>
        </View>
         ) 
        }
         */}
                

         <Text style={styles.title}>{text.title}</Text>
         <View style={styles.carouselFrame}>
           <Carousel
             data={slides}
             style={{ width: carouselWidth, height: 300 }}
             layout={{ type: 'parallax', offset: 70, scale: 0.85, adjacentScale: 0.67 }}
             loop
             autoplay
             autoplayInterval={3000}
             animation={{ type: 'timing', duration: 650 }}
             keyExtractor={(item) => item.id}
             onSnapToItem={setCurrentSlide}
             renderItem={({ item }) => (
               <View style={styles.slide}>
                 <View style={styles.imageContainer}>
                   <Image
                     source={item.image}
                     style={styles.image}
                     blurRadius={item.id === slides[currentSlide].id ? 0 : 5}
                   />
                   <View style={styles.imageCaption}>
                     <Text style={styles.imageTitle}>{item.title}</Text>
                   </View>
                 </View>
               </View>
             )}
           />
         </View>

         {Platform.OS === 'ios' && (
           <Pressable
             accessibilityRole="button"
             onPress={handleWelcomeNotification}
             style={styles.notificationsBtn}
           >
             <Text style={styles.btnText}>Notify me</Text>
           </Pressable>
         )}
       </ScrollView>
     {/*<ThemeToggle />*/}
    </SafeAreaView>
   );
 }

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
   heading: {
     flexDirection: 'row',
     alignItems: 'center',
     justifyContent: 'space-between',
     gap: 16,
     width: '100%',
     maxWidth: 520,
     marginBottom: 22,
   },
   profileDetails: {
     flex: 1,
   },
   eyebrow: {
     color: theme.accent,
     fontSize: theme.fonts.sizes.small,
     fontWeight: theme.fonts.weights.bold,
     letterSpacing: 2,
     marginBottom: 8,
   },
   title: {
     color: theme.text,
     fontSize: theme.fonts.sizes.large,
     fontWeight: theme.fonts.weights.bold,
     marginBottom: 16,
   },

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

apiButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 520,
    marginBottom: 20,
  },
  actionBtn: {
    backgroundColor: theme.accent,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    flex: 0.48,
    alignItems: 'center',
  },
  responseContainer: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: theme.surface,
    padding: 15,
    borderRadius: 12,
    marginBottom: 24,
  },
  responseText: {
    color: theme.text,
    fontSize: theme.fonts.sizes.medium,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
   notificationsBtn: {
     backgroundColor: theme.accent,
     paddingVertical: 14,
     paddingHorizontal: 24,
     borderRadius: 12,
     marginTop: 24,
     width: '100%',
     maxWidth: 520,
     alignItems: 'center',
   },
   btnText: {
     color: theme.text,
     fontSize: theme.fonts.sizes.medium,
     fontWeight: theme.fonts.weights.bold,
   },
   carouselFrame: {
     width: '100%',
     alignItems: 'center',
     overflow: 'hidden',
     borderRadius: 24,
   },
   slide: {
     flex: 1,
     paddingHorizontal: 2,
     paddingVertical: 2,
   },
   imageContainer: {
     flex: 1,
     overflow: 'hidden',
     borderRadius: 22,
     backgroundColor: theme.surface,
   },
   image: {
     width: '100%',
     height: '100%',
   },
   imageCaption: {
     position: 'absolute',
     right: 0,
     bottom: 0,
     left: 0,
     paddingHorizontal: 18,
     paddingVertical: 18,
     backgroundColor: 'rgba(177, 182, 212, 0.7)',
   },
   imageTitle: {
     color: theme.text,
     fontSize: theme.fonts.sizes.large,
     fontWeight: theme.fonts.weights.bold,
   },
 });

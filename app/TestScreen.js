import React, { useState, useEffect, useRef } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StatusBar,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';

import { useAppTheme } from '../components/theme/ThemeManager';
import { useTranslation } from '../components/providers/LanguageContext';
import PortfolioBottomTabs from '../components/navigation/PortfolioBottomTabs';

import { getRequest, postRequest } from '../components/mainURL.js';

import {
  GET_USERS,
  SAVE_USER,
  GET_DEPARTMENT,
  SAVE_DEPARTMENT,
} from '../components/EndPoints.js';

import {
  Gesture,
  GestureDetector,
} from 'react-native-gesture-handler';

import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
  runOnUI,
} from 'react-native-reanimated';


// SWIPE TO DELETE COMPONENT

const DELETE_BUTTON_WIDTH = 85;

function SwipeableItem({ children, onDelete, backgroundColor }) {

  const translateX = useSharedValue(0);
  const startX = useSharedValue(0);
  const itemWidth = useSharedValue(0);
  const isDeleting = useSharedValue(false);

  // Delete item with animation
  const deleteItem = () => {
    'worklet';

    if (isDeleting.value || itemWidth.value <= 0) return;

    isDeleting.value = true;

    translateX.value = withTiming(
      -itemWidth.value,
      { duration: 250 },
      (finished) => {
        if (finished) {
          runOnJS(onDelete)();
        } else {
          isDeleting.value = false;
        }
      }
    );
  };

  // Horizontal swipe gesture
  const swipeGesture = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .failOffsetY([-15, 15])

    .onStart(() => {
      startX.value = translateX.value;
    })

    .onUpdate((event) => {

      if (isDeleting.value) return;

      translateX.value = Math.max(
        -itemWidth.value,
        Math.min(0, startX.value + event.translationX)
      );
    })

    .onEnd(() => {

      if (isDeleting.value) return;

      // Full swipe: automatically delete
      if (
        itemWidth.value > 0 &&
        translateX.value <= -itemWidth.value * 0.65
      ) {
        deleteItem();
      }

      // Partial swipe: show delete button
      else if (translateX.value < -40) {
        translateX.value = withTiming(
          -DELETE_BUTTON_WIDTH,
          { duration: 200 }
        );
      }

      // Small swipe: close card
      else {
        translateX.value = withTiming(0, {
          duration: 200,
        });
      }
    })

    .onFinalize((event, success) => {

      if (!success && !isDeleting.value) {
        translateX.value = withTiming(
          translateX.value < -40
            ? -DELETE_BUTTON_WIDTH
            : 0
        );
      }
    });

  // Move foreground card
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  // Hide red background when card is closed
  const deleteBackgroundStyle = useAnimatedStyle(() => ({
    opacity: translateX.value < -1 ? 1 : 0,
  }));

  return (
    <View
      style={swipeStyles.container}
      onLayout={(event) => {
        itemWidth.value = event.nativeEvent.layout.width;
      }}
    >

      {/* DELETE BACKGROUND */}
      <Animated.View
        style={[
          swipeStyles.deleteBackground,
          deleteBackgroundStyle,
        ]}
      >
        <TouchableOpacity
          style={swipeStyles.deleteButton}
          onPress={() => runOnUI(deleteItem)()}
        >
          <Ionicons
            name="trash-outline"
            size={24}
            color="#FFFFFF"
          />

          <Text style={swipeStyles.deleteText}>
            Delete
          </Text>
        </TouchableOpacity>
      </Animated.View>

      {/* FOREGROUND CARD */}
      <GestureDetector gesture={swipeGesture}>
        <Animated.View
          style={[
            swipeStyles.foreground,
            { backgroundColor },
            animatedStyle,
          ]}
        >
          {children}
        </Animated.View>
      </GestureDetector>

    </View>
  );
}


// MAIN SCREEN

export default function TestScreen({ navigation }) {

  const { theme, mode } = useAppTheme();
  const { t } = useTranslation();

  // Theme-based icon color
  const accent = mode === 'dark'
    ? '#C4B5FD'
    : '#6D28D9';

  const styles = createStyles(theme, accent);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [departmentName, setdepartmentName] = useState('');

  const [users, setUsers] = useState([]);
  const [department, setDepartment] = useState([]);

  // Generate unique local IDs
  const nextId = useRef(0);

  const assignUniqueIds = (data) => {
    return data.map((item) => ({
      ...item,
      localId: nextId.current++,
    }));
  };


  // FETCH DATA

  const loadScreenData = async () => {
    try {

      const usersData = await getRequest(GET_USERS);
      setUsers(assignUniqueIds(usersData));

      const deptData = await getRequest(GET_DEPARTMENT);
      setDepartment(assignUniqueIds(deptData));

    } catch (error) {
      console.error('Error fetching screen data:', error);
    }
  };


  useEffect(() => {

    let isMounted = true;

    Promise.all([
      getRequest(GET_USERS),
      getRequest(GET_DEPARTMENT),
    ])
      .then(([usersData, deptData]) => {

        if (!isMounted) return;

        setUsers(assignUniqueIds(usersData));
        setDepartment(assignUniqueIds(deptData));
      })

      .catch((error) => {
        console.error('Error fetching screen data:', error);
      });

    return () => {
      isMounted = false;
    };

  }, []);


  // SAVE USER

  const handleSaveUser = async () => {

    if (!name || !email) {
      Alert.alert(
        t('testError'),
        t('testEnterNameAndEmail')
      );
      return;
    }

    try {

      const response = await postRequest(
        SAVE_USER,
        { name, email }
      );

      if (
        response.status === 201 ||
        response.status === 200
      ) {

        Alert.alert(
          t('testSuccess'),
          t('testUserSaved')
        );

        setName('');
        setEmail('');

        loadScreenData();

      }

    } catch (error) {

      Alert.alert(
        t('testError'),
        t('testCouldNotSaveUser')
      );

    }

  };


  // SAVE DEPARTMENT

  const handleSaveDepartment = async () => {

    if (!departmentName) {

      Alert.alert(
        t('testError'),
        t('testEnterDepartmentName')
      );

      return;
    }

    try {

      const response = await postRequest(
        SAVE_DEPARTMENT,
        { departmentName }
      );

      if (
        response.status === 201 ||
        response.status === 200
      ) {

        Alert.alert(
          t('testSuccess'),
          t('testDepartmentSaved')
        );

        setdepartmentName('');

        loadScreenData();

      }

    } catch (error) {

      Alert.alert(
        t('testError'),
        t('testCouldNotSaveDepartment')
      );

    }

  };


  // DELETE SELECTED USER

  const handleDeleteUser = (selectedUser) => {

    setUsers((previousUsers) =>
      previousUsers.filter(
        (user) => user.localId !== selectedUser.localId
      )
    );
  };


  // DELETE SELECTED DEPARTMENT

  const handleDeleteDepartment = (selectedDepartment) => {

    setDepartment((previousDepartments) =>
      previousDepartments.filter(
        (dept) => dept.localId !== selectedDepartment.localId
      )
    );
    
  };


  return (

    //  Fix status bar background
    <SafeAreaView
      style={styles.container}
      edges={['top', 'bottom']}
    >

      <StatusBar
        barStyle={theme.statusBarStyle}
        backgroundColor={theme.background}
      />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >

        {/* ADD NEW USER SECTION */}

        <View style={styles.formSection}>

          {/* Heading with icon */}
          <View style={styles.headingRow}>

            <View style={styles.iconBox}>
              <Ionicons
                name="person-add-outline"
                size={22}
                color={accent}
              />
            </View>

            <Text style={styles.header}>
              {t('testAddNewUser')}
            </Text>

          </View>


          {/* Name input with icon */}
          <View style={styles.inputRow}>

            <Ionicons
              name="person-outline"
              size={20}
              color={accent}
            />

            <TextInput
              style={styles.input}
              placeholder={t('testName')}
              placeholderTextColor={theme.placeholder}
              value={name}
              onChangeText={setName}
            />

          </View>


          {/* Email input with icon */}
          <View style={styles.inputRow}>

            <Ionicons
              name="mail-outline"
              size={20}
              color={accent}
            />

            <TextInput
              style={styles.input}
              placeholder={t('testEmail')}
              placeholderTextColor={theme.placeholder}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

          </View>


          {/*  Save user button */}
          <TouchableOpacity
            style={styles.button}
            onPress={handleSaveUser}
          >

            <Ionicons
              name="add-outline"
              size={20}
              color="#FFFFFF"
            />

            <Text style={styles.buttonText}>
              {t('testSaveUser')}
            </Text>

          </TouchableOpacity>

        </View>


        {/* ADD NEW DEPARTMENT SECTION */}

        <View style={styles.formSection}>

          <View style={styles.headingRow}>

            <View style={styles.iconBox}>
              <Ionicons
                name="business-outline"
                size={22}
                color={accent}
              />
            </View>

            <Text style={styles.header}>
              {t('testAddNewDepartment')}
            </Text>

          </View>


          {/* Department input with icon */}
          <View style={styles.inputRow}>

            <Ionicons
              name="layers-outline"
              size={20}
              color={accent}
            />

            <TextInput
              style={styles.input}
              placeholder={t('testDepartmentNameExample')}
              placeholderTextColor={theme.placeholder}
              value={departmentName}
              onChangeText={setdepartmentName}
            />

          </View>


          {/* SAVE DEPARTMENT BUTTON */}
          <TouchableOpacity
            style={styles.button}
            onPress={handleSaveDepartment}
          >

            <Ionicons
              name="add-outline"
              size={20}
              color="#FFFFFF"
            />

            <Text style={styles.buttonText}>
              {t('testSaveDepartment')}
            </Text>

          </TouchableOpacity>

        </View>


        {/*  OUTLINED REFRESH BUTTON */}

        <TouchableOpacity
          style={styles.refreshButton}
          onPress={loadScreenData}
        >

          <Ionicons
            name="refresh-outline"
            size={20}
            color={accent}
          />

          <Text style={styles.refreshText}>
            {t('testRefreshAllData')}
          </Text>

        </TouchableOpacity>


        {/* SAVED USERS */}

        <View style={styles.listHeading}>

          <Text style={styles.subHeader}>
            {t('testSavedUsers')}
          </Text>

          <Ionicons
            name="people-outline"
            size={22}
            color={accent}
          />

        </View>


        {users.length === 0 && (
          <Text style={styles.emptyText}>
            {t('testNoUsersFound')}
          </Text>
        )}


        {users.map((item) => {

          const userName = String(
            item.Name || item.name || ''
          ).trim();

          const userEmail = String(
            item.Email || item.email || ''
          );

          return (

            <SwipeableItem
              key={item.localId}
              backgroundColor={theme.background}
              onDelete={() => handleDeleteUser(item)}
            >

              <View style={styles.card}>

                {/*  Circular avatar */}
                <View style={styles.avatar}>

                  <Text style={styles.avatarText}>
                    {(userName || userEmail)
                      .charAt(0)
                      .toUpperCase()}
                  </Text>

                </View>


                {/* User information */}
                <View style={styles.cardDetails}>

                  <Text style={styles.text}>
                    {userName || '—'}
                  </Text>

                  <Text style={styles.secondaryText}>
                    {userEmail}
                  </Text>

                </View>


                {/* Swipe indicator */}
                <Ionicons
                  name="chevron-back-outline"
                  size={18}
                  color={accent}
                />

              </View>

            </SwipeableItem>

          );
        })}

        {/* SAVED DEPARTMENTS */}

        <View style={styles.listHeading}>

          <Text style={styles.subHeader}>
            {t('testSavedDepartment')}
          </Text>

          <Ionicons
            name="business-outline"
            size={22}
            color={accent}
          />

        </View>


        {department.length === 0 && (
          <Text style={styles.emptyText}>
            {t('testNoDepartmentFound')}
          </Text>
        )}


        {department.map((item) => (

          <SwipeableItem
            key={item.localId}
            backgroundColor={theme.background}
            onDelete={() => handleDeleteDepartment(item)}
          >

            <View style={styles.card}>

              {/*  Department icon */}
              <View style={styles.iconBox}>

                <Ionicons
                  name="business-outline"
                  size={21}
                  color={accent}
                />

              </View>

              <View style={styles.cardDetails}>

                <Text style={styles.text}>
                  {item.departmentName}
                </Text>

              </View>


              <Ionicons
                name="chevron-back-outline"
                size={18}
                color={accent}
              />

            </View>

          </SwipeableItem>

        ))}

      </ScrollView>

      <PortfolioBottomTabs navigation={navigation} />

    </SafeAreaView>
  );
}


// SWIPEABLE COMPONENT STYLES

const swipeStyles = StyleSheet.create({

  container: {
    width: '100%',
    overflow: 'hidden',
    borderRadius: 12,
    marginBottom: 10,
  },

  deleteBackground: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#DC2626',
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },

  deleteButton: {
    width: DELETE_BUTTON_WIDTH,
    alignSelf: 'stretch',
    justifyContent: 'center',
    alignItems: 'center',
  },

  deleteText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 4,
  },


  foreground: {
    width: '100%',
    zIndex: 1,
  },

});


//  MODERN MINIMAL UI STYLES

const createStyles = (theme, accent) =>
  StyleSheet.create({

    container: {
      flex: 1,
      backgroundColor: theme.background,
    },

    content: {
      padding: 16,
      paddingBottom: 30,
    },

    // Separate form containers
    formSection: {
      backgroundColor: theme.surface || theme.background,
      borderRadius: 16,
      padding: 16,
      marginBottom: 16,
    },

    // Heading with icon
    headingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginBottom: 16,
    },

    iconBox: {
      width: 38,
      height: 38,
      borderRadius: 10,
      backgroundColor: theme.inputBackground,
      alignItems: 'center',
      justifyContent: 'center',
    },

    header: {
      flex: 1,
      fontSize: theme.fonts.sizes.large,
      fontWeight: '600',
      color: theme.text,
    },

    listHeading: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 24,
      marginBottom: 12,
    },

    subHeader: {
      fontSize: theme.fonts.sizes.large,
      fontWeight: '600',
      color: theme.text,
    },

    // Input container without focus borders
    inputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      backgroundColor: theme.inputBackground,
      borderRadius: 10,
      paddingHorizontal: 12,
      minHeight: 48,
      marginBottom: 10,
    },

    input: {
      flex: 1,
      minHeight: 48,
      color: theme.text,
      fontSize: theme.fonts.sizes.medium,
    },

    // Slim save button
    button: {
      backgroundColor: theme.accent,
      minHeight: 48,
      borderRadius: 10,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      marginTop: 4,
      paddingHorizontal: 10,
    },

    buttonText: {
      color: '#FFFFFF',
      fontWeight: '600',
      fontSize: theme.fonts.sizes.medium,
    },

    // Outlined refresh button
    refreshButton: {
      minHeight: 48,
      borderWidth: 1,
      borderColor: accent,
      borderRadius: 10,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },

    refreshText: {
      color: accent,
      fontWeight: '600',
      fontSize: theme.fonts.sizes.medium,
    },

    // User and department cards
    card: {
      width: '100%',
      backgroundColor:
        theme.surface || theme.surfaceAlt || theme.background,
      padding: 12,
      borderRadius: 12,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },

    // Circular avatar
    avatar: {
      width: 42,
      height: 42,
      borderRadius: 21,
      backgroundColor: theme.inputBackground,
      alignItems: 'center',
      justifyContent: 'center',
    },

    avatarText: {
      color: accent,
      fontSize: 18,
      fontWeight: '600',
    },

    cardDetails: {
      flex: 1,
      minWidth: 0,
    },

    text: {
      fontSize: theme.fonts.sizes.medium,
      fontWeight: '600',
      color: theme.text,
    },

    secondaryText: {
      fontSize: 13,
      color: theme.placeholder,
      marginTop: 4,
    },

    emptyText: {
      color: theme.text,
      fontStyle: 'italic',
    },

  });
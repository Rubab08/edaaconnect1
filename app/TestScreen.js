
import { useAppTheme } from '../components/theme/ThemeManager';
import React, { useState, useEffect, useRef } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';

import { getRequest } from '../components/mainURL.js';
import { postRequest } from '../components/mainURL.js';

import {
  GET_USERS,
  SAVE_USER,
  GET_DEPARTMENT,
  SAVE_DEPARTMENT,
} from '../components/EndPoints.js';

import { useTranslation } from '../components/providers/LanguageContext';

//  Gesture handling
import {
  Gesture,
  GestureDetector,
} from 'react-native-gesture-handler';

// Animation
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
  runOnUI,
} from 'react-native-reanimated';
import Ionicons from '@expo/vector-icons/Ionicons';



//  REUSABLE SWIPEABLE COMPONENT


const DELETE_BUTTON_WIDTH = 85;

function SwipeableItem({
  children,
  onDelete,
  backgroundColor,
}) {

  const translateX = useSharedValue(0);
  const startX = useSharedValue(0);
  const itemWidth = useSharedValue(0);
  const isDeleting = useSharedValue(false);

  //  Common delete function for both methods 
  const deleteItem = () => {
    'worklet';

    if (isDeleting.value || itemWidth.value <= 0) {
      return;
    }

    isDeleting.value = true;

    translateX.value = withTiming( // rather than quickly removal it'll apply smoothness
      -itemWidth.value, //setiing its final position/ will remove the item untill its fully disappered to itd width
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

  //  Detect horizontal finger movement
  const swipeGesture = Gesture.Pan()

    // Activate only after horizontal movement
    .activeOffsetX([-10, 10]) // to active horizontal swipe how mush finger o move -10 to left 10 to right

    // Allow normal vertical scrolling
    .failOffsetY([-15, 15]) //if not this it will intercept with the normal vertical scrolling

    .onStart(() => {  //start  when gesture becomes active
      startX.value = translateX.value; //save the current position of the item as starting point
    })

    .onUpdate((event) => { //executes repeatedly while the user is moving their finger

      if (isDeleting.value) return;

      translateX.value = Math.max(
        -itemWidth.value, //card caanot move more than its width to left 
        Math.min(
        0,            // card cannot move to right more than 0
          startX.value + event.translationX
        )
      );

    })

    .onEnd(() => {

      if (isDeleting.value) return;

      // CASE 1: Full swipe
      // Delete automatically after 65% swipe
      if (
        itemWidth.value > 0 && //make sure width of the card has been measured 
        translateX.value <= -itemWidth.value * 0.65
      ) {

        deleteItem();

      }

      // CASE 2: Partial swipe
      // Reveal delete button
      else if (translateX.value < -40) {

        translateX.value = withTiming(
          -DELETE_BUTTON_WIDTH,
          { duration: 200 }
        );

      }

      // CASE 3: Small swipe or swipe right
      // Return to original position
      else {

        translateX.value = withTiming(
          0,
          { duration: 200 }
        );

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


  //  Move the foreground card
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value }
    ],
  }));


  //  Hide red background when card is closed
  const deleteBackgroundStyle = useAnimatedStyle(() => ({
    opacity: translateX.value < -1 ? 1 : 0,
  }));


  return (
    <View
      style={swipeStyles.container}

      // Measure actual card width
      onLayout={(event) => {
        itemWidth.value =
          event.nativeEvent.layout.width; //will get actual width value of card
      }}
    >

      {/*  Absolute positioned red background */}
      <Animated.View
        style={[
          swipeStyles.deleteBackground,
          deleteBackgroundStyle, 
        ]}
      >

        {/* Press to delete */}
        <TouchableOpacity
          style={swipeStyles.deleteButton}
          accessibilityRole="button"
          accessibilityLabel="Delete item"

          //  Execute delete function on UI thread
          onPress={() => runOnUI(deleteItem)()}
        >

          <Ionicons
            name="trash-outline"
            size={24}
            color="#fff"
          />

          <Text style={swipeStyles.deleteText}>
            Delete
          </Text>

        </TouchableOpacity>

      </Animated.View>


      {/* Foreground card above red background */}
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



// MAIN TEST SCREEN


export default function TestScreen() {

  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const styles = createStyles(theme);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [departmentName, setdepartmentName] =
    useState('');

  const [users, setUsers] = useState([]);
  const [department, setDepartment] = useState([]);

  //generate id foreach user and department
  const nextId = useRef(0);

const assignUniqueIds = (data) => {
  return data.map((item) => ({
    ...item,
    localId: nextId.current++,
  }));
};
  
  // FETCH USERS AND DEPARTMENTS

  const loadScreenData = async () => {

    try {

      const usersData = await getRequest(GET_USERS);
      setUsers(assignUniqueIds(usersData));
      
      const deptData = await getRequest(GET_DEPARTMENT);
      setDepartment(assignUniqueIds(deptData));

    } catch (error) {

      console.error(
        'Error fetching screen data:',
        error
      );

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

        console.error(
          'Error fetching screen data:',
          error
        );

      });

    return () => {
      isMounted = false;
    };

  }, []);


  // POST: SAVE USER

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

  // POST: SAVE DEPARTMENT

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

  //  DELETE SELECTED DEPARTMENT

  const handleDeleteDepartment = (selectedDepartment) => {

    setDepartment((previousDepartments) =>
      previousDepartments.filter(
        (dept) => dept.localId !== selectedDepartment.localId
      )
    );

  };


  return (

    <ScrollView
      style={styles.container}
      keyboardShouldPersistTaps="handled"
    >

      
      {/* 1. USER ENTRY */}
      

      <View style={styles.formSection}>

        <Text style={styles.header}>
          {t('testAddNewUser')}
        </Text>

        <TextInput
          style={[
            styles.input,
            {
              color: '#fff',
              backgroundColor: theme.inputBackground,
              borderColor: theme.inputBorder,
            },
          ]}
          placeholderTextColor={theme.placeholder}
          placeholder={t('testName')}
          value={name}
          onChangeText={setName}
        />

        <TextInput
          style={[
            styles.input,
            {
              color: '#fff',
              backgroundColor: theme.inputBackground,
              borderColor: theme.inputBorder,
            },
          ]}
          placeholderTextColor={theme.placeholder}
          placeholder={t('testEmail')}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
        />

        <TouchableOpacity
          style={styles.button}
          onPress={handleSaveUser}
        >

          <Text style={styles.buttonText}>
            {t('testSaveUser')}
          </Text>

        </TouchableOpacity>

      </View>

      {/* 2. DEPARTMENT ENTRY */}
      

      <View style={styles.formSection}>

        <Text style={styles.header}>
          {t('testAddNewDepartment')}
        </Text>

        <TextInput
          style={[
            styles.input,
            {
              color: '#fff',
              backgroundColor: theme.inputBackground,
              borderColor: theme.inputBorder,
            },
          ]}
          placeholderTextColor={theme.placeholder}
          placeholder={t('testDepartmentNameExample')}
          value={departmentName}
          onChangeText={setdepartmentName}
        />

        <TouchableOpacity
          style={styles.button}
          onPress={handleSaveDepartment}
        >

          <Text style={styles.buttonText}>
            {t('testSaveDepartment')}
          </Text>

        </TouchableOpacity>

      </View>


      {/* 3. REFRESH ALL DATA */}
     

      <TouchableOpacity
        style={styles.refreshButton}
        onPress={loadScreenData}
      >

        <Text style={styles.buttonText}>
          {t('testRefreshAllData')}
        </Text>

      </TouchableOpacity>


      
      {/* 4. SAVED USERS LIST */}
      

      <Text style={styles.subHeader}>
        {t('testSavedUsers')}
      </Text>

      <FlatList

        scrollEnabled={false}
        data={users}

        //  Stable key instead of index
        keyExtractor={(item) => String(item.localId)}

        renderItem={({ item }) => (

          //  Swipeable wrapper for each user
          <SwipeableItem
            backgroundColor={theme.background}
            onDelete={() => handleDeleteUser(item)}
          >

            <View style={styles.card}>

              <Text style={styles.text}>
                {t('testNameLabel')} {item.Name}
              </Text>

              <Text style={styles.text}>
                {t('testEmailLabel')} {item.Email}
              </Text>

            </View>

          </SwipeableItem>

        )}

        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {t('testNoUsersFound')}
          </Text>
        }

      />

      {/* 5. SAVED DEPARTMENTS LIST */}

      <Text style={styles.subHeader}>
        {t('testSavedDepartment')}
      </Text>

      <FlatList
        scrollEnabled={false}
        data={department}

        keyExtractor={(item) =>
          String(item.localId)
        }

        renderItem={({ item }) => (

          
          <SwipeableItem
            backgroundColor={theme.background}
            onDelete={() =>
              handleDeleteDepartment(item)
            }
          >

            <View style={styles.card}>

              <Text style={styles.text}>
                {t('testNameLabel')} {item.departmentName}
              </Text>

            </View>

          </SwipeableItem>

        )}

        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {t('testNoDepartmentFound')}
          </Text>
        }

      />

      <View style={{ height: 60 }} />

    </ScrollView>

  );
}



//  CORRECTED SWIPEABLE STYLES


const swipeStyles = StyleSheet.create({

  container: {
    width: '100%',
    overflow: 'hidden',
    borderRadius: 8,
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

  //  Removed height: '100%'
  deleteButton: {
    width: DELETE_BUTTON_WIDTH,
    alignSelf: 'stretch',
    justifyContent: 'center',
    alignItems: 'center',
  },

  deleteText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 4,
  },

  //  Keep actual card above red background
  foreground: {
    width: '100%',
    zIndex: 1,
  },

});



//  THEME STYLES


const createStyles = (theme) => StyleSheet.create({

  container: {
    flex: 1,
    padding: 20,
    backgroundColor: theme.background,
    marginTop: 40,
  },

  formSection: {
    marginBottom: 30,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },

  header: {
    fontSize: theme.fonts.sizes.large,
    fontWeight: theme.fonts.weights.bold,
    marginBottom: 15,
    color: theme.text,
  },

  subHeader: {
    fontSize: theme.fonts.sizes.large,
    fontWeight: theme.fonts.weights.bold,
    marginTop: 20,
    marginBottom: 10,
    color: theme.text,
  },

  input: {
    backgroundColor: theme.surface,
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: theme.border,
  },

  button: {
    backgroundColor: theme.accent,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 5,
  },

  refreshButton: {
    backgroundColor: theme.accent,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginVertical: 10,
  },

  buttonText: {
    color: theme.text,
    fontWeight: theme.fonts.weights.bold,
    fontSize: theme.fonts.sizes.large,
  },

  // CHANGED: Corrected card layout
  card: {
    width: '100%',
    backgroundColor: theme.surface || theme.background,
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.border,
  },

  text: {
    fontSize: theme.fonts.sizes.large,
    color: '#fff',
  },

  emptyText: {
    color: theme.accent,
    fontStyle: 'italic',
  },

});

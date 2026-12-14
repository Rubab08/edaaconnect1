import React, { useContext } from 'react';

import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Platform,
} from 'react-native';

import Ionicons from '@expo/vector-icons/Ionicons';

import {
  SafeAreaInsetsContext,
} from 'react-native-safe-area-context';


export default function CustomNumberKeyboard({

  onNumberPress,
  onDelete,
  onCancel,
  cancelText = 'Cancel',
  disabled = false,

}) {


  const insets = useContext(SafeAreaInsetsContext);

  const bottomPadding = Math.max(
    insets?.bottom ?? (Platform.OS === 'ios' ? 34 : 16),
    10
  );

  // KEYBOARD ROWS

  const keyboardRows = [

    ['1', '2', '3'],

    ['4', '5', '6'],

    ['7', '8', '9'],

    ['', '0', 'delete'],

  ];


  return (

    <View
      style={[
        styles.keyboard,
        {
          paddingBottom: bottomPadding,
        },
      ]}
    >

      {keyboardRows.map((row, rowIndex) => (

        <View
          key={rowIndex}
          style={styles.row}
        >

          {row.map((item, index) => (

            <Pressable

              key={index}

              style={styles.key}

              disabled={disabled || item === ''}

              onPress={() => {

                if (item === 'delete') {

                  onDelete();

                } else {

                  onNumberPress(item);

                }

              }}

            >

              {({ pressed }) => (

                <View
                  style={[
                    styles.keyBox,
                    {
                      backgroundColor:

                        item === ''
                          ? 'transparent'

                          : pressed
                            ? '#A6AAB5'

                            : item === 'delete'
                              ? 'transparent'

                              : '#575759',
                    },
                  ]}
                >

                  {item === 'delete' ? (

                    <Ionicons
                      name="backspace-outline"
                      size={28}
                      color="#ffff"
                    />

                  ) : (

                    <Text style={styles.keyText}>

                      {item}

                    </Text>

                  )}

                </View>

              )}

            </Pressable>

          ))}

        </View>

      ))}


      {/* CANCEL BUTTON */}

      <Pressable
        onPress={onCancel}
        style={styles.cancelButton}
      >

        <Text style={styles.cancelText}>

          {cancelText}

        </Text>

      </Pressable>

    </View>

  );

}


const styles = StyleSheet.create({

  keyboard: {

    width: '100%',

    alignSelf: 'stretch',

    backgroundColor: '#3b3c3e',

    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,

    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,

    paddingTop: 24,
    paddingHorizontal: 6,

    margin: 0,

    gap: 6,

  },

  row: {
    flexDirection: 'row',
    gap: 6,
  },

  key: {
    flex: 1,
  },

  keyBox: {
    width: '100%',
    height: 50,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  keyText: {
    color: '#ffff',
    fontSize: 26,
    fontWeight: '400',
  },

  cancelButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
  },

  cancelText: {
    color: '#ffff',
    fontSize: 16,
    fontWeight: '500',
  },

});
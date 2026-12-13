
import React from 'react';

import {
  View,
  Text,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';

import Ionicons from '@expo/vector-icons/Ionicons';

import { useAppTheme } from './theme/ThemeManager';

export default function CustomNumberKeyboard({

  onNumberPress,
  onDelete,
  disabled = false,

}) {

  const { theme } = useAppTheme();

  const { width } = useWindowDimensions();

  const styles = createStyles(theme);

  const keyboardWidth = width - 48;

  const keyWidth = (keyboardWidth - 20) / 3;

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
        { width: keyboardWidth },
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

              style={{ width: keyWidth }}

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
                            ? theme.accent
                            : theme.inputBackground,

                      borderWidth:
                        item === '' ? 0 : 1,
                    },
                  ]}
                >

                  {item === 'delete' ? (

                    <Ionicons
                      name="backspace-outline"
                      size={26}
                      color={theme.text}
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

    </View>

  );
}


const createStyles = (theme) => StyleSheet.create({

  keyboard: {
    alignSelf: 'center',
    marginTop: 20,
    gap: 10,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },

  keyBox: {
    width: '100%',
    height: 48,
    borderRadius: 12,
    borderColor: theme.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  keyText: {
    color: theme.text,
    fontSize: 24,
    fontWeight: '500',
  },

});

import React from 'react';

import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';

import {
  Actionsheet,
  ActionsheetBackdrop,
  ActionsheetContent,
} from '@gluestack-ui/themed';

import Ionicons from '@expo/vector-icons/Ionicons';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppTheme } from './theme/ThemeManager';


export default function CustomActionSheet({

  visible,
  onClose,
  title,
  message,
  icon,
  cancelText = 'OK',
  confirmText,
  onConfirm,
  confirmColor,
  children,
  showButtons = true,
  footer,
  sheetColor,
  iconColor,
  showHandle = false,

}) {

  const { theme } = useAppTheme();

  const insets = useSafeAreaInsets();

  const styles = createStyles(theme);

  return (

    <Actionsheet
      isOpen={visible}
      onClose={onClose}
    >

      <ActionsheetBackdrop />

      <ActionsheetContent
        style={[
          styles.sheet,
          {
              backgroundColor: sheetColor || theme.surfaceAlt,
            paddingBottom: footer
              ? 0
              : Math.max(insets.bottom, 25),
          },
        ]}
      >

        {showHandle && <View style={styles.handle} />}

        {/* MAIN CONTENT */}

        <View style={styles.sheetContent}>

          {/* ICON */}

          {icon && (

            <View style={[
              styles.iconContainer,
              {
                backgroundColor: sheetColor || theme.surfaceAlt,
              },
              
              ]}>

              <Ionicons
                name={icon}
                size={30}
                color={iconColor}
              />

            </View>

          )}


          {/* TITLE */}

          {title && (

            <Text style={styles.title}>

              {title}

            </Text>

          )}


          {/* MESSAGE */}

          {message && (

            <Text style={styles.message}>

              {message}

            </Text>

          )}


          {/* CUSTOM CONTENT */}

          {children && (

            <View style={{ width: '100%' }}>

              {children}

            </View>

          )}


          {/* BUTTONS */}

          {showButtons && (

            <View style={styles.buttonContainer}>

              <Pressable
                style={styles.cancelButton}
                onPress={onClose}
              >

                <Text style={styles.cancelText}>

                  {cancelText}

                </Text>

              </Pressable>


              {confirmText && (

                <Pressable
                  style={[
                    styles.confirmButton,
                    {
                      backgroundColor:
                        confirmColor || theme.accent,
                    },
                  ]}
                  onPress={onConfirm}
                >

                  <Text style={styles.confirmText}>

                    {confirmText}

                  </Text>

                </Pressable>

              )}

            </View>

          )}

        </View>


        {/* FULL WIDTH FOOTER */}

        {footer && (

          <View style={styles.footer}>

            {footer}

          </View>

        )}

      </ActionsheetContent>

    </Actionsheet>

  );

}


const createStyles = (theme) => StyleSheet.create({

  sheet: {
    width: '100%',
    backgroundColor: theme.surfaceAlt,

    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,

    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,

    paddingHorizontal: 0,
    paddingTop: 0,

    alignItems: 'center',
  },

  sheetContent: {
    width: '100%',
    paddingHorizontal: 24,
    paddingTop: 16,
    alignItems: 'center',
  },

  handle: {
    width: 36,
    height: 4,
    marginTop: 10,
    borderRadius: 2,
    backgroundColor: theme.muted,
  },

  footer: {
    width: '100%',
    alignSelf: 'stretch',
    marginTop: 20,
  },

  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: theme.surfaceAlt,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 13,
  },

  title: {
    color: theme.text,
    fontSize: theme.fonts.sizes.large,
    fontWeight: theme.fonts.weights.bold,
    textAlign: 'center',
    marginBottom: 12,
  },

  message: {
    color: theme.text,
    fontSize: theme.fonts.sizes.medium,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22,
  },

  buttonContainer: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
  },

  cancelButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.accent,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  confirmButton: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  cancelText: {
    color: theme.text,
    fontSize: theme.fonts.sizes.medium,
    fontWeight: theme.fonts.weights.semibold,
  },

  confirmText: {
    color: '#FFFFFF',
    fontSize: theme.fonts.sizes.medium,
    fontWeight: theme.fonts.weights.semibold,
  },

});
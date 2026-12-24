import React from 'react';
import {
  Alert,
  Button,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppTheme } from '../theme/ThemeManager';
import { useTranslation } from '../providers/LanguageContext';

export default function PortfolioBottomTabs({ navigation }) {
  const { theme, mode } = useAppTheme();
  const { t } = useTranslation();
  const route = useRoute();
  const [permission, requestPermission] = useCameraPermissions();
  const [scannerVisible, setScannerVisible] = React.useState(false);
  const [scanned, setScanned] = React.useState(false);
  const [qrData, setQrData] = React.useState('');

  const openScanner = async () => {
    if (!permission?.granted) {
      const result = await requestPermission();

      if (!result.granted) {
        Alert.alert(
          'Permission Required',
          'Please allow camera access to scan QR codes.',
        );
        return;
      }
    }

    setScanned(false);
    setQrData('');
    setScannerVisible(true);
  };

  const handleScan = ({ data }) => {
    setScanned(true);
    setQrData(data);
  };

  const scanAgain = () => {
    setScanned(false);
    setQrData('');
  };

  const closeScanner = () => {
    setScannerVisible(false);
  };

  const tabs = [
    {
      label: t('navChat'),
      icon: 'chatbubble-ellipses-outline',
      route: 'Chat',
    },

     {
      label: 'Feed',
      icon: 'images-outline',
      route: 'InstaFeed',
    },
    
    {
      label:  'Scan Code',
      icon: 'qr-code-outline',
      action: true,
    },
    {
      label: t('statsAccountStatement'),
      icon: 'document-text-outline',
      route: 'TestScreen',
    },
    {
      label: t('navDemo'),
      icon: 'layers-outline',
      route: 'Demo',
    },
  ];

  return (
    <>
      <View
        style={{
          backgroundColor: theme.navBackground,
          flexDirection: 'row',
          borderTopWidth: 1,
          borderTopColor: theme.border,
          paddingVertical: 8,
        }}
      >
        {tabs.map((tab) => {
          if (tab.action) {
            return (
              <Pressable
                key={tab.label}
                style={{
                  alignItems: 'center',
                  justifyContent: 'center',
                  flex: 1,
                  minHeight: 48,
                  marginHorizontal: 4,
                }}
                onPress={openScanner}
                accessibilityRole="button"
                accessibilityLabel={tab.label}
              >
                <View
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 21,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: theme.accent,
                  }}
                >
                  <Ionicons name={tab.icon} size={22} color="#FFFFFF" />
                </View>
                <Text
                  style={{
                    color: mode === 'light' ? '#000000' : '#FFFFFF',
                    fontSize: theme.fonts.sizes.tiny,
                    marginTop: 4,
                  }}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          }

          const isActive = route.name === tab.route;
          const color = isActive
            ? theme.accent
            : mode === 'light'
              ? '#000000'
              : '#FFFFFF';

          return (
            <Pressable
              key={tab.route}
              style={{
                alignItems: 'center',
                justifyContent: 'center',
                flex: 1,
                minHeight: 48,
                marginHorizontal: 4,
              }}
              onPress={() => navigation.navigate(tab.route)}
              accessibilityRole="button"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: isActive }}
            >
              <Ionicons name={tab.icon} size={22} color={color} />
              <Text
                style={{
                  color,
                  fontSize: theme.fonts.sizes.tiny,
                  marginTop: 4,
                }}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Modal
        visible={scannerVisible}
        animationType="slide"
        onRequestClose={closeScanner}
      >
        <SafeAreaView
          style={{
            flex: 1,
            backgroundColor: theme.background,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: 20,
            }}
          >
            <Text
              style={{
                color: theme.text,
                fontSize: 20,
                fontWeight: '600',
              }}
            >
             Scan Code
            </Text>

            <Pressable
              onPress={closeScanner}
              style={{ padding: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Close QR scanner"
            >
              <Ionicons name="close" size={28} color={theme.text} />
            </Pressable>
          </View>

          {scannerVisible && (
            <View style={{ flex: 1 }}>
              <CameraView
                style={{ flex: 1 }}
                facing="back"
                barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                onBarcodeScanned={scanned ? undefined : handleScan}
              />

              <View style={styles.overlay} pointerEvents="none">
                <View style={styles.darkArea} />
                <View style={styles.middleRow}>
                  <View style={styles.darkArea} />
                  <View style={styles.frame}>
                    <View style={[styles.corner, styles.topLeft]} />
                    <View style={[styles.corner, styles.topRight]} />
                    <View style={[styles.corner, styles.bottomLeft]} />
                    <View style={[styles.corner, styles.bottomRight]} />
                  </View>
                  <View style={styles.darkArea} />
                </View>
                <View style={styles.darkArea} />
              </View>
            </View>
          )}

          {!scanned ? (
            <Text
              style={{
                color: theme.text,
                textAlign: 'center',
                padding: 20,
              }}
            >
              Point your camera at a QR code
            </Text>
          ) : (
            <View
              style={{
                padding: 20,
                alignItems: 'center',
              }}
            >
              <Ionicons
                name="checkmark-circle-outline"
                size={45}
                color="#22C55E"
              />
              <Text
                style={{
                  color: theme.text,
                  fontSize: 18,
                  fontWeight: '600',
                  marginTop: 10,
                }}
              >
                QR Code Scanned Successfully
              </Text>
              <Text
                style={{
                  color: theme.text,
                  marginVertical: 15,
                  textAlign: 'center',
                }}
              >
                {qrData}
              </Text>
              <Button title="Scan Again" onPress={scanAgain} />
            </View>
          )}
        </SafeAreaView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 1,
  },
  darkArea: {
    flex: 1,
    backgroundColor: '#000000',
    opacity: 0.4,
  },
  middleRow: {
    flexDirection: 'row',
    height: 250,
  },
  frame: {
    width: 250,
    height: 250,
    backgroundColor: 'transparent',
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderColor: '#FF5269',
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 3,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 3,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 3,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 3,
  },
});

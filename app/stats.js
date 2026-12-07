import { useAppTheme } from '../components/theme/ThemeManager';
import React, { useState, useEffect } from 'react';

import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Pressable,
} from 'react-native';

import Animated, {
  FadeIn,
  FadeOut,
} from 'react-native-reanimated';

import LottieView from 'lottie-react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { VictoryPie, LineSegment } from 'victory-native';

import { getRequest } from '../components/mainURL.js';
import { Formik } from 'formik';
import { GET_PORTFOLIO_STATS } from '../components/EndPoints.js';
import { useTranslation } from '../components/providers/LanguageContext';
import { useLoading } from '../components/providers/LoadingContext';

import PortfolioBottomTabs from '../components/navigation/PortfolioBottomTabs';

import {
  Modal,
  ModalBackdrop,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  Heading,
  Input,
  InputField,
  Button,
  ButtonText,
  HStack,
  VStack,
  Box,
  Icon,
  CloseIcon,
  Text as GluestackText,
} from '@gluestack-ui/themed';


const App = ({ navigation }) => {

  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const isFocused = useIsFocused();

  const { setIsLoading: setGlobalLoading } = useLoading();

  const [chartData, setChartData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [chartError, setChartError] = useState(null);

  const [isDataVisible, setIsDataVisible] = useState(true);
  const [isBalanceVisible, setIsBalanceVisible] = useState(true);
  const [showModal, setShowModal] = useState(false);


  // STOP GLOBAL LOADING

  useEffect(() => {

    setGlobalLoading(false);

  }, [setGlobalLoading]);


  // FETCH PIE CHART DATA

  useEffect(() => {

    const fetchChartData = async () => {

      try {

        const response = await getRequest(GET_PORTFOLIO_STATS);

        const formattedData = response.map(item => ({
          x: item.label,
          y: parseFloat(item.value),
        }));

        setChartData(formattedData);

      } catch (error) {

        console.error(
          'Failed to fetch pie chart data:',
          error
        );

        setChartError(
          error instanceof Error
            ? error.message
            : String(error)
        );

      } finally {

        setIsLoading(false);

      }

    };

    fetchChartData();

  }, []);


  return (

    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: theme.background,
      }}
      edges={['right', 'left', 'bottom']}
    >

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingBottom: 20,
        }}
      >

        {/* TOTAL BALANCE CARD */}

        <View
          style={{
            backgroundColor: theme.accent,
            marginHorizontal: 16,
            borderRadius: 20,
            padding: 20,
            marginTop: 10,
          }}
        >

          <View
            style={{
              flexDirection: 'row',
              direction: 'ltr',
              alignItems: 'center',
            }}
          >

            <Text
              style={{
                color: theme.text,
                fontSize: theme.fonts.sizes.large,
                fontWeight: theme.fonts.weights.bold,
              }}
            >
              {isBalanceVisible ? '﷼' : '••••••••'}
            </Text>

            {isBalanceVisible && (

              <Text
                style={{
                  color: theme.text,
                  fontSize: theme.fonts.sizes.large,
                  fontWeight: theme.fonts.weights.bold,
                  marginLeft: 6,
                }}
              >
                2,340.00
              </Text>

            )}

          </View>


          {/* TOTAL BALANCE HEADING */}

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginTop: 5,
            }}
          >

            <Ionicons
              name="information-circle-outline"
              size={14}
              color={theme.muted}
            />

            <Text
              style={{
                color: theme.muted,
                fontSize: theme.fonts.sizes.medium,
                marginLeft: 5,
              }}
            >
              {t('statsTotalBalance')}
            </Text>


            {/* BALANCE VISIBILITY */}

            <TouchableOpacity
              onPress={() =>
                setIsBalanceVisible(prev => !prev)
              }
            >

              <Ionicons
                name={
                  isBalanceVisible
                    ? 'eye-outline'
                    : 'eye-off-outline'
                }
                size={16}
                color={theme.muted}
                style={{ marginLeft: 10 }}
              />

            </TouchableOpacity>

          </View>


          {/* DEPOSIT AND WITHDRAW BUTTONS */}

          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginTop: 25,
            }}
          >

            {/* DEPOSIT BUTTON */}

            <TouchableOpacity
              onPress={() => setShowModal(true)}
              style={{
                backgroundColor: theme.danger,
                paddingVertical: 12,
                paddingHorizontal: 30,
                borderRadius: 8,
                flex: 1,
                marginRight: 10,
                alignItems: 'center',
                borderColor: '#FFFFFF',
                borderWidth: 1,
              }}
            >

              <Text
                style={{
                  color: theme.text,
                  fontWeight: theme.fonts.weights.bold,
                  fontSize: theme.fonts.sizes.medium,
                }}
              >
                {t('statsDeposit')}
              </Text>

            </TouchableOpacity>


            {/* WITHDRAW BUTTON */}

            <TouchableOpacity
              style={{
                backgroundColor: theme.danger,
                paddingVertical: 12,
                paddingHorizontal: 30,
                borderRadius: 8,
                flex: 1,
                marginLeft: 10,
                alignItems: 'center',
                borderColor: '#FFFFFF',
                borderWidth: 1,
              }}
            >

              <Text
                style={{
                  color: theme.text,
                  fontWeight: theme.fonts.weights.bold,
                  fontSize: theme.fonts.sizes.medium,
                }}
              >
                {t('statsWithdraw')}
              </Text>

            </TouchableOpacity>

          </View>

        </View>


        {/* CHART SECTION */}

        <View
          style={{
            paddingHorizontal: 20,
            marginTop: 15,
          }}
        >

          {/* CASH | HOLDING HEADING */}

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >

            <Text
              style={{
                color: theme.text,
                fontSize: theme.fonts.sizes.large,
                fontWeight: theme.fonts.weights.semibold,
              }}
            >
              {t('statsCashHolding')}
            </Text>


            {/* INVISIBLE PRESSABLE EYE ICON BOX */}

            <TouchableOpacity
              onPress={() => setIsDataVisible(prev => !prev)}
              activeOpacity={1}
              accessibilityRole="button"
              accessibilityLabel={
                isDataVisible
                  ? 'Hide chart'
                  : t('statsShowChart')
              }
              style={{
                width: 44,
                height: 44,
                backgroundColor: theme.background,
                alignItems: 'center',
                justifyContent: 'center',
                marginLeft: 2,
              }}
            >

              <Ionicons
                name={
                  isDataVisible
                    ? 'eye-outline'
                    : 'eye-off-outline'
                }
                size={18}
                color={theme.text}
              />

            </TouchableOpacity>

          </View>


          {/* PIE CHART CONTAINER */}

          <View
            style={{
              alignItems: 'center',
              marginVertical: 0,
              height: 300,
              justifyContent: 'center',
              position: 'relative',
            }}
          >

            {isLoading ? (

              // CHART LOADING

              <ActivityIndicator
                size="large"
                color={theme.accent}
              />

            ) : chartError ? (

              // CHART ERROR

              <Text
                style={{
                  color: theme.danger,
                  textAlign: 'center',
                }}
              >
                {chartError}
              </Text>

            ) : isDataVisible ? (

              // VISIBLE CHART WITH FADE ANIMATION

              <Animated.View

                key="visibleChart"

                entering={FadeIn.duration(1300)}

                exiting={FadeOut.duration(800)}

                style={{
                  position: 'absolute',
                  width: 400,
                  height: 300,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >

                <VictoryPie

                  data={chartData}

                  colorScale={[
                    '#D8B4FF',
                    '#8A2BE2',
                  ]}

                  labels={({ datum }) =>
                    `${datum.x}, ${datum.y}%`
                  }

                  labelIndicator={
                    <LineSegment
                      style={{
                        stroke: theme.text,
                        strokeWidth: 1,
                        opacity: 0.5,
                      }}
                    />
                  }

                  labelIndicatorInnerOffset={10}

                  labelIndicatorOuterOffset={10}

                  labelPosition="centroid"

                  labelPlacement="vertical"

                  labelRadius={({ innerRadius }) =>
                    innerRadius + 120
                  }

                  padding={{
                    top: 20,
                    bottom: 20,
                    left: 100,
                    right: 100,
                  }}

                  style={{
                    labels: {
                      fill: theme.text,
                      fontSize: theme.fonts.sizes.medium,
                      fontWeight: theme.fonts.weights.bold,
                    },
                  }}

                  width={400}

                  height={300}

                />

              </Animated.View>

            ) : (

              // HIDDEN CHART WITH FADE ANIMATION

              <Animated.View

                key="hiddenChart"

                entering={FadeIn.duration(1300)}

                exiting={FadeOut.duration(800)}

                style={{
                  position: 'absolute',
                  width: 400,
                  height: 300,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >

                {/* LOTTIE LIQUID ANIMATION */}

                {isFocused && (

                  <View
                    pointerEvents="none"
                    style={{
                      position: 'absolute',
                      width: 260,
                      height: 260,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >

                    <LottieView

                      source={require('../assets/animation/blob.json')}

                      autoPlay

                      loop
                      opacity={0.45}

                      speed={0.8}

                      colorFilters={[
                        {
                          keypath: '**',
                          color: theme.accent,
                        },
                      ]}

                      style={{
                        width: 260,
                        height: 260,
                      }}

                    />

                  </View>

                )}


                {/* SHOW CHART BUTTON */}

                <Pressable

                  onPress={() => setIsDataVisible(true)}

                  accessibilityRole="button"

                  accessibilityLabel={t('statsShowChart')}

                  style={{
                    width: 180,
                    height: 180,
                    borderRadius: 90,
                    backgroundColor: theme.surface,
                    alignItems: 'center',
                    justifyContent: 'center',
                    paddingHorizontal: 24,

                    shadowColor: theme.accent,

                    shadowOffset: {
                      width: 0,
                      height: 0,
                    },

                    shadowOpacity: 0.45,

                    shadowRadius: 16,

                    elevation: 8,
                  }}
                >

                  <Text
                    style={{
                      color: theme.accent,
                      fontSize: theme.fonts.sizes.medium,
                      fontWeight: theme.fonts.weights.semibold,
                      textAlign: 'center',
                    }}
                  >
                    {t('statsShowChart')}
                  </Text>

                </Pressable>

              </Animated.View>

            )}

          </View>

        </View>


        {/* STATS CARDS */}

        <View
          style={{
            paddingHorizontal: 20,
          }}
        >

          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginBottom: 15,
            }}
          >

            {/* CASH CARD */}

            <View
              style={{
                backgroundColor: theme.surface,
                borderRadius: 12,
                padding: 15,
                flex: 1,
                marginRight: 8,
              }}
            >

              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 5,
                }}
              >

                <Text
                  style={{
                    color: theme.muted,
                    fontSize: theme.fonts.sizes.medium,
                  }}
                >
                  {t('statsCash')}
                </Text>

                <View
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 2,
                    backgroundColor: theme.surfaceAlt,
                  }}
                />

              </View>


              {/* CASH AMOUNT */}

              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >

                {isDataVisible ? (

                  <Text
                    style={{
                      color: theme.text,
                      fontSize: theme.fonts.sizes.large,
                      fontWeight: theme.fonts.weights.bold,
                    }}
                  >
                    ﷼ 2,000,000
                  </Text>

                ) : (

                  <Text
                    style={{
                      color: theme.text,
                      fontSize: theme.fonts.sizes.large,
                      fontWeight: theme.fonts.weights.bold,
                    }}
                  >
                    -------
                  </Text>

                )}

                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={theme.text}
                />

              </View>


              {/* CASH PERCENTAGE */}

              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginTop: 5,
                  height: 18,
                }}
              >

                {isDataVisible ? (

                  <>

                    <Text
                      style={{
                        color: theme.text,
                        fontSize: theme.fonts.sizes.small,
                      }}
                    >
                      +12.23%
                    </Text>

                    <Ionicons
                      name="arrow-up"
                      size={12}
                      color={theme.text}
                    />

                  </>

                ) : (

                  <View
                    style={{
                      height: 14,
                      width: '40%',
                      backgroundColor: theme.surface,
                      borderRadius: 4,
                    }}
                  />

                )}

              </View>

            </View>


            {/* HOLDING CARD */}

            <View
              style={{
                backgroundColor: theme.surface,
                borderRadius: 12,
                padding: 15,
                flex: 1,
                marginLeft: 8,
              }}
            >

              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 5,
                }}
              >

                <Text
                  style={{
                    color: theme.muted,
                    fontSize: theme.fonts.sizes.medium,
                  }}
                >
                  {t('statsHolding')}
                </Text>

                <View
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 2,
                    backgroundColor: theme.accent,
                  }}
                />

              </View>


              {/* HOLDING AMOUNT */}

              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >

                {isDataVisible ? (

                  <Text
                    style={{
                      color: theme.text,
                      fontSize: theme.fonts.sizes.large,
                      fontWeight: theme.fonts.weights.bold,
                    }}
                  >
                    ﷼ 2,000,000
                  </Text>

                ) : (

                  <Text
                    style={{
                      color: theme.text,
                      fontSize: theme.fonts.sizes.large,
                      fontWeight: theme.fonts.weights.bold,
                    }}
                  >
                    -------
                  </Text>

                )}

                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={theme.text}
                />

              </View>


              {/* HOLDING PERCENTAGE */}

              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginTop: 5,
                  height: 18,
                }}
              >

                {isDataVisible ? (

                  <>

                    <Text
                      style={{
                        color: theme.text,
                        fontSize: theme.fonts.sizes.small,
                      }}
                    >
                      +12.23%
                    </Text>

                    <Ionicons
                      name="arrow-up"
                      size={12}
                      color={theme.text}
                    />

                  </>

                ) : (

                  <View
                    style={{
                      height: 14,
                      width: '40%',
                      backgroundColor: theme.surface,
                      borderRadius: 4,
                    }}
                  />

                )}

              </View>

            </View>

          </View>


          {/* UNREALIZED GAIN/LOSS CARD */}

          <View
            style={{
              backgroundColor: theme.surface,
              borderRadius: 12,
              padding: 15,
            }}
          >

            <Text
              style={{
                color: theme.muted,
                fontSize: theme.fonts.sizes.medium,
                marginBottom: 5,
              }}
            >
              {t('statsUnrealizedGainLoss')}
            </Text>


            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >

              {isDataVisible ? (

                <Text
                  style={{
                    color: theme.text,
                    fontSize: theme.fonts.sizes.large,
                    fontWeight: theme.fonts.weights.bold,
                  }}
                >
                  ﷼ 2,000,000
                </Text>

              ) : (

                <Text
                  style={{
                    color: theme.text,
                    fontSize: theme.fonts.sizes.large,
                    fontWeight: theme.fonts.weights.bold,
                  }}
                >
                  --------
                </Text>

              )}

              <Ionicons
                name="chevron-forward"
                size={16}
                color={theme.text}
              />

            </View>


            {/* GAIN/LOSS PERCENTAGE */}

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: 5,
                height: 18,
              }}
            >

              {isDataVisible ? (

                <>

                  <Text
                    style={{
                      color: theme.danger,
                      fontSize: theme.fonts.sizes.small,
                    }}
                  >
                    -20.23%
                  </Text>

                  <Ionicons
                    name="arrow-down"
                    size={12}
                    color={theme.danger}
                  />

                </>

              ) : (

                <View
                  style={{
                    height: 14,
                    width: '20%',
                    backgroundColor: theme.surface,
                    borderRadius: 4,
                  }}
                />

              )}

            </View>

          </View>

        </View>

      </ScrollView>


      {/* BOTTOM NAVIGATION */}

      <PortfolioBottomTabs navigation={navigation} />


      {/* DEPOSIT MODAL */}

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
      >

        <ModalBackdrop />

        <ModalContent
          bg={theme.surface}
          borderColor={theme.border}
          borderWidth={1}
          borderRadius={15}
          p="$5"
          maxW="700%"
          h="80%"
        >

          {/* MODAL HEADER */}

          <ModalHeader
            justifyContent="space-between"
            alignItems="center"
            position="relative"
            mb="$5"
          >

            <VStack
              w="100%"
              alignItems="center"
              space="xs"
              mt="$5"
            >

              <Ionicons
                name="wallet-outline"
                size={64}
                color={theme.accent}
              />

              <Heading
                fontSize={theme.fonts.sizes.large}
                fontWeight={theme.fonts.weights.bold}
                color={theme.text}
                textAlign="center"
              >
                {t('statsDepositAmount')}
              </Heading>

              <GluestackText
                color={theme.muted}
                fontSize={theme.fonts.sizes.medium}
                textAlign="center"
              >
                {t('statsAddAmountToAccount')}
              </GluestackText>

            </VStack>


            {/* CLOSE MODAL BUTTON */}

            <ModalCloseButton
              position="absolute"
              top={0}
              right={0}
              onPress={() => setShowModal(false)}
            >

              <Icon
                as={CloseIcon}
                color={theme.text}
                size="md"
              />

            </ModalCloseButton>

          </ModalHeader>


          <Box
            flex={1}
            justifyContent="center"
          />


          {/* FORMIK FORM */}

          <Formik

            initialValues={{
              name: '',
              amount: '',
            }}

            validate={(values) => {

              const errors = {};

              if (!values.name) {
                errors.name = t('statsNameRequired');
              }

              if (!values.amount) {
                errors.amount = t('statsAmountRequired');
              }

              return errors;

            }}

            onSubmit={(values) => {

              console.log(values);

              setShowModal(false);

            }}

          >

            {({
              handleChange,
              handleSubmit,
              handleBlur,
              values,
              errors,
              touched,
            }) => (

              <>

                <ModalBody>

                  <VStack
                    space="md"
                    mt="$4"
                  >

                    {/* NAME INPUT */}

                    <Input
                      bg={theme.background}
                      borderColor={theme.border}
                      borderWidth={1}
                      borderRadius={12}
                      h={50}
                      alignItems="center"
                    >

                      <Box ml="$3" mr="$2">

                        <Ionicons
                          name="person-outline"
                          size={20}
                          color={theme.muted}
                        />

                      </Box>

                      <InputField
                        placeholder={t('statsEnterName')}
                        placeholderTextColor={theme.muted}
                        color={theme.text}
                        value={values.name}
                        onChangeText={handleChange('name')}
                        onBlur={handleBlur('name')}
                      />

                    </Input>


                    {/* NAME VALIDATION ERROR */}

                    {touched.name && errors.name && (

                      <GluestackText color="#FF0000">

                        {errors.name}

                      </GluestackText>

                    )}


                    {/* AMOUNT INPUT */}

                    <Input
                      bg={theme.background}
                      borderColor={theme.border}
                      borderWidth={1}
                      borderRadius={12}
                      h={50}
                      alignItems="center"
                    >

                      <Box ml="$3" mr="$2">

                        <Ionicons
                          name="cash-outline"
                          size={20}
                          color={theme.muted}
                        />

                      </Box>

                      <InputField
                        flex={1}
                        placeholder={t('statsEnterAmount')}
                        placeholderTextColor={theme.muted}
                        color={theme.text}
                        value={values.amount}
                        onChangeText={handleChange('amount')}
                        onBlur={handleBlur('amount')}
                      />

                    </Input>


                    {/* AMOUNT VALIDATION ERROR */}

                    {touched.amount && errors.amount && (

                      <GluestackText color="#FF0000">

                        {errors.amount}

                      </GluestackText>

                    )}

                  </VStack>

                </ModalBody>


                {/* MODAL FOOTER */}

                <ModalFooter mt="$4">

                  {/* DEPOSIT BUTTON */}

                  <Button
                    w="100%"
                    h={50}
                    borderRadius={12}
                    bg="#713DF0"
                    mt="$2"
                    onPress={handleSubmit}
                  >

                    <HStack
                      alignItems="center"
                      space="sm"
                    >

                      <Ionicons
                        name="download-outline"
                        size={20}
                        color="#FFFFFF"
                      />

                      <ButtonText
                        color="#FFFFFF"
                        fontWeight={theme.fonts.weights.bold}
                        fontSize={theme.fonts.sizes.medium}
                      >
                        {t('statsDeposit')}
                      </ButtonText>

                    </HStack>

                  </Button>


                  {/* CANCEL BUTTON */}

                  <Button
                    variant="outline"
                    w="100%"
                    h={48}
                    borderRadius={12}
                    borderColor={theme.border}
                    bg="transparent"
                    onPress={() => setShowModal(false)}
                    mt="$2"
                  >

                    <ButtonText
                      color={theme.muted}
                      fontWeight={theme.fonts.weights.semibold}
                      fontSize={theme.fonts.sizes.medium}
                    >
                      {t('statsCancel')}
                    </ButtonText>

                  </Button>

                </ModalFooter>

              </>

            )}

          </Formik>

        </ModalContent>

      </Modal>

    </SafeAreaView>

  );

};

export default App;
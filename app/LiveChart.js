
import React, { useEffect, useState, useRef } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';

import Svg, {
  Line,
  Rect,
} from 'react-native-svg';

import {
  PinchGestureHandler,
  State,
} from 'react-native-gesture-handler';

import { io } from 'socket.io-client';

// Backend URL
const BACKEND_URL = 'http://192.168.5.60:3000';

// Chart intervals
const intervals = [
  '1m',
  '5m',
  '15m',
  '1h',
  '4h',
  '1d',
  '1w',
  '1M',
];

const SCREEN_WIDTH = Dimensions.get('window').width;

function CandlestickChart({ data }) {

  const chartHeight = 260;
  const baseCandleWidth = 7;
  const baseCandleGap = 5;

  const chartPadding = 15;

  const PRICE_AXIS_WIDTH = 69; //reserved for y axis pricing

  //   width for candles
  const chartViewportWidth = Math.max(
    120,
    SCREEN_WIDTH - 24 - PRICE_AXIS_WIDTH
  );

  //  Zoom state
  const [zoom, setZoom] = useState(1);

const scrollRef = useRef(null);

const baseZoomRef = useRef(1); //the latest zoom
const startOffsetRef = useRef(0); // remember the scroll position when zoom start
const focalXRef = useRef(0); //position where fingers are put
const scrollOffsetRef = useRef(0); //current horizontal scroll position 

  //  Dynamic candle dimensions
  const candleWidth = baseCandleWidth * zoom;
  const candleGap = baseCandleGap * zoom;

  const candleStep = candleWidth + candleGap;

  //  Calculate chart width according to zoom
  const chartWidth = Math.max(
    chartViewportWidth,
    data.length * candleStep + chartPadding * 2
  );

  // Find highest price
  const highestPrice = Math.max(
    ...data.map(item => Number(item.high))
  );

  // Find lowest price
  const lowestPrice = Math.min(
    ...data.map(item => Number(item.low))
  );

  // Calculate price range
  const priceRange = highestPrice - lowestPrice || 1;

  // Convert price into chart Y position
  const getY = (price) => {

    return chartPadding +
      ((highestPrice - Number(price)) / priceRange) *
      (chartHeight - chartPadding * 2);

  };

  //  Format Y-axis prices
  const formatPrice = (price) => {

    return price.toLocaleString(undefined, {
      maximumFractionDigits: 2,
      minimumFractionDigits: 0,
    });

  };

  //  Handle pinch gesture
 const handlePinch = (event) => {

  const scale = event.nativeEvent.scale;

  const newZoom = Math.max(
    0.5,
    Math.min(3, baseZoomRef.current * scale)
  );

  const ratio = newZoom / baseZoomRef.current;

  // Calculate new scroll position
  const newOffset =
    (startOffsetRef.current + focalXRef.current) * ratio
    - focalXRef.current;

  setZoom(newZoom);

  scrollRef.current?.scrollTo({ //move to newly calculates scroll position
    x: Math.max(0, newOffset),
    animated: false,
  });

};
  //  Handle pinch gesture state
  const handlePinchState = (event) => {

  if (event.nativeEvent.state === State.BEGAN) {

    startOffsetRef.current = scrollOffsetRef.current;

    focalXRef.current = event.nativeEvent.focalX;

  }

  if (event.nativeEvent.state === State.END) {

    baseZoomRef.current = zoom;

  }

};

  return (

    <View style={styles.chartRow}>

      <PinchGestureHandler
        onGestureEvent={handlePinch}
        onHandlerStateChange={handlePinchState}
      >

        {/*  Chart viewport width */}
        <View style={{ width: chartViewportWidth }}>

          <ScrollView
  ref={scrollRef}
  horizontal
  showsHorizontalScrollIndicator={false}
  onScroll={(event) => {
    scrollOffsetRef.current =
      event.nativeEvent.contentOffset.x;
  }}
  scrollEventThrottle={16}
>

            <Svg
              width={chartWidth}
              height={chartHeight}
            >

              {/* Horizontal grid lines */}

              {[0, 1, 2, 3, 4].map(index => {

                const y = chartPadding +
                  index *
                  ((chartHeight - chartPadding * 2) / 4);

                return (

                  <Line
                    key={index}
                    x1={0}
                    y1={y}
                    x2={chartWidth}
                    y2={y}
                    stroke="#2B3139"
                    strokeWidth={1}
                  />

                );

              })}

              {/* Draw candles */}

              {data.map((candle, index) => {

                const open = Number(candle.open);
                const high = Number(candle.high);
                const low = Number(candle.low);
                const close = Number(candle.close);

                // Green if price increased, red if decreased
                const candleColor =
                  close >= open ? '#0ECB81' : '#F6465D';

                //  X position depends on zoom
                const x = chartPadding +
                  index * candleStep;

                // Calculate Y positions
                const openY = getY(open);
                const closeY = getY(close);
                const highY = getY(high);
                const lowY = getY(low);

                // Candle body position
                const bodyY = Math.min(openY, closeY);

                // Candle body height
                const bodyHeight = Math.max(
                  Math.abs(closeY - openY),
                  2
                );

                return (

                  <React.Fragment key={candle.timestamp}>

                    {/* Candle wick */}

                    <Line
                      x1={x + candleWidth / 2}
                      y1={highY}
                      x2={x + candleWidth / 2}
                      y2={lowY}
                      stroke={candleColor}
                      strokeWidth={1.5}
                    />

                    {/* Candle width changes with zoom */}
                    <Rect
                      x={x}
                      y={bodyY}
                      width={candleWidth}
                      height={bodyHeight}
                      fill={candleColor}
                    />

                  </React.Fragment>

                );

              })}

            </Svg>

          </ScrollView>

        </View>

      </PinchGestureHandler>

      {/* FIXED Y AXIS */}

      <View
        style={[
          styles.priceAxis,
          { height: chartHeight, width: PRICE_AXIS_WIDTH }
        ]}
      >

        {[0, 1, 2, 3, 4].map(index => {

          // Calculate price for  axis
          const price = highestPrice -
            (priceRange * index / 4);

          // where to place the price 
          const y = chartPadding +
            index *
            ((chartHeight - chartPadding * 2) / 4);

          return (

            <Text
              key={index}
              style={[
                styles.axisPrice,
                { top: y - 8 }
              ]}
              numberOfLines={1}
            >
              {formatPrice(price)}
            </Text>

          );

        })}

      </View>

    </View>

  );

}


// MAIN SCREEN

export default function LiveChartScreen() {

  const [chartData, setChartData] = useState([]);

  const [livePrice, setLivePrice] = useState(null);

  const [interval, setInterval] = useState('1m');

  const [loading, setLoading] = useState(true);


  useEffect(() => {

    setLoading(true);
    setChartData([]);
    setLivePrice(null);

    // Fetch historical candlestick data

    fetch(
      `${BACKEND_URL}/api/binance-history?symbol=BTCUSDT&interval=${interval}`
    )

      .then(res => {

        if (!res.ok) {
          throw new Error('Failed to fetch historical data');
        }

        return res.json();

      })

      .then(history => {

        setChartData(history);

        if (history.length > 0) {

          const lastCandle = history[history.length - 1];

          setLivePrice(Number(lastCandle.close));

        }

      })

      .catch(err => {

        console.error('History fetch error:', err);

      })

      .finally(() => {

        setLoading(false);

      });


    // Connect Socket.IO

    const socket = io(BACKEND_URL);

    socket.on('connect', () => {

      console.log('Socket connected:', socket.id);

      // Request selected interval
      socket.emit('change_interval', interval);

    });


    // Receive live updates

    socket.on('binance_price_update', (point) => {

      console.log('Live candle received:', point);

      const newCandle = {
        timestamp: point.timestamp,
        open: Number(point.open),
        high: Number(point.high),
        low: Number(point.low),
        close: Number(point.close),
      };

      setLivePrice(newCandle.close);

      setChartData(prev => {

        if (prev.length === 0) {
          return [newCandle];
        }

        const updated = [...prev];

        const lastCandle = updated[updated.length - 1];

        // Update existing candle
        if (lastCandle.timestamp === newCandle.timestamp) {

          updated[updated.length - 1] = newCandle;

        }

        else {

          updated.push(newCandle);

          // Keep latest 100 candles
          if (updated.length > 100) {
            updated.shift();
          }

        }

        return updated;

      });

    });


    socket.on('connect_error', err => {

      console.error('Socket connection error:', err.message);

    });


    // Disconnect socket when interval changes
    // or screen closes

    return () => {

      socket.disconnect();

    };

  }, [interval]);


  // Loading screen

  if (loading || chartData.length === 0) {

    return (

      <View style={styles.center}>

        <ActivityIndicator
          size="large"
          color="#8b3dff"
        />

        <Text style={styles.loadingText}>
          Loading BTC/USDT chart...
        </Text>

      </View>

    );

  }


  return (

    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >

      {/* Symbol */}

      <Text style={styles.symbol}>
        BTC / USDT
      </Text>


      {/* Live price */}

      <Text style={styles.price}>

        $
        {livePrice !== null
          ? livePrice.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })
          : '--'}

      </Text>


      {/* Interval selector */}

      <View style={styles.intervalContainer}>

        {intervals.map(item => (

          <TouchableOpacity
            key={item}
            onPress={() => setInterval(item)}
            style={[
              styles.intervalButton,
              interval === item && styles.activeInterval,
            ]}
          >

            <Text
              style={[
                styles.intervalText,
                interval === item && styles.activeIntervalText,
              ]}
            >
              {item}
            </Text>

          </TouchableOpacity>

        ))}

      </View>


      {/* Chart heading */}

      <Text style={styles.chartTitle}>
        BTC/USDT Candlestick Chart
      </Text>


      {/*  Candlestick chart with pinch zoom and Y-axis */}

      <CandlestickChart data={chartData} />


      {/* Candle information */}

      <View style={styles.legend}>

        <View style={styles.legendItem}>

          <View style={styles.greenDot} />

          <Text style={styles.legendText}>
            Bullish
          </Text>

        </View>


        <View style={styles.legendItem}>

          <View style={styles.redDot} />

          <Text style={styles.legendText}>
            Bearish
          </Text>

        </View>

      </View>

    </ScrollView>

  );

}


// STYLES

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#161A1E',
  },

  content: {
    paddingTop: 60,
    paddingHorizontal: 12,
    paddingBottom: 30,
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#161A1E',
  },

  loadingText: {
    color: '#EAECEF',
    marginTop: 10,
  },

  symbol: {
    color: '#848E9C',
    fontSize: 16,
    fontWeight: '600',
  },

  price: {
    color: '#EAECEF',
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 20,
  },

  intervalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    marginBottom: 20,
  },

  intervalButton: {
    paddingVertical: 9,
    paddingHorizontal: 11,
    borderRadius: 5,
  },

  activeInterval: {
    backgroundColor: '#8b3dff',
  },

  intervalText: {
    color: '#848E9C',
    fontSize: 13,
    fontWeight: '600',
  },

  activeIntervalText: {
    color: '#FFFFFF',
  },

  chartTitle: {
    color: '#EAECEF',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 15,
  },

  chartRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    width: '100%',
  },

  priceAxis: {
    position: 'relative',
    backgroundColor: '#161A1E',
    borderLeftWidth: 1,
    borderLeftColor: '#2B3139',
  },

  
  axisPrice: {
    position: 'absolute',
    right: 2,
    width: '75%',
    color: '#848E9C',
    fontSize: 10,
    textAlign: 'right',
  },

  zoomText: {
    color: '#848E9C',
    fontSize: 11,
    marginTop: 12,
    textAlign: 'center',
  },

  legend: {
    flexDirection: 'row',
    marginTop: 15,
    gap: 20,
  },

  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  greenDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#0ECB81',
  },

  redDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#F6465D',
  },

  legendText: {
    color: '#848E9C',
    fontSize: 12,
  },

});

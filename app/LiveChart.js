import React, { useEffect, useState, useRef, useLayoutEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import Svg, { Line, Rect, Polyline } from 'react-native-svg';
import { PinchGestureHandler, State } from 'react-native-gesture-handler';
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

function CandlestickChart({ data, interval }) {
  const chartHeight = 260;
  const TIME_AXIS_HEIGHT = 26; // reserved for X-axis timestamps
  const baseCandleWidth = 7;
  const baseCandleGap = 5;

  const chartPadding = 15;
  const PRICE_AXIS_WIDTH = 69; // reserved for y axis pricing

  // Width for candles
  const chartViewportWidth = Math.max(
    120,
    SCREEN_WIDTH - 24 - PRICE_AXIS_WIDTH
  );

  // Zoom, gesture & selection state
  const [zoom, setZoom] = useState(1);
  const [isPinching, setIsPinching] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const scrollRef = useRef(null);
  const hasScrolledToEndRef = useRef(false);
  const baseZoomRef = useRef(1); // zoom when pinch started
  const currentZoomRef = useRef(1); // latest zoom value (avoids stale closures)
  const startOffsetRef = useRef(0); // scroll position when pinch started
  const focalXRef = useRef(0); // finger focal point X
  const scrollOffsetRef = useRef(0); // current horizontal scroll position
  const pendingScrollXRef = useRef(null); // scroll target applied after layout

  // Clear selected candle when interval changes
  useEffect(() => {
    setSelectedIndex(null);
  }, [interval]);

  // Dynamic candle dimensions
  const candleWidth = baseCandleWidth * zoom;
  const candleGap = baseCandleGap * zoom;
  const candleStep = candleWidth + candleGap;

  // Calculate chart width according to zoom
  const chartWidth = Math.max(
    chartViewportWidth,
    data.length * candleStep + chartPadding * 2
  );

  // Sync scrollTo AFTER React updates the SVG width & candle positions
 useLayoutEffect(() => {

  // First time chart opens: scroll to the latest candle
  if (!hasScrolledToEndRef.current && data.length > 0) {

    const maxOffset = Math.max(
      0,
      chartWidth - chartViewportWidth
    );

    scrollRef.current?.scrollTo({
      x: maxOffset,
      animated: false,
    });

    scrollOffsetRef.current = maxOffset;

    hasScrolledToEndRef.current = true;

    return;
  }

  // Existing pinch zoom scroll functionality
  if (pendingScrollXRef.current !== null) {

    const targetX = pendingScrollXRef.current;
    pendingScrollXRef.current = null;

    scrollRef.current?.scrollTo({
      x: targetX,
      animated: false,
    });

    scrollOffsetRef.current = targetX;
  }

}, [zoom, chartWidth, data.length]);

  // Find highest & lowest price
  const highestPrice = Math.max(...data.map(item => Number(item.high)));
  const lowestPrice = Math.min(...data.map(item => Number(item.low)));

  // Calculate price range
  const priceRange = highestPrice - lowestPrice || 1;

  // Convert price into chart Y position
  const getY = (price) => {
    return (
      chartPadding +
      ((highestPrice - Number(price)) / priceRange) *
        (chartHeight - chartPadding * 2)
    );
  };

  
// MA calcuation 
 const calculateMA = (data, period = 20)=> {

 return data.map((candle, index)=>{
 if(index < period - 1 )return null; //if there are 20 candles
  
 const prices = data
 .slice(index - period + 1, index + 1) // (0,20)
 .map(item => Number(item.close));

 const average = 
 prices.reduce((sum, price) => sum + price, 0)/ period; // add all the prices and divide by 20
 return average;

 }
 );
 };

 // calculate EMA

 const calculateEMA = (data, period = 20) => {
  if (data.length < period) return[];
  const multiplier = 2 / (period + 1);
  
  const firstPrices = data
  .slice(0, period)
  .map(candle => Number(candle.close));

  let previousEMA =
  firstPrices.reduce((sum, price)=> sum + price, 0)/period;
  
  const emaValues = Array(period - 1).fill(null);
  emaValues.push(previousEMA);
  for (let i = period; i < data.length; i++){
    const currentPrice = Number(data[i].close);
    const currentEMA = 
    currentPrice * multiplier + previousEMA * (1 - multiplier);
    emaValues.push(currentEMA);
    previousEMA = currentEMA;
  
  }
  return emaValues;
 };
   

 const maValues = calculateMA(data, 20);
const emaValues = calculateEMA(data, 20);

const createLinePoints = (values) =>
  values
    .map((value, index) => {
      
      if (value === null || value === undefined) return null;

      const x =
        chartPadding + index * candleStep + candleWidth / 2;

      const y = getY(value);

      return `${x},${y}`;
    })
    .filter(Boolean)
    .join(' ');

const maPoints = createLinePoints(maValues);
const emaPoints = createLinePoints(emaValues);
   

  // Format Y-axis prices
  const formatPrice = (price) => {
    return Number(price).toLocaleString(undefined, {
      maximumFractionDigits: 2,
      minimumFractionDigits: 2,
    });
  };

  // Format X-axis timestamps to match the selected interval
  const formatTime = (timestamp) => {
    const date = new Date(Number(timestamp));
    const pad = (n) => String(n).padStart(2, '0');

    if (interval === '1d' || interval === '1w') {
      return `${pad(date.getMonth() + 1)}/${pad(date.getDate())}`;
    }
    if (interval === '1M') {
      return `${date.getFullYear()}/${pad(date.getMonth() + 1)}`;
    }
    // 1m, 5m, 15m, 1h, 4h
    return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  };

  // Full date & time for the selected candle header & badge
  const formatFullDateTime = (timestamp) => {
    const date = new Date(Number(timestamp));
    const pad = (n) => String(n).padStart(2, '0');
    const datePart = `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(
      date.getDate()
    )}`;

    if (interval === '1d' || interval === '1w' || interval === '1M') {
      return datePart;
    }
    return `${datePart} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
  };

  // Show a timestamp every ~65px so labels don't overlap when zooming
  const labelInterval = Math.max(1, Math.ceil(65 / candleStep));

  // Handle pinch gesture
  const handlePinch = (event) => {
    const scale = event.nativeEvent.scale;

    const newZoom = Math.max(
      0.5,
      Math.min(3, baseZoomRef.current * scale)
    );

    // Skip tiny sub-pixel updates that cause jitter
    if (Math.abs(newZoom - currentZoomRef.current) < 0.01) {
      return;
    }

    const ratio = newZoom / baseZoomRef.current;

    // Clamp scroll offset to the real max scrollable width
    const newChartWidth = Math.max(
      chartViewportWidth,
      data.length * (baseCandleWidth + baseCandleGap) * newZoom +
        chartPadding * 2
    );
    const maxOffset = Math.max(0, newChartWidth - chartViewportWidth);

    const rawOffset =
      (startOffsetRef.current + focalXRef.current) * ratio - focalXRef.current;
    const clampedOffset = Math.max(0, Math.min(maxOffset, rawOffset));

    currentZoomRef.current = newZoom;
    pendingScrollXRef.current = clampedOffset;
    setZoom(newZoom);
  };

  // Handle pinch gesture state
  const handlePinchState = (event) => {
    const state = event.nativeEvent.state;

    if (state === State.BEGAN) {
      setIsPinching(true);
      startOffsetRef.current = scrollOffsetRef.current;
      focalXRef.current = event.nativeEvent.focalX;
    }

    if (
      state === State.END ||
      state === State.CANCELLED ||
      state === State.FAILED
    ) {
      setIsPinching(false);
      baseZoomRef.current = currentZoomRef.current;
    }
  };

  // Selected candle calculations
  const selectedCandle =
    selectedIndex !== null && data[selectedIndex] ? data[selectedIndex] : null;

  const isSelectedBullish = selectedCandle
    ? Number(selectedCandle.close) >= Number(selectedCandle.open)
    : true;
  const selectedColor = isSelectedBullish ? '#0ECB81' : '#F6465D';

  const changePct = selectedCandle
    ? ((Number(selectedCandle.close) - Number(selectedCandle.open)) /
        (Number(selectedCandle.open) || 1)) *
      100
    : 0;

  const rangePct = selectedCandle
    ? ((Number(selectedCandle.high) - Number(selectedCandle.low)) /
        (Number(selectedCandle.low) || 1)) *
      100
    : 0;

  const selectedXCenter =
    selectedCandle !== null
      ? chartPadding + selectedIndex * candleStep + candleWidth / 2
      : null;

  // Snap horizontal crosshair & Y-axis badge to the selected candle's Close price
  const selectedCloseY = selectedCandle ? getY(selectedCandle.close) : null;

  return (
    <View>
      {/* OHLC Details Bar */}
      <View style={styles.ohlcBar}>
        {selectedCandle ? (
          <>
            <View style={styles.ohlcRow}>
              <Text style={styles.ohlcDate}>
                {formatFullDateTime(selectedCandle.timestamp)}
              </Text>
              <Text style={styles.ohlcLabel}>
                Open{' '}
                <Text style={{ color: selectedColor }}>
                  {formatPrice(selectedCandle.open)}
                </Text>
              </Text>
              <Text style={styles.ohlcLabel}>
                High{' '}
                <Text style={{ color: selectedColor }}>
                  {formatPrice(selectedCandle.high)}
                </Text>
              </Text>
            </View>
            <View style={styles.ohlcRow}>
              <Text style={styles.ohlcLabel}>
                Low{' '}
                <Text style={{ color: selectedColor }}>
                  {formatPrice(selectedCandle.low)}
                </Text>
              </Text>
              <Text style={styles.ohlcLabel}>
                Close{' '}
                <Text style={{ color: selectedColor }}>
                  {formatPrice(selectedCandle.close)}
                </Text>
              </Text>
              <Text style={styles.ohlcLabel}>
                CHANGE{' '}
                <Text style={{ color: selectedColor }}>
                  {changePct >= 0 ? '+' : ''}
                  {changePct.toFixed(2)}%
                </Text>
              </Text>
              <Text style={styles.ohlcLabel}>
                Range{' '}
                <Text style={{ color: selectedColor }}>
                  {rangePct.toFixed(2)}%
                </Text>
              </Text>
            </View>
          </>
        ) : (
          <Text style={styles.ohlcHint}>
            Tap any candle to see details
          </Text>
        )}
      </View>

      <View style={styles.chartRow}>
        <PinchGestureHandler
          onGestureEvent={handlePinch}
          onHandlerStateChange={handlePinchState}
        >
          {/* Chart viewport width */}
          <View style={{ width: chartViewportWidth }}>
            <ScrollView
              ref={scrollRef}
              horizontal
              scrollEnabled={!isPinching}
              showsHorizontalScrollIndicator={false}
              onScroll={(event) => {
                if (!isPinching) {
                  scrollOffsetRef.current = event.nativeEvent.contentOffset.x;
                }
              }}
              scrollEventThrottle={16}
            >
              <View>
                <View style={{ position: 'relative' }}>
                  <Svg width={chartWidth} height={chartHeight}>
                    {/* Horizontal grid lines */}
                    {[0, 1, 2, 3, 4].map(index => {
                      const y =
                        chartPadding +
                        index * ((chartHeight - chartPadding * 2) / 4);

                      return (
                        <Line
                          key={`h-${index}`}
                          x1={0}
                          y1={y}
                          x2={chartWidth}
                          y2={y}
                          stroke="#2B3139"
                          strokeWidth={1}
                        />
                      );
                    })}

                    {/* Vertical grid lines */}
                    {data.map((candle, index) => {
                      if (index % labelInterval !== 0) return null;

                      const xCenter =
                        chartPadding + index * candleStep + candleWidth / 2;

                      return (
                        <Line
                          key={`v-${candle.timestamp}`}
                          x1={xCenter}
                          y1={0}
                          x2={xCenter}
                          y2={chartHeight}
                          stroke="#2B3139"
                          strokeWidth={1}
                          strokeOpacity={0.5}
                        />
                      );
                    })}

                    {/* Selected candle dashed crosshair lines */}
                    {selectedXCenter !== null && selectedCloseY !== null && (
                      <>
                        {/* Vertical crosshair */}
                        <Line
                          x1={selectedXCenter}
                          y1={0}
                          x2={selectedXCenter}
                          y2={chartHeight}
                          stroke="#EAECEF"
                          strokeWidth={1}
                          strokeDasharray="4,4"
                          strokeOpacity={0.7}
                        />
                        {/* Horizontal crosshair at Close price */}
                        <Line
                          x1={0}
                          y1={selectedCloseY}
                          x2={chartWidth}
                          y2={selectedCloseY}
                          stroke="#EAECEF"
                          strokeWidth={1}
                          strokeDasharray="4,4"
                          strokeOpacity={0.7}
                        />
                      </>
                    )}

                    {/* Draw candles */}
                    {data.map((candle, index) => {
                      const open = Number(candle.open);
                      const high = Number(candle.high);
                      const low = Number(candle.low);
                      const close = Number(candle.close);

                      // Green if price increased, red if decreased
                      const candleColor = close >= open ? '#0ECB81' : '#F6465D';

                      // X position depends on zoom
                      const x = chartPadding + index * candleStep;

                      // Calculate Y positions
                      const openY = getY(open);
                      const closeY = getY(close);
                      const highY = getY(high);
                      const lowY = getY(low);

                      // Candle body position & height
                      const bodyY = Math.min(openY, closeY);
                      const bodyHeight = Math.max(Math.abs(closeY - openY), 2);

                      const isSelected = index === selectedIndex;

                      return (
                        <React.Fragment key={candle.timestamp}>
                          {/* Candle wick */}
                          <Line
                            x1={x + candleWidth / 2}
                            y1={highY}
                            x2={x + candleWidth / 2}
                            y2={lowY}
                            stroke={candleColor}
                            strokeWidth={isSelected ? 2 : 1.5}
                          />

                          {/* Candle body */}
                          <Rect
                            x={x}
                            y={bodyY}
                            width={candleWidth}
                            height={bodyHeight}
                            fill={candleColor}
                            stroke={isSelected ? '#EAECEF' : 'none'}
                            strokeWidth={isSelected ? 1 : 0}
                          />
                        </React.Fragment>
                      );
                    })}

                    {/*MA LINE BLUE*/}
                    {maPoints.length > 0 && (
                      <Polyline
                      points={maPoints}
                      fill= "none"
                      stroke="#3B82F6"
                      strokeWidth={2}
                      /> 
                    )
                    }

                    {/*EMA LINE YELLOW*/}
                    {emaPoints.length > 0 && (
                      <Polyline
                      points={emaPoints}
                      fill="none"
                      stroke="#EAB308"
                      strokeWidth={2}
                      />
                    )
                    }

                    {/* Divider line above the X-axis */}
                    <Line
                      x1={0}
                      y1={chartHeight}
                      x2={chartWidth}
                      y2={chartHeight}
                      stroke="#2B3139"
                      strokeWidth={1}
                    />
                  </Svg> 
                         <View style={styles.legendItem}>
                   <View style={{
                 width: 18,
               height: 3,
             backgroundColor: '#3B82F6'
             }} />
               <Text style={styles.legendText}>MA 20</Text>
                     </View>

                <View style={styles.legendItem}>
                <View style={{
                width: 18,
                height: 3,
                backgroundColor: '#EAB308'
                    }} />
              <Text style={styles.legendText}>EMA 20</Text>
               </View>
                  

                  {/* Invisible tap areas over each candle column */}
                  {data.map((candle, index) => {
                    const x = chartPadding + index * candleStep - candleGap / 2;

                    return (
                      <TouchableOpacity
                        key={`hit-${candle.timestamp}`}
                        activeOpacity={1}
                        onPress={() =>
                          setSelectedIndex(prev =>
                            prev === index ? null : index
                          )
                        }
                        style={{
                          position: 'absolute',
                          left: Math.max(0, x),
                          top: 0,
                          width: candleStep,
                          height: chartHeight,
                        }}
                      />
                    );
                  })}
                </View>

                {/* X-axis timestamps (using React Native Text for reliability) */}
                <View
                  style={{
                    width: chartWidth,
                    height: TIME_AXIS_HEIGHT,
                    position: 'relative',
                  }}
                >
                  {data.map((candle, index) => {
                    if (index % labelInterval !== 0) return null;
                    const xCenter =
                      chartPadding + index * candleStep + candleWidth / 2;

                    return (
                      <Text
                        key={`t-${candle.timestamp}`}
                        style={{
                          position: 'absolute',
                          left: xCenter - 25,
                          top: 5,
                          width: 50,
                          color: '#848E9C',
                          fontSize: 10,
                          textAlign: 'center',
                        }}
                        numberOfLines={1}
                      >
                        {formatTime(candle.timestamp)}
                      </Text>
                    );
                  })}

                  {/* Highlighted timestamp badge for selected candle */}
                  {selectedCandle && selectedXCenter !== null && (
                    <View
                      style={{
                        position: 'absolute',
                        left: Math.max(
                          0,
                          Math.min(chartWidth - 106, selectedXCenter - 53)
                        ),
                        top: 2,
                        width: 106,
                        backgroundColor: '#2B3139',
                        borderRadius: 4,
                        paddingVertical: 2,
                        alignItems: 'center',
                        borderWidth: 1,
                        borderColor: '#474D57',
                      }}
                    >
                      <Text
                        style={{
                          color: '#EAECEF',
                          fontSize: 9,
                          fontWeight: '600',
                        }}
                        numberOfLines={1}
                      >
                        {formatFullDateTime(selectedCandle.timestamp)}
                      </Text>
                    </View>
                  )}
                </View>
              </View>


            </ScrollView>
          </View>

        </PinchGestureHandler>

        {/* FIXED Y AXIS */}
        <View
          style={[
            styles.priceAxis,
            {
              height: chartHeight + TIME_AXIS_HEIGHT,
              width: PRICE_AXIS_WIDTH,
            },
          ]}
        >
          {[0, 1, 2, 3, 4].map(index => {
            const price = highestPrice - (priceRange * index) / 4;
            const y =
              chartPadding + index * ((chartHeight - chartPadding * 2) / 4);

            return (
              <Text
                key={index}
                style={[styles.axisPrice, { top: y - 8 }]}
                numberOfLines={1}
              >
                {formatPrice(price)}
              </Text>
            );
          })}

          {/* Highlighted Close price badge on Y-axis */}
          {selectedCandle && selectedCloseY !== null && (
            <View
              style={[
                styles.selectedPriceBadge,
                {
                  top: Math.max(
                    0,
                    Math.min(chartHeight - 20, selectedCloseY - 10)
                  ),
                  backgroundColor: selectedColor,
                },
              ]}
            >
              <Text style={styles.selectedPriceText} numberOfLines={1}>
                {formatPrice(selectedCandle.close)}
              </Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

// MAIN SCREEN
export default function LiveChartScreen({ route }) {

  const symbol = route.params?.symbol || 'BTCUSDT';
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
      `${BACKEND_URL}/api/binance-history?symbol=${symbol}&interval=${interval}`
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

  socket.emit('change_market', {
    symbol: symbol,
    interval: interval,
  });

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

        // Update existing candle or append new one
        if (lastCandle.timestamp === newCandle.timestamp) {
          updated[updated.length - 1] = newCandle;
        } else {
          updated.push(newCandle);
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

    // Disconnect socket when interval changes or screen closes
    return () => {
      socket.disconnect();
    };
  }, [interval,symbol]);

  // Loading screen
  if (loading || chartData.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#8b3dff" />
        <Text style={styles.loadingText}>
  Loading {symbol} chart...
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
  {symbol.replace('USDT', '')} / USDT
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
  {symbol} Candlestick Chart
</Text>

      {/* Candlestick chart with pinch zoom, Y-axis, X-axis timestamps, and tap selection */}
      <CandlestickChart data={chartData} interval={interval} />

      {/* Candle information */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={styles.greenDot} />
          <Text style={styles.legendText}>Bullish</Text>
        </View>

        <View style={styles.legendItem}>
          <View style={styles.redDot} />
          <Text style={styles.legendText}>Bearish</Text>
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
    marginBottom: 8,
  },
  ohlcBar: {
    minHeight: 40,
    backgroundColor: '#1E2329',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
    marginBottom: 8,
    justifyContent: 'center',
  },
  ohlcRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
  },
  ohlcDate: {
    color: '#EAECEF',
    fontSize: 10,
    fontWeight: '600',
  },
  ohlcLabel: {
    color: '#848E9C',
    fontSize: 10,
  },
  ohlcHint: {
    color: '#848E9C',
    fontSize: 11,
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
    width: '90%',
    color: '#848E9C',
    fontSize: 10,
    textAlign: 'right',
  },
  selectedPriceBadge: {
    position: 'absolute',
    left: 2,
    right: 2,
    height: 20,
    borderRadius: 3,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 2,
  },
  selectedPriceText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '700',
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
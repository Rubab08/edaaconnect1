
import React from 'react';

import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

const coins = [
  {
    name: 'Bitcoin',
    symbol: 'BTC',
    pair: 'BTCUSDT',
  },
  {
    name: 'Ethereum',
    symbol: 'ETH',
    pair: 'ETHUSDT',
  },
  {
    name: 'USD Coin',
    symbol: 'USDC',
    pair: 'USDCUSDT',
  },
  {
    name: 'Solana',
    symbol: 'SOL',
    pair: 'SOLUSDT',
  },
];

export default function CryptoListScreen({ navigation }) {

  const renderCoin = ({ item }) => {

    return (

      <TouchableOpacity
        style={styles.coinItem}
        onPress={() => {

          navigation.navigate('LiveChart', {
            symbol: item.pair,
          });

        }}
      >

        <View>
          <Text style={styles.coinSymbol}>
            {item.symbol}
          </Text>

          <Text style={styles.coinName}>
            {item.name}
          </Text>
        </View>

        <Text style={styles.coinPair}>
          {item.pair}
        </Text>

      </TouchableOpacity>

    );

  };

  return (

    <View style={styles.container}>

      <Text style={styles.heading}>
        Cryptocurrency Markets
      </Text>

      <FlatList
        data={coins}
        keyExtractor={item => item.symbol}
        renderItem={renderCoin}
      />

    </View>

  );

}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#161A1E',
    padding: 20,
    paddingTop: 60,
  },

  heading: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 25,
  },

  coinItem: {
    backgroundColor: '#1E2329',
    padding: 18,
    borderRadius: 10,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  coinSymbol: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },

  coinName: {
    color: '#848E9C',
    marginTop: 4,
  },

  coinPair: {
    color: '#0ECB81',
    fontWeight: '600',
  },

});

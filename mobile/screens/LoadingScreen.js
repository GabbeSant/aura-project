import React, { useEffect } from 'react';
import { ActivityIndicator, Text, Image } from 'react-native';
import { Panel, portraits } from '../Panel';
import { styles, palette } from '../theme';

export default function LoadingScreen({ navigation }) {
  useEffect(() => {
    const timer = setTimeout(() => navigation.replace('Welcome'), 950);
    return () => clearTimeout(timer);
  }, [navigation]);
  return (
    <Panel>
      <Image source={portraits.Nocti} resizeMode="contain" style={{ width: 150, height: 160 }} />
      <Text style={styles.title}>AURA</Text>
      <ActivityIndicator accessibilityLabel="Carregando" color={palette.gold} size="large" />
    </Panel>
  );
}

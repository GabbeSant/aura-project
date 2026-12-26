import React from 'react';
import { Image, Text, View } from 'react-native';
import { Panel, Action } from '../Panel';
import { palette, styles, useLayout } from '../theme';

export default function WelcomeScreen({ navigation }) {
  const { wide, content, height } = useLayout();
  const size = Math.min(content * (wide ? 0.48 : 1), height * (wide ? 0.75 : 0.45));
  return (
    <Panel>
      <View style={[styles.stack, { flexDirection: wide ? 'row' : 'column', gap: 0 }]}>
        <View style={[styles.stack, { width: wide ? '48%' : '100%' }]}>
          <Text
            accessibilityRole="header"
            style={[
              styles.title,
              { fontSize: Math.min(150, content * (wide ? 0.15 : 0.26)), color: palette.gold, letterSpacing: 4 },
            ]}
          >
            AURA
          </Text>
          <Text
            style={[
              styles.text,
              { fontSize: wide ? 26 : 21, lineHeight: wide ? 36 : 28, maxWidth: wide ? 410 : 310 },
            ]}
          >
            Escolha uma carta e descubra um mundo mágico
          </Text>
          {wide && <Action label="Jogar" icon="play" onPress={() => navigation.navigate('CardScanner')} />}
        </View>
        <Image
          source={require('../assets/characters/aura-friends.png')}
          resizeMode="contain"
          accessibilityLabel="Nocti, Mobi e Luno"
          style={{ width: size, height: size }}
        />
        {!wide && <Action label="Jogar" icon="play" onPress={() => navigation.navigate('CardScanner')} />}
      </View>
    </Panel>
  );
}

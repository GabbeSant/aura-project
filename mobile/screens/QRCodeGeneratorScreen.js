import React, { useState } from 'react';
import { Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { cards } from '../cards';
import { Panel, styles, Action } from '../Panel';

export default function QRCodeGeneratorScreen({ navigation }) {
  const [card, setCard] = useState(cards[0]);
  return (
    <Panel title="QR das cartas" navigation={navigation}>
      <Text style={styles.text}>
        Mostre este código à câmera do outro aparelho. A leitura identifica o personagem.
      </Text>
      <View style={{ backgroundColor: 'white', padding: 20 }}>
        <QRCode value={card.id} size={188} />
      </View>
      <Text style={styles.mode}>
        {card.name} • {card.animal}
      </Text>
      <View style={styles.row}>
        {cards.map((item) => (
          <Action small key={item.id} secondary={item !== card} label={item.name} onPress={() => setCard(item)} />
        ))}
      </View>
    </Panel>
  );
}

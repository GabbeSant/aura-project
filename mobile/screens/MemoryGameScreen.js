import React, { useState, useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';
import { styles, useLayout } from '../theme';
import { Panel, Action } from '../Panel';
import { Feedback, Stats, Tile } from '../GameView';
import { GameAlert } from '../GameAlert';
import { api } from '../api';

function CardFace({ faceUp, card, size }) {
  const flip = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const animation = Animated.timing(flip, { toValue: faceUp ? 1 : 0, duration: 180, useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [faceUp, flip]);
  const scaleX = flip.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0.1, 1] });
  return (
    <Animated.Image
      source={faceUp ? card.image : require('../assets/characters/luno/luno-face.png')}
      resizeMode="contain"
      style={{ width: size * 0.72, height: size * 0.72, transform: [{ scaleX }] }}
    />
  );
}

export default function MemoryGameScreen({ navigation, route }) {
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const mode = route.params?.mode;
  const [feedback, setFeedback] = useState('');
  const flipTimer = useRef();
  const requestId = useRef(0);
  const [sending, setSending] = useState(false);

  const cardImages = [
    { id: 1, image: require('../assets/games/memory/owl.png') },
    { id: 2, image: require('../assets/games/memory/trees.png') },
    { id: 3, image: require('../assets/games/memory/star.png') },
    { id: 4, image: require('../assets/games/memory/mushroom.png') },
    { id: 5, image: require('../assets/games/memory/leaf.png') },
    { id: 6, image: require('../assets/games/memory/full-moon.png') },
  ];

  const initializeGame = () => {
    clearTimeout(flipTimer.current);
    requestId.current++;
    setFeedback('');
    setSending(false);
    let gameCards = [];
    cardImages.forEach((item, index) => {
      gameCards.push(
        { id: index * 2, type: item.id, image: item.image },
        { id: index * 2 + 1, type: item.id, image: item.image },
      );
    });
    for (let i = gameCards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [gameCards[i], gameCards[j]] = [gameCards[j], gameCards[i]];
    }
    setCards(gameCards);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
  };

  useEffect(() => {
    initializeGame();
    return () => {
      clearTimeout(flipTimer.current);
      requestId.current++;
    };
  }, []);

  const sendLedCommand = async (command) => {
    const id = ++requestId.current;
    const result = { ACERTOU: 'Acertou!', ERROU: 'Tente outra vez!', TESTE_LEDS: 'Teste' }[command];
    setSending(true);
    setFeedback(result);
    try {
      const response = await api.sendCommand(command, mode);
      if (id !== requestId.current) return;
      setFeedback(result + (response.simulated ? ' LED simulado • ' + response.simulatedLed : ' Comando enviado'));
    } catch {
      if (id === requestId.current) setFeedback(result + ' Sem confirmação do servidor');
    } finally {
      if (id === requestId.current) setSending(false);
    }
  };

  const handleCardPress = (cardId) => {
    if (flipped.length >= 2 || flipped.includes(cardId) || matched.includes(cardId)) {
      return;
    }

    const newFlipped = [...flipped, cardId];
    setFlipped(newFlipped);
    setMoves(moves + 1);

    if (newFlipped.length === 2) {
      const firstId = newFlipped[0];
      const secondId = newFlipped[1];
      const firstCard = cards.find((card) => card.id === firstId);
      const secondCard = cards.find((card) => card.id === secondId);

      if (firstCard.type === secondCard.type) {
        setMatched([...matched, firstId, secondId]);
        setFlipped([]);
        sendLedCommand('ACERTOU');

        if (matched.length + 2 === cards.length) {
          flipTimer.current = setTimeout(() => {
            GameAlert.alert('🎉 Parabéns!', `Você completou em ${moves + 1} movimentos!`, [
              { text: 'Jogar Novamente', onPress: initializeGame },
            ]);
          }, 500);
        }
      } else {
        flipTimer.current = setTimeout(() => {
          setFlipped([]);
        }, 800);
        sendLedCommand('ERROU');
      }
    }
  };

  const isCardFlipped = (cardId) => {
    return flipped.includes(cardId) || matched.includes(cardId);
  };

  const testLeds = async () => {
    await sendLedCommand('TESTE_LEDS');
  };

  const { content, wide, height } = useLayout();
  const columns = wide ? 4 : 3;
  const size = Math.floor(
    Math.min(148, (content - (columns - 1) * 8) / columns, Math.max(69, (height - 382) / (12 / columns))),
  );
  return (
    <Panel navigation={navigation} title="Jogo da memória" scene="night" game>
      <Stats values={{ Pares: matched.length / 2 + ' / 6', Movimentos: moves }} />
      <View style={[styles.row, { gap: 8, width: columns * size + (columns - 1) * 8 }]}>
        {cards.map((card) => {
          const faceUp = isCardFlipped(card.id);
          return (
            <Tile
              label={'Virar carta ' + (card.id + 1)}
              size={size}
              key={card.id}
              onPress={() => handleCardPress(card.id)}
              disabled={faceUp}
              color={matched.includes(card.id) ? '#b1f7d7' : faceUp ? '#fff4cf' : '#b8b6ff'}
            >
              <CardFace faceUp={faceUp} card={card} size={size} />
            </Tile>
          );
        })}
      </View>
      <Feedback>{feedback || 'Vire as cartas e encontre os pares.'}</Feedback>
      <View style={styles.row}>
        <Action label="Testar LEDs" disabled={sending} onPress={testLeds} />
        <Action label="Reiniciar" secondary onPress={initializeGame} />
      </View>
    </Panel>
  );
}

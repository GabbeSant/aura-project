import React, { useState, useEffect, useRef } from 'react';
import { Image, View, Text } from 'react-native';
import { styles, useLayout } from '../theme';
import { Panel } from '../Panel';
import { GameStart, Feedback, Stats, Tile } from '../GameView';
import { GameAlert } from '../GameAlert';

const FOODS = [
  { emoji: '🍌', name: 'Banana', isFood: true },
  { emoji: '🍎', name: 'Maçã', isFood: true },
  { emoji: '🥭', name: 'Manga', isFood: true },
  { emoji: '🍊', name: 'Laranja', isFood: true },
  { emoji: '🍇', name: 'Uva', isFood: true },
  { emoji: '🍓', name: 'Morango', isFood: true },
  { emoji: '🍉', name: 'Melancia', isFood: true },
  { emoji: '🍑', name: 'Pêssego', isFood: true },
];

const NOT_FOODS = [
  { emoji: '🪨', name: 'Pedra', isFood: false },
  { emoji: '🍂', name: 'Folha', isFood: false },
  { emoji: '🪵', name: 'Graveto', isFood: false },
  { emoji: '🧱', name: 'Tijolo', isFood: false },
  { emoji: '🪃', name: 'Bumerangue', isFood: false },
  { emoji: '🧸', name: 'Ursinho', isFood: false },
  { emoji: '⚽', name: 'Bola', isFood: false },
  { emoji: '🎈', name: 'Balão', isFood: false },
  { emoji: '🧩', name: 'Quebra-cabeça', isFood: false },
  { emoji: '🔑', name: 'Chave', isFood: false },
];

export default function FeedMonkeyGameScreen({ navigation }) {
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  function later(action, delay) {
    clearTimeout(timer.current);
    timer.current = setTimeout(action, delay);
  }
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [gameActive, setGameActive] = useState(false);
  const [objects, setObjects] = useState([]);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [monkeyMood, setMonkeyMood] = useState('normal');
  const [isWaiting, setIsWaiting] = useState(false);

  const shuffleArray = (array) => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  const generateObjects = () => {
    const shuffledFoods = shuffleArray(FOODS);
    const selectedFood = { ...shuffledFoods[0], id: 1 };

    const shuffledNotFoods = shuffleArray(NOT_FOODS);
    const selectedNotFoods = shuffledNotFoods.slice(0, 3).map((item, index) => ({
      ...item,
      id: index + 2,
    }));

    const allObjects = shuffleArray([selectedFood, ...selectedNotFoods]);
    const finalObjects = shuffleArray(allObjects).map((item, index) => ({
      ...item,
      id: index + 1,
    }));

    setObjects(finalObjects);
  };

  const startGame = () => {
    setScore(0);
    setRound(1);
    setGameActive(true);
    setMessage('');
    setMonkeyMood('normal');
    setIsWaiting(false);
    generateObjects();
  };

  const handleObjectTap = (item) => {
    if (!gameActive || isWaiting) return;

    setIsWaiting(true);

    if (item.isFood) {
      setMonkeyMood('acerto');
      setMessage(`🎉 Muito bem! ${item.name} é uma fruta!`);
      setMessageType('success');
      setScore((prev) => prev + 10);

      later(() => {
        if (round >= 10) {
          endGame(score + 10);
        } else {
          setRound((prev) => prev + 1);
          setMessage('');
          setMonkeyMood('normal');
          setIsWaiting(false);
          generateObjects();
        }
      }, 1500);
    } else {
      setMonkeyMood('erro');
      setMessage(`❌ Opa! ${item.name} não é comida!`);
      setMessageType('error');

      later(() => {
        setMessage('');
        setMonkeyMood('normal');
        setIsWaiting(false);
      }, 1500);
    }
  };

  const endGame = (finalScore) => {
    setGameActive(false);
    setMonkeyMood('normal');

    later(() => {
      let feedback = '';
      if (finalScore >= 80) feedback = '🏆 Perfeito! Você é demais!';
      else if (finalScore >= 50) feedback = '⭐ Muito bem!';
      else feedback = '💪 Continue tentando!';

      GameAlert.alert(
        '🐵 Parabéns!',
        `Frutas coletadas: ${finalScore / 10} 🍎\nPontos: ${finalScore}\n\n${feedback}`,
        [
          { text: 'Jogar de Novo', onPress: startGame },
          { text: 'Voltar', onPress: () => navigation.goBack() },
        ],
      );
    }, 500);
  };

  const getMonkeyImage = () => {
    if (monkeyMood === 'acerto') {
      return require('../assets/characters/mobi/mobi-correct.png');
    } else if (monkeyMood === 'erro') {
      return require('../assets/characters/mobi/mobi-incorrect.png');
    } else {
      return require('../assets/characters/mobi/mobi-wave.png');
    }
  };

  const { content, compact, wide } = useLayout();
  const size = Math.min(164, Math.floor((content - 12) / 2));
  const portrait = compact ? 88 : wide ? 166 : 130;
  if (!gameActive)
    return (
      <GameStart
        navigation={navigation}
        title="Alimente o macaco"
        character="Mobi"
        scene="forest"
        start={startGame}
        instructions="Qual desses itens é uma fruta? Ajude Mobi durante dez rodadas."
      />
    );
  return (
    <Panel navigation={navigation} title="Alimente o macaco" scene="forest" game>
      <Stats values={{ Rodada: round + ' / 10', Pontos: score }} />
      <Image source={getMonkeyImage()} style={{ width: portrait, height: portrait }} resizeMode="contain" />
      <Feedback tone={message ? messageType : undefined}>{message || 'Qual desses itens é uma fruta?'}</Feedback>

      <View style={[styles.row, { maxWidth: wide ? 800 : size * 2 + 12 }]}>
        {objects.map((item) => (
          <Tile
            key={item.id}
            size={size}
            height={compact ? 87 : 118}
            label={item.name}
            onPress={() => handleObjectTap(item)}
            disabled={isWaiting}
          >
            <Text style={{ fontSize: compact ? 30 : 42 }}>{item.emoji}</Text>
            <Text style={[styles.label, { fontSize: 18 }]}>{item.name}</Text>
          </Tile>
        ))}
      </View>
    </Panel>
  );
}

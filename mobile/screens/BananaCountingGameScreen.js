import React, { useState, useEffect, useRef } from 'react';
import { Image, View, Text } from 'react-native';
import { palette, styles, useLayout } from '../theme';
import { Panel } from '../Panel';
import { GameStart, Feedback, Stats, Tile } from '../GameView';
import { GameAlert } from '../GameAlert';

export default function BananaCountingGameScreen({ navigation }) {
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  function later(action, delay) {
    clearTimeout(timer.current);
    timer.current = setTimeout(action, delay);
  }
  const [bananaCount, setBananaCount] = useState(0);
  const [options, setOptions] = useState([]);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [gameActive, setGameActive] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [isWaiting, setIsWaiting] = useState(false);
  const [monkeyMood, setMonkeyMood] = useState('normal');

  const shuffleArray = (array) => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  const generateRound = () => {
    const count = Math.floor(Math.random() * 9) + 1;
    setBananaCount(count);

    let wrongOptions = [];
    while (wrongOptions.length < 3) {
      const wrong = Math.floor(Math.random() * 9) + 1;
      if (wrong !== count && !wrongOptions.includes(wrong)) {
        wrongOptions.push(wrong);
      }
    }

    const allOptions = shuffleArray([count, ...wrongOptions]);
    setOptions(allOptions);
    setMessage('Quantas bananas há?');
    setMonkeyMood('normal');
  };

  const startGame = () => {
    setScore(0);
    setRound(1);
    setGameActive(true);
    setIsWaiting(false);
    setMessageType('');
    generateRound();
  };

  const handleOptionPress = (selectedNumber) => {
    if (!gameActive || isWaiting) return;

    setIsWaiting(true);

    if (selectedNumber === bananaCount) {
      setMonkeyMood('acerto');
      setMessage(`🎉 Isso! Tem ${bananaCount} banana${bananaCount > 1 ? 's' : ''}!`);
      setMessageType('success');
      setScore((prev) => prev + 10);

      later(() => {
        if (round >= 10) {
          endGame(score + 10);
        } else {
          setRound((prev) => prev + 1);
          setMessageType('');
          setIsWaiting(false);
          generateRound();
        }
      }, 1500);
    } else {
      setMonkeyMood('erro');
      setMessage(`❌ Opa! Tem ${bananaCount}, não ${selectedNumber}!`);
      setMessageType('error');

      later(() => {
        setMessageType('');
        setMonkeyMood('normal');
        setMessage('Tente de novo! 🐵');
        setIsWaiting(false);
      }, 1500);
    }
  };

  const endGame = (finalScore) => {
    setGameActive(false);
    setMonkeyMood('normal');

    later(() => {
      let feedback = '';
      if (finalScore >= 80) feedback = '🏆 Perfeito! Você sabe contar muito bem!';
      else if (finalScore >= 50) feedback = '⭐ Muito bem!';
      else feedback = '💪 Continue praticando!';

      GameAlert.alert('🐵 Parabéns!', `Acertos: ${finalScore / 10}/10 🍌\nPontos: ${finalScore}\n\n${feedback}`, [
        { text: 'Jogar de Novo', onPress: startGame },
        { text: 'Voltar', onPress: () => navigation.goBack() },
      ]);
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
        title="Contagem de bananas"
        character="Mobi"
        scene="forest"
        start={startGame}
        instructions="Quantas bananas você vê? Ajude Mobi durante dez rodadas."
      />
    );
  return (
    <Panel navigation={navigation} title="Contagem de bananas" scene="forest" game>
      <Stats values={{ Rodada: round + ' / 10', Pontos: score }} />
      <Image source={getMonkeyImage()} style={{ width: portrait, height: portrait }} resizeMode="contain" />
      <Feedback tone={message ? messageType : undefined}>{message || 'Quantas bananas você vê?'}</Feedback>

      <View
        style={[
          styles.row,
          { backgroundColor: '#fffcdf', borderRadius: 24, padding: 12, maxWidth: wide ? 420 : 308, gap: 8 },
        ]}
      >
        {Array.from({ length: bananaCount }, (_, index) => (
          <Image
            key={index}
            source={require('../assets/games/food/banana.png')}
            accessibilityLabel="Banana"
            resizeMode="contain"
            style={{ width: wide ? 68 : 48, height: wide ? 54 : 38 }}
          />
        ))}
      </View>
      <View style={[styles.row, { gap: 8 }]}>
        {options.map((value) => (
          <Tile
            key={value}
            size={Math.min(90, Math.floor((content - 24) / 4))}
            label={'Responder ' + value}
            onPress={() => handleOptionPress(value)}
            disabled={isWaiting}
            color={palette.gold}
          >
            <Text style={[styles.label, { fontSize: 32 }]}>{value}</Text>
          </Tile>
        ))}
      </View>
    </Panel>
  );
}

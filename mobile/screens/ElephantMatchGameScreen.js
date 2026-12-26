import React, { useState } from 'react';
import { Image, View, Text } from 'react-native';
import { styles, useLayout } from '../theme';
import { Panel, Action } from '../Panel';
import { GameStart, Feedback, Stats, Tile } from '../GameView';
import { GameAlert } from '../GameAlert';

const GAME_CONFIG = {
  totalRounds: 5,

  allImages: [
    require('../assets/characters/luno/luno-star.png'),
    require('../assets/characters/luno/luno-seated.png'),
    require('../assets/characters/luno/luno-wave.png'),
    require('../assets/characters/luno/luno-sad.png'),
    require('../assets/characters/luno/luno-happy.png'),
    require('../assets/characters/luno/luno-arms-open.png'),
    require('../assets/characters/luno/luno-greeting.png'),
    require('../assets/characters/luno/luno-back.png'),
  ],
};

export default function ElephantMatchGameScreen({ navigation }) {
  const [currentRound, setCurrentRound] = useState(0);
  const [score, setScore] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [currentTargetImage, setCurrentTargetImage] = useState(null);
  const [options, setOptions] = useState([]);

  const roundConfig = [
    { optionsCount: 3 },
    { optionsCount: 4 },
    { optionsCount: 5 },
    { optionsCount: 6 },
    { optionsCount: 8 },
  ];

  const shuffleArray = (array) => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  const setupRound = (round) => {
    const config = roundConfig[round];

    const shuffledImages = shuffleArray(GAME_CONFIG.allImages);

    const targetImage = shuffledImages[0];
    setCurrentTargetImage(targetImage);

    const availableOptions = shuffledImages.slice(0, config.optionsCount);

    if (!availableOptions.includes(targetImage)) {
      availableOptions[availableOptions.length - 1] = targetImage;
    }

    const finalOptions = shuffleArray(availableOptions);
    setOptions(finalOptions);
  };

  const startGame = () => {
    setCurrentRound(0);
    setScore(0);
    setGameStarted(true);
    setGameOver(false);
    setupRound(0);
  };

  const checkAnswer = (selectedImage) => {
    if (selectedImage === currentTargetImage) {
      const newScore = score + 1;
      setScore(newScore);

      if (currentRound + 1 >= GAME_CONFIG.totalRounds) {
        setGameOver(true);
      } else {
        const nextRound = currentRound + 1;
        setCurrentRound(nextRound);
        setupRound(nextRound);
      }
    } else {
      GameAlert.alert('❌ Oops!', 'Esta não é a imagem igual! Tente novamente.', [
        {
          text: 'Recomeçar',
          onPress: startGame,
        },
      ]);
    }
  };

  const { content, art } = useLayout();
  const size = Math.floor(Math.min(110, (content - 24) / 4));
  if (!gameStarted)
    return (
      <GameStart
        navigation={navigation}
        title="Lembrança do elefante"
        character="Luno"
        scene="sunset"
        start={startGame}
        label="JOGAR"
        instructions="Encontre a figura igual à de cima. A cada rodada, aparecem mais opções!"
      />
    );
  return (
    <Panel navigation={navigation} title={gameOver ? 'Parabéns!' : 'Lembrança do elefante'} scene="sunset" game>
      <Stats values={{ Rodada: currentRound + 1 + ' / 5', Acertos: score }} />
      <Image
        source={gameOver ? require('../assets/characters/luno/luno-happy.png') : currentTargetImage}
        accessibilityLabel="Modelo"
        style={{ width: art * 0.72, height: art * 0.72 }}
        resizeMode="contain"
      />
      {gameOver ? (
        <>
          <Feedback tone="success">Você completou todas as rodadas!</Feedback>
          <Action label="Jogar novamente" onPress={startGame} />
        </>
      ) : (
        <>
          <Text style={styles.text}>Qual figura é igual à de cima?</Text>
          <View style={[styles.row, { gap: 8, maxWidth: size * 4 + 24 }]}>
            {options.map((image, index) => (
              <Tile
                key={index}
                size={size}
                label={'Escolher figura ' + (index + 1)}
                onPress={() => checkAnswer(image)}
              >
                <Image source={image} style={{ width: size * 0.83, height: size * 0.83 }} resizeMode="contain" />
              </Tile>
            ))}
          </View>
        </>
      )}
    </Panel>
  );
}

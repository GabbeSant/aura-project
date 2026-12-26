import React, { useState, useEffect, useRef } from 'react';
import { Image, TextInput } from 'react-native';
import { styles, useLayout } from '../theme';
import { Panel, Action } from '../Panel';
import { GameStart, Feedback, GameResult, Stats } from '../GameView';

export default function NumberGuessingGameScreen({ navigation }) {
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  function later(action, delay) {
    clearTimeout(timer.current);
    timer.current = setTimeout(action, delay);
  }
  const [targetNumber, setTargetNumber] = useState(0);
  const [guess, setGuess] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [message, setMessage] = useState('');
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [owlMood, setOwlMood] = useState('normal');
  const [showWinModal, setShowWinModal] = useState(false);

  const startNewGame = () => {
    const randomNum = Math.floor(Math.random() * 100) + 1;
    setTargetNumber(randomNum);
    setGuess('');
    setAttempts(0);
    setMessage('Adivinhe o número entre 1 e 100!');
    setGameStarted(true);
    setGameOver(false);
    setOwlMood('normal');
    setShowWinModal(false);
  };

  const getOwlImage = () => {
    if (owlMood === 'acerto') {
      return require('../assets/characters/nocti/nocti-correct.png');
    } else if (owlMood === 'erro') {
      return require('../assets/characters/nocti/nocti-reading.png');
    } else {
      return require('../assets/characters/nocti/nocti-wave.png');
    }
  };

  const handleGuess = () => {
    if (!guess) return;

    clearTimeout(timer.current);
    const guessNum = /^\d{1,3}$/.test(guess) ? Number(guess) : NaN;

    if (isNaN(guessNum) || guessNum < 1 || guessNum > 100) {
      setMessage('Digite um número entre 1 e 100!');
      setOwlMood('erro');
      later(() => setOwlMood('normal'), 1500);
      return;
    }

    const newAttempts = attempts + 1;
    setAttempts(newAttempts);

    if (guessNum === targetNumber) {
      setMessage(`🎉 Acertou em ${newAttempts} tentativas!`);
      setGameOver(true);
      setOwlMood('acerto');
      setShowWinModal(true);
    } else if (guessNum < targetNumber) {
      setMessage('📈 Tente um número MAIOR!');
      setOwlMood('erro');
      later(() => setOwlMood('normal'), 1500);
    } else {
      setMessage('📉 Tente um número MENOR!');
      setOwlMood('erro');
      later(() => setOwlMood('normal'), 1500);
    }

    setGuess('');
  };

  const closeWinModal = () => {
    setShowWinModal(false);
    setGameStarted(false);
  };

  const { art } = useLayout();
  if (!gameStarted)
    return (
      <GameStart
        navigation={navigation}
        title="Adivinhação mágica"
        character="Nocti"
        scene="night"
        start={startNewGame}
        instructions="Nocti pensou em um número de 1 a 100. Use as dicas para descobrir qual é!"
      />
    );
  return (
    <Panel navigation={navigation} title="Adivinhação mágica" scene="night" game>
      <Stats values={{ Tentativas: attempts }} />
      <Image source={getOwlImage()} style={{ width: art * 0.82, height: art * 0.82 }} resizeMode="contain" />
      <Feedback>{message || 'Em que número estou pensando?'}</Feedback>
      <TextInput
        accessibilityLabel="Palpite de 1 a 100"
        keyboardType="number-pad"
        maxLength={3}
        editable={!gameOver}
        placeholder="1 a 100"
        placeholderTextColor="#775894"
        value={guess}
        onChangeText={setGuess}
        onSubmitEditing={handleGuess}
        returnKeyType="done"
        style={[
          styles.label,
          { fontSize: 28, backgroundColor: 'white', borderRadius: 16, padding: 14, width: 200 },
        ]}
      />
      <Action label="TENTAR" disabled={gameOver} onPress={handleGuess} />
      {showWinModal && (
        <GameResult
          title="Parabéns!"
          message={message}
          buttons={[
            { text: 'Jogar novamente', onPress: startNewGame },
            { text: 'Fechar', onPress: closeWinModal },
          ]}
        />
      )}
    </Panel>
  );
}

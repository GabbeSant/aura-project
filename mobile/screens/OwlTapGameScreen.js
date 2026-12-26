import React, { useState, useEffect } from 'react';
import { Image, View, Pressable } from 'react-native';
import { useLayout } from '../theme';
import { Panel } from '../Panel';
import { GameStart, Stats } from '../GameView';

export default function OwlTapGameScreen({ navigation }) {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(10);
  const [gameActive, setGameActive] = useState(false);
  const [owlPosition, setOwlPosition] = useState({ top: 0.5, left: 0.5 });
  const [showOwl, setShowOwl] = useState(false);

  const startGame = () => {
    setScore(0);
    setTimeLeft(10);
    setGameActive(true);
    setShowOwl(true);
    moveOwl();
  };

  const moveOwl = () => {
    const newPosition = {
      top: Math.random(),
      left: Math.random(),
    };
    setOwlPosition(newPosition);
  };

  const touchOwl = () => {
    if (!gameActive || !showOwl) return;

    setScore(score + 1);
    moveOwl();
  };

  useEffect(() => {
    if (!gameActive) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setGameActive(false);
          setShowOwl(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameActive]);

  const { content, height } = useLayout();
  const fieldWidth = Math.min(content, 720);
  const fieldHeight = Math.min(660, Math.max(240, height - 290));
  if (!gameActive)
    return (
      <GameStart
        navigation={navigation}
        title={timeLeft ? 'Toque da coruja' : 'Tempo esgotado!'}
        character="Nocti"
        scene="night"
        start={startGame}
        label={timeLeft ? 'COMEÇAR' : 'Jogar novamente'}
        instructions={
          timeLeft
            ? 'Toque em Nocti o máximo de vezes em dez segundos. Ela muda de lugar a cada toque!'
            : 'Você marcou ' + score + ' pontos em dez segundos.'
        }
      />
    );
  return (
    <Panel navigation={navigation} scene="night" title="Toque da coruja" game>
      <Stats values={{ Tempo: timeLeft + 's', Pontos: score }} />
      <View style={{ width: fieldWidth, height: fieldHeight, borderRadius: 24, backgroundColor: '#cabaff52' }}>
        {showOwl && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Tocar em Nocti"
            onPress={touchOwl}
            style={{
              position: 'absolute',
              top: owlPosition.top * (fieldHeight - 80),
              left: owlPosition.left * (fieldWidth - 80),
            }}
          >
            <Image
              source={require('../assets/characters/nocti/nocti-correct.png')}
              style={{ width: 80, height: 80 }}
              resizeMode="contain"
            />
          </Pressable>
        )}
      </View>
    </Panel>
  );
}

import React, { useState, useEffect, useRef } from 'react';
import { Animated, Easing, Image, View, Pressable } from 'react-native';
import { useLayout } from '../theme';
import { Panel, Action } from '../Panel';
import { Feedback, Stats } from '../GameView';

export default function FeedElephantGameScreen({ navigation }) {
  const happyTimer = useRef();
  useEffect(() => () => clearTimeout(happyTimer.current), []);
  const [fruits, setFruits] = useState([]);
  const [score, setScore] = useState(0);
  const [elephantHappy, setElephantHappy] = useState(false);
  const [gameActive, setGameActive] = useState(true);
  const [gameWon, setGameWon] = useState(false);

  const elephantScale = useRef(new Animated.Value(1)).current;
  const elephantBounce = useRef(new Animated.Value(0)).current;
  const victoryAnimation = useRef(new Animated.Value(0)).current;

  const fruitTypes = [
    { type: 'strawberry', image: require('../assets/games/food/strawberry.png') },
    { type: 'watermelon', image: require('../assets/games/food/watermelon.png') },
    { type: 'apple', image: require('../assets/games/food/apple.png') },
    { type: 'banana', image: require('../assets/games/food/banana.png') },
  ];

  const predefinedPositions = [
    { x: 0.2, y: 0.15 },
    { x: 0.5, y: 0.12 },
    { x: 0.8, y: 0.15 },

    { x: 0.2, y: 0.25 },
    { x: 0.4, y: 0.22 },
    { x: 0.6, y: 0.22 },
    { x: 0.8, y: 0.25 },

    { x: 0.3, y: 0.35 },
    { x: 0.5, y: 0.32 },
    { x: 0.7, y: 0.35 },

    { x: 0.15, y: 0.2 },
    { x: 0.85, y: 0.2 },
    { x: 0.25, y: 0.28 },
    { x: 0.75, y: 0.28 },

    { x: 0.35, y: 0.18 },
    { x: 0.65, y: 0.18 },
    { x: 0.1, y: 0.3 },
    { x: 0.9, y: 0.3 },
  ];

  const createFruit = () => {
    const randomFruit = fruitTypes[Math.floor(Math.random() * fruitTypes.length)];
    const randomPosition = predefinedPositions[Math.floor(Math.random() * predefinedPositions.length)];

    const isWatermelon = randomFruit.type === 'watermelon';
    const fruitSize = isWatermelon ? 120 : 100;

    return {
      id: Math.random().toString(),
      type: randomFruit.type,
      image: randomFruit.image,
      position: randomPosition,
      scale: new Animated.Value(0),
      rotation: new Animated.Value(0),

      visible: true,
      size: fruitSize,
    };
  };

  const animateFruitIn = (fruit) => {
    return Animated.parallel([
      Animated.timing(fruit.scale, {
        toValue: 1,
        duration: 500,
        easing: Easing.elastic(1),
        useNativeDriver: true,
      }),
    ]);
  };

  const animateFruitOut = (fruit) => {
    return Animated.sequence([
      Animated.timing(fruit.scale, {
        toValue: 1.2,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(fruit.scale, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]);
  };

  const animateHappyElephant = () => {
    Animated.parallel([
      Animated.sequence([
        Animated.timing(elephantScale, {
          toValue: 1.2,
          duration: 200,
          easing: Easing.elastic(1.5),
          useNativeDriver: true,
        }),
        Animated.timing(elephantScale, {
          toValue: 1,
          duration: 300,
          easing: Easing.elastic(1),
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.timing(elephantBounce, {
          toValue: -20,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(elephantBounce, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  };

  const animateVictory = () => {
    Animated.sequence([
      Animated.timing(victoryAnimation, {
        toValue: 1,
        duration: 1000,
        easing: Easing.elastic(1),
        useNativeDriver: true,
      }),
    ]).start();
  };

  const initializeGame = () => {
    setFruits([]);
    setScore(0);
    setElephantHappy(false);
    setGameActive(true);
    setGameWon(false);

    elephantScale.setValue(1);
    elephantBounce.setValue(0);
    victoryAnimation.setValue(0);
  };

  useEffect(() => {
    if (!gameActive || gameWon) return;

    let cancelled = false;
    let fruitTimeout = null;
    let disappearTimeout = null;

    const spawnFruit = () => {
      const newFruit = createFruit();

      setFruits([newFruit]);

      animateFruitIn(newFruit).start();

      disappearTimeout = setTimeout(() => {
        if (newFruit.visible) {
          newFruit.visible = false;
          animateFruitOut(newFruit).start(() => {
            if (cancelled) return;
            setFruits([]);
            fruitTimeout = setTimeout(spawnFruit, 500);
          });
        }
      }, 2000);
    };

    spawnFruit();

    return () => {
      cancelled = true;
      if (fruitTimeout) clearTimeout(fruitTimeout);
      if (disappearTimeout) clearTimeout(disappearTimeout);
    };
  }, [gameActive, score, gameWon]);

  const animateFruitEaten = (fruit) => {
    fruit.visible = false;
    return Animated.parallel([
      Animated.sequence([
        Animated.timing(fruit.scale, {
          toValue: 1.4,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(fruit.scale, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(fruit.rotation, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]);
  };

  const feedElephant = (fruitId) => {
    if (!gameActive || gameWon) return;

    const fruitToRemove = fruits.find((fruit) => fruit.id === fruitId);
    if (fruitToRemove && fruitToRemove.visible) {
      animateFruitEaten(fruitToRemove).start(() => {
        const newScore = score + 10;
        setScore(newScore);

        setElephantHappy(true);
        animateHappyElephant();
        clearTimeout(happyTimer.current);
        happyTimer.current = setTimeout(() => setElephantHappy(false), 800);

        setFruits([]);

        if (newScore >= 200) {
          setGameActive(false);
          setGameWon(true);
          animateVictory();
        }
      });
    }
  };

  const { content, height } = useLayout();
  const fieldWidth = Math.min(content, 650);
  const fieldHeight = Math.max(280, Math.min(580, height - 315));
  return (
    <Panel navigation={navigation} title="Elefante comilão" game scene="sunset">
      <Stats values={{ Pontos: score + ' / 200' }} />
      <Feedback tone={elephantHappy ? 'success' : undefined}>
        {gameWon
          ? 'Parabéns! Luno está satisfeito!'
          : elephantHappy
            ? 'Muito bem! +10'
            : 'Pegue as frutas para alimentar Luno.'}
      </Feedback>
      <View style={{ width: fieldWidth, height: fieldHeight, backgroundColor: '#ffde9629', borderRadius: 26 }}>
        <Animated.Image
          pointerEvents="none"
          resizeMode="contain"
          source={
            elephantHappy || gameWon
              ? require('../assets/characters/luno/luno-happy.png')
              : require('../assets/characters/luno/luno-wave.png')
          }
          style={{
            width: fieldWidth,
            height: fieldHeight * 0.43,
            position: 'absolute',
            bottom: 0,
            transform: [{ translateY: elephantBounce }, { scale: elephantScale }],
          }}
        />
        {fruits.map((fruit) => {
          const size = (Math.min(fieldWidth * 0.23, fieldHeight * 0.31, 100) * fruit.size) / 100;
          return (
            <Pressable
              key={fruit.id}
              accessibilityLabel="Pegar fruta"
              accessibilityRole="button"
              onPress={() => feedElephant(fruit.id)}
              style={{
                position: 'absolute',
                width: size,
                height: size,
                left: fruit.position.x * (fieldWidth - size),
                top: ((fruit.position.y - 0.12) / 0.23) * (fieldHeight * 0.6 - size),
              }}
            >
              <Animated.Image
                source={fruit.image}
                resizeMode="contain"
                style={{
                  width: size,
                  height: size,
                  transform: [
                    { scale: fruit.scale },
                    {
                      rotate: fruit.rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }),
                    },
                  ],
                }}
              />
            </Pressable>
          );
        })}
        {gameWon && (
          <Animated.View style={{ alignSelf: 'center', marginTop: 40, opacity: victoryAnimation }}>
            <Action label="Jogar novamente" onPress={initializeGame} />
          </Animated.View>
        )}
      </View>
    </Panel>
  );
}

import React, { useState, useEffect, useRef } from 'react';
import { Animated, Image, View, Text, Pressable } from 'react-native';
import { palette, styles, useLayout } from '../theme';
import { Panel } from '../Panel';
import { GameStart, Stats } from '../GameView';
import { GameAlert } from '../GameAlert';

// Espaço lógico da partida. A escala visual acompanha a janela sem reiniciar as quedas.
const FIELD_WIDTH = 354;
const GAME_AREA_HEIGHT = 400;
const PLAYER_SIZE = 90;
const ITEM_SIZE = 50;
const PLAYER_SPEED = 10;

export default function BananaCatchGameScreen({ navigation }) {
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameActive, setGameActive] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [level, setLevel] = useState(1);
  const [items, setItems] = useState([]);
  const [timeLeft, setTimeLeft] = useState(40);
  const [bananas, setBananas] = useState(0);
  const collisions = useRef(new Set());
  const resultTimer = useRef();
  const [facingDirection, setFacingDirection] = useState('right');

  const playerX = useRef(new Animated.Value(FIELD_WIDTH / 2 - PLAYER_SIZE / 2)).current;

  const spawnTimer = useRef(null);
  const gameTimer = useRef(null);
  const playerXRef = useRef(FIELD_WIDTH / 2 - PLAYER_SIZE / 2);

  const [isMovingLeft, setIsMovingLeft] = useState(false);
  const [isMovingRight, setIsMovingRight] = useState(false);
  const lastUpdateTime = useRef(Date.now());

  const ARROW_IMAGES = {
    left: require('../assets/icons/arrow-left.png'),
    right: require('../assets/icons/arrow-right.png'),
  };

  const GAME_IMAGES = {
    player: require('../assets/characters/mobi/mobi-illustration.png'),
    banana: require('../assets/games/food/banana.png'),
    obstacle1: require('../assets/games/food/spoiled-banana.png'),
    obstacle2: require('../assets/games/obstacles/spider.png'),
    obstacle3: require('../assets/games/obstacles/scorpion.png'),
  };

  useEffect(() => {
    const id = playerX.addListener(({ value }) => {
      playerXRef.current = value;
    });
    return () => playerX.removeListener(id);
  }, [playerX]);

  useEffect(() => {
    if (gameActive && lives === 0) endGame('lives');
  }, [lives, gameActive]);

  useEffect(() => {
    if (!gameActive || gameOver) return;

    let animationFrameId;
    const gameLoop = () => {
      const now = Date.now();
      const deltaTime = now - lastUpdateTime.current;
      lastUpdateTime.current = now;

      if (isMovingLeft || isMovingRight) {
        const currentX = playerXRef.current;
        let newX = currentX;

        const movement = (PLAYER_SPEED * deltaTime) / 16;

        if (isMovingLeft) {
          newX = Math.max(10, currentX - movement);
        } else if (isMovingRight) {
          newX = Math.min(FIELD_WIDTH - PLAYER_SIZE - 10, currentX + movement);
        }

        if (newX !== currentX) {
          playerX.setValue(newX);
        }
      }

      animationFrameId = requestAnimationFrame(gameLoop);
    };

    animationFrameId = requestAnimationFrame(gameLoop);
    lastUpdateTime.current = Date.now();

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [isMovingLeft, isMovingRight, gameActive, gameOver]);

  useEffect(() => {
    if (gameActive && timeLeft > 0 && !gameOver) {
      gameTimer.current = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
    } else if (timeLeft === 0 && gameActive) {
      endGame('time');
    }

    return () => {
      if (gameTimer.current) clearTimeout(gameTimer.current);
    };
  }, [gameActive, timeLeft, gameOver]);

  const startGame = () => {
    setScore(0);
    setLives(3);
    setLevel(1);
    setTimeLeft(40);
    setGameActive(true);
    setGameOver(false);
    setItems([]);
    setBananas(0);
    setFacingDirection('right');

    const startX = FIELD_WIDTH / 2 - PLAYER_SIZE / 2;
    Animated.spring(playerX, {
      toValue: startX,
      tension: 50,
      friction: 7,
      useNativeDriver: false,
    }).start();

    playerXRef.current = startX;
    setIsMovingLeft(false);
    setIsMovingRight(false);
  };

  useEffect(() => {
    if (gameActive && !gameOver) {
      const spawnInterval = Math.max(900 - level * 50, 600);

      spawnTimer.current = setInterval(() => {
        spawnItem();
      }, spawnInterval);
    }

    return () => {
      if (spawnTimer.current) clearInterval(spawnTimer.current);
    };
  }, [gameActive, gameOver, level]);

  const spawnItem = () => {
    const isGood = Math.random() > 0.3;
    const itemTypes = isGood ? ['banana'] : ['obstacle1', 'obstacle2', 'obstacle3'];

    const itemId = Date.now() + Math.random();
    const itemType = itemTypes[Math.floor(Math.random() * itemTypes.length)];

    const newItem = {
      id: itemId,
      x: Math.random() * (FIELD_WIDTH - ITEM_SIZE - 40) + 20,
      y: new Animated.Value(-ITEM_SIZE),
      type: itemType,
      image: GAME_IMAGES[itemType],
      isGood: isGood,
      points: isGood ? (Math.floor(Math.random() * 3) + 1) * 10 : 0,
      collected: false,
    };

    setItems((prev) => [...prev, newItem]);

    const listener = newItem.y.addListener(({ value: currentY }) => {
      const playerTop = GAME_AREA_HEIGHT - 15 - PLAYER_SIZE;
      const playerBottom = GAME_AREA_HEIGHT - 15;
      const itemBottom = currentY + ITEM_SIZE;

      if (itemBottom >= playerTop && currentY <= playerBottom && !newItem.collected) {
        const distance = Math.abs(newItem.x + ITEM_SIZE / 2 - playerXRef.current - PLAYER_SIZE / 2);
        if (distance < 50) {
          newItem.collected = true;
          removeItem(itemId);
          if (isGood) {
            setBananas((n) => n + 1);
            setScore((points) => points + newItem.points);
          } else setLives((n) => Math.max(0, n - 1));
        }
      }
    });
    const fall = Animated.timing(newItem.y, {
      toValue: GAME_AREA_HEIGHT + ITEM_SIZE,
      duration: 3800 - level * 150,
      useNativeDriver: false,
    });
    const stop = () => {
      newItem.y.removeListener(listener);
      fall.stop();
    };
    collisions.current.add(stop);
    fall.start(({ finished }) => {
      collisions.current.delete(stop);
      if (finished) {
        newItem.y.removeListener(listener);
        removeItem(itemId);
      }
    });
  };

  useEffect(() => {
    setLevel(Math.min(10, 1 + Math.floor(score / 100)));
  }, [score]);

  useEffect(
    () => () => {
      for (const stop of collisions.current) stop();
      collisions.current.clear();
    },
    [gameActive],
  );

  const removeItem = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const startMoveLeft = () => {
    if (!gameActive || gameOver) return;
    setIsMovingRight(false);
    setIsMovingLeft(true);
    setFacingDirection('left');
  };

  const startMoveRight = () => {
    if (!gameActive || gameOver) return;
    setIsMovingLeft(false);
    setIsMovingRight(true);
    setFacingDirection('right');
  };

  const stopMove = () => {
    setIsMovingLeft(false);
    setIsMovingRight(false);
  };

  const quickMoveLeft = () => {
    if (!gameActive || gameOver) return;
    setFacingDirection('left');
    const currentX = playerXRef.current;
    const newX = Math.max(10, currentX - 40);

    Animated.spring(playerX, {
      toValue: newX,
      tension: 100,
      friction: 5,
      useNativeDriver: false,
    }).start();
  };

  const quickMoveRight = () => {
    if (!gameActive || gameOver) return;
    setFacingDirection('right');
    const currentX = playerXRef.current;
    const newX = Math.min(FIELD_WIDTH - PLAYER_SIZE - 10, currentX + 40);

    Animated.spring(playerX, {
      toValue: newX,
      tension: 100,
      friction: 5,
      useNativeDriver: false,
    }).start();
  };

  const endGame = (reason) => {
    setGameActive(false);
    setGameOver(true);
    if (spawnTimer.current) clearInterval(spawnTimer.current);
    if (gameTimer.current) clearTimeout(gameTimer.current);
    setItems([]);
    setIsMovingLeft(false);
    setIsMovingRight(false);

    const message = reason === 'time' ? '⏰ Tempo Esgotado!' : '💔 Você perdeu todas as vidas!';

    resultTimer.current = setTimeout(() => {
      GameAlert.alert(
        message,
        `🍌 Bananas coletadas: ${bananas}\nPontuação: ${score}\nNível: ${level}\n\n${score >= 300 ? '🏆 Macaco Campeão!' : score >= 150 ? '⭐ Muito bem!' : '💪 Tente novamente!'}`,
        [
          { text: 'Jogar Novamente', onPress: startGame },
          { text: 'Voltar', onPress: () => navigation.goBack() },
        ],
      );
    }, 300);
  };

  useEffect(() => {
    return () => {
      clearTimeout(resultTimer.current);
      if (spawnTimer.current) clearInterval(spawnTimer.current);
      if (gameTimer.current) clearTimeout(gameTimer.current);
    };
  }, []);

  const { height, content } = useLayout();
  const scale = Math.min(content / FIELD_WIDTH, Math.max(0.71, (height - 332) / GAME_AREA_HEIGHT), 1.8);
  const itemSize = scale * ITEM_SIZE;
  const playerSize = scale * PLAYER_SIZE;
  if (!gameActive && !gameOver)
    return (
      <GameStart
        navigation={navigation}
        title="Pega banana"
        character="Mobi"
        scene="forest"
        start={startGame}
        instructions="Mova Mobi com as setas. Pegue as bananas amarelas e desvie das estragadas, aranhas e escorpiões. Você tem 40 segundos e três vidas."
      />
    );
  return (
    <Panel navigation={navigation} scene="forest" title="Pega banana" game>
      <Stats values={{ Tempo: timeLeft + 's', Vidas: lives, Pontos: score, Nível: level }} />
      <View
        style={{
          width: FIELD_WIDTH * scale,
          height: GAME_AREA_HEIGHT * scale,
          overflow: 'hidden',
          borderRadius: 22,
          backgroundColor: '#fff5bdde',
        }}
      >
        {items.map((item) => (
          <Animated.Image
            key={item.id}
            source={item.image}
            resizeMode="contain"
            style={{
              position: 'absolute',
              width: itemSize,
              height: itemSize,
              left: item.x * scale,
              top: Animated.multiply(item.y, scale),
            }}
          />
        ))}
        <Animated.Image
          source={GAME_IMAGES.player}
          resizeMode="contain"
          style={{
            position: 'absolute',
            width: playerSize,
            height: playerSize,
            bottom: 15 * scale,
            left: Animated.multiply(playerX, scale),
            transform: [{ scaleX: facingDirection === 'right' ? -1 : 1 }],
          }}
        />
      </View>
      <View style={styles.row}>
        {['left', 'right'].map((direction) => {
          const left = direction === 'left';
          const label = left ? 'ESQUERDA' : 'DIREITA';
          return (
            <Pressable
              key={direction}
              accessibilityRole="button"
              accessibilityLabel={label}
              onPressIn={left ? startMoveLeft : startMoveRight}
              onPressOut={stopMove}
              onPress={left ? quickMoveLeft : quickMoveRight}
              style={({ pressed }) => [
                styles.row,
                {
                  width: Math.min(175, (content - 12) / 2),
                  height: 58,
                  borderRadius: 24,
                  flexWrap: 'nowrap',
                  gap: 5,
                  backgroundColor: pressed ? '#fff' : palette.gold,
                },
              ]}
            >
              <Image source={ARROW_IMAGES[direction]} style={{ width: 26, height: 24 }} resizeMode="contain" />
              <Text style={[styles.label, { fontSize: 18 }]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </Panel>
  );
}

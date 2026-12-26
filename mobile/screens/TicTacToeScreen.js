import React, { useState, useEffect } from 'react';
import { View, Text } from 'react-native';
import { styles, useLayout } from '../theme';
import { Panel, Action } from '../Panel';
import { GameStart, Feedback, GameResult, Stats, Tile } from '../GameView';

export default function TicTacToeScreen({ navigation }) {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const playerSymbol = '🦉';
  const botSymbol = '🌙';
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState(null);
  const [score, setScore] = useState({ player: 0, bot: 0, draws: 0 });
  const [showGameOverModal, setShowGameOverModal] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);

  useEffect(() => {
    if (gameStarted) {
      resetGame();
    }
  }, [gameStarted]);

  useEffect(() => {
    if (gameStarted) {
      checkWinner();
    }
  }, [board]);

  const checkWinner = () => {
    const winPatterns = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ];

    for (let pattern of winPatterns) {
      const [a, b, c] = pattern;
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        setWinner(board[a]);
        setGameOver(true);

        if (board[a] === playerSymbol) {
          setScore((prev) => ({ ...prev, player: prev.player + 1 }));
        } else {
          setScore((prev) => ({ ...prev, bot: prev.bot + 1 }));
        }

        setShowGameOverModal(true);
        return;
      }
    }

    if (!board.includes(null) && !winner && gameStarted) {
      setWinner('Empate');
      setGameOver(true);
      setScore((prev) => ({ ...prev, draws: prev.draws + 1 }));
      setShowGameOverModal(true);
    }
  };

  const handlePlayerMove = (index) => {
    if (!gameStarted || board[index] || !isPlayerTurn || gameOver) return;

    const newBoard = [...board];
    newBoard[index] = playerSymbol;
    setBoard(newBoard);
    setIsPlayerTurn(false);
  };

  useEffect(() => {
    if (isPlayerTurn || gameOver || !gameStarted) return;
    const timer = setTimeout(() => botMove(board), 500);
    return () => clearTimeout(timer);
  }, [board, isPlayerTurn, gameOver, gameStarted]);

  const botMove = (currentBoard) => {
    if (gameOver) return;

    const emptyCells = currentBoard
      .map((cell, index) => (cell === null ? index : null))
      .filter((cell) => cell !== null);

    if (emptyCells.length > 0) {
      const randomIndex = Math.floor(Math.random() * emptyCells.length);
      const botIndex = emptyCells[randomIndex];

      const newBoard = [...currentBoard];
      newBoard[botIndex] = botSymbol;
      setBoard(newBoard);
      setIsPlayerTurn(true);
    }
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsPlayerTurn(true);
    setGameOver(false);
    setWinner(null);
    setShowGameOverModal(false);
  };

  const newGame = () => {
    resetGame();
  };

  const startGame = () => {
    setGameStarted(true);
    resetGame();
  };

  const getStatusMessage = () => {
    if (!gameStarted) return 'Toque em Iniciar Jogo!';
    if (gameOver) {
      if (winner === playerSymbol) return 'Você Venceu! 🎉';
      if (winner === botSymbol) return 'A Lua Venceu!';
      return 'Empate! 🤝';
    }
    return isPlayerTurn ? 'Sua vez 🦉' : 'Vez da Lua 🌙';
  };

  const { content, height } = useLayout();
  const size = Math.floor(Math.min(158, (content - 16) / 3, Math.max(78, (height - 370) / 3)));
  if (!gameStarted)
    return (
      <GameStart
        navigation={navigation}
        title="Jogo da velha"
        character="Nocti"
        scene="night"
        start={startGame}
        instructions="Você joga com a coruja. Faça uma linha de três antes da Lua, na horizontal, vertical ou diagonal."
      />
    );
  return (
    <Panel navigation={navigation} title="Jogo da velha" scene="night" game>
      <Stats values={{ Você: score.player, Empates: score.draws, Lua: score.bot }} />
      <Feedback>{getStatusMessage()}</Feedback>
      <View style={[styles.row, { gap: 8, width: size * 3 + 16 }]}>
        {board.map((value, index) => (
          <Tile
            key={index}
            label={'Casa ' + (index + 1)}
            size={size}
            color={value === playerSymbol ? '#dcd0ff' : value ? '#ffe9a6' : '#faf5ff'}
            disabled={!!value || !isPlayerTurn || gameOver}
            onPress={() => handlePlayerMove(index)}
          >
            <Text style={{ fontSize: size * 0.52 }}>{value}</Text>
          </Tile>
        ))}
      </View>
      <Action label="NOVO JOGO" onPress={newGame} />
      {showGameOverModal && (
        <GameResult
          title={getStatusMessage()}
          message={'Você ' + score.player + ' • Lua ' + score.bot + ' • Empates ' + score.draws}
          buttons={[
            { text: 'Jogar novamente', onPress: newGame },
            { text: 'Sair', onPress: () => navigation.goBack() },
          ]}
        />
      )}
    </Panel>
  );
}

import React, { useEffect, useState } from 'react';
import { GameResult } from './GameView';

// Substitui alert/confirm do navegador sem mudar as ações de cada jogo.
let showResult;
export const GameAlert = {
  alert(title, message, buttons) {
    showResult?.({ title, message, buttons });
  },
};

export function GameDialogs() {
  const [result, setResult] = useState(null);
  useEffect(() => {
    showResult = setResult;
    return () => {
      showResult = null;
    };
  }, []);
  if (!result) return null;
  const buttons = result.buttons.map(({ text, onPress }) => ({
    text,
    onPress: () => {
      setResult(null);
      onPress();
    },
  }));
  return <GameResult {...result} buttons={buttons} />;
}

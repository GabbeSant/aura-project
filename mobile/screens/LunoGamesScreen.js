import React from 'react';
import { character } from '../cards';
import { GamesMenu } from '../CharacterProfile';

const choices = [
  ['JOGO DA MEMÓRIA', require('../assets/characters/luno/luno-wave.png')],
  ['LEMBRANÇA DO ELEFANTE', require('../assets/characters/luno/luno-seated.png')],
  ['ELEFANTE COMILÃO', require('../assets/characters/luno/luno-star.png')],
];

export default function LunoGamesScreen(props) {
  return <GamesMenu {...props} card={character('Luno')} choices={choices} />;
}

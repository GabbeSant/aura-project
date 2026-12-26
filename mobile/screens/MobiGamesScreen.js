import React from 'react';
import { character } from '../cards';
import { GamesMenu } from '../CharacterProfile';

const choices = [
  ['PEGA BANANA', require('../assets/characters/mobi/mobi-tablet.png')],
  ['ALIMENTE O MACACO', require('../assets/characters/mobi/mobi-game-card.png')],
  ['CONTAGEM DE BANANAS', require('../assets/characters/mobi/mobi-wave.png')],
];

export default function MobiGamesScreen(props) {
  return <GamesMenu {...props} card={character('Mobi')} choices={choices} />;
}

import React from 'react';
import { character } from '../cards';
import { GamesMenu } from '../CharacterProfile';

const choices = [
  ['ADIVINHAÇÃO MÁGICA', require('../assets/characters/nocti/nocti-cheering.png')],
  ['TOQUE DA CORUJA', require('../assets/characters/nocti/nocti-illustration.png')],
  ['JOGO DA VELHA', require('../assets/characters/nocti/nocti-thinking.png')],
];

export default function NoctiGamesScreen(props) {
  return <GamesMenu {...props} card={character('Nocti')} choices={choices} />;
}

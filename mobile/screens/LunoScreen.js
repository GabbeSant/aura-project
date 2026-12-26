import React from 'react';
import { character } from '../cards';
import { CharacterProfile } from '../CharacterProfile';

const facts = [
  [
    'Características',
    '• Animal terrestre mais pesado\n• Excelente memória\n• Vivem em grupos familiares\n• Muito inteligentes',
  ],
  ['Onde Vivem', '• Florestas tropicais\n• Savanas africanas\n• Precisam de muita água\n• Áreas com vegetação'],
  [
    'Alimentação',
    '• Herbívoros (comem plantas)\n• Comem até 150kg por dia\n• Frutas, folhas e cascas\n• Bebem muita água',
  ],
  [
    'Curiosidade!',
    'Os elefantes usam suas trombas para respirar, cheirar, beber água e pegar comida! É como ter um braço super especial!',
  ],
];

export default function LunoScreen(props) {
  return (
    <CharacterProfile
      {...props}
      card={character('Luno')}
      facts={facts}
      image={require('../assets/characters/luno/luno-portrait.png')}
    />
  );
}

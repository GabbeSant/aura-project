import React from 'react';
import { character } from '../cards';
import { CharacterProfile } from '../CharacterProfile';

const facts = [
  [
    'Características',
    '• Aves noturnas e silenciosas\n• Excelente visão na escuridão\n• Podem girar a cabeça 270°\n• Voo completamente silencioso',
  ],
  ['Onde Vivem', '• Florestas e bosques\n• Áreas com muitas árvores\n• Montanhas e vales\n• Até em cidades!'],
  [
    'Alimentação',
    '• Caçam à noite\n• Comem ratos e pequenos animais\n• Insetos e pássaros pequenos\n• Engolem a presa inteira',
  ],
  [
    'Curiosidade!',
    'As corujas têm penas especiais que tornam seu voo totalmente silencioso! Assim elas conseguem caçar sem fazer barulho!',
  ],
];

export default function NoctiScreen(props) {
  return (
    <CharacterProfile
      {...props}
      card={character('Nocti')}
      facts={facts}
      image={require('../assets/characters/nocti/nocti-portrait.png')}
    />
  );
}

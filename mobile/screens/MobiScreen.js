import React from 'react';
import { character } from '../cards';
import { CharacterProfile } from '../CharacterProfile';

const facts = [
  [
    'Características',
    '• Muito ágeis e inteligentes\n• Vivem em grupos sociais\n• Excelentes escaladores\n• Comunicativos e expressivos',
  ],
  ['Onde Vivem', '• Florestas tropicais\n• Savanas e matas\n• Árvores altas\n• Climas quentes'],
  ['Alimentação', '• Frutas (bananas, mangas)\n• Folhas e sementes\n• Insetos pequenos\n• Nozes e brotos'],
  [
    'Curiosidade!',
    'Os macacos usam ferramentas como pedras para quebrar nozes! Eles também são muito inteligentes e podem aprender truques!',
  ],
];

export default function MobiScreen(props) {
  return (
    <CharacterProfile
      {...props}
      card={character('Mobi')}
      facts={facts}
      image={require('../assets/characters/mobi/mobi-portrait.png')}
    />
  );
}

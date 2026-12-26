import React from 'react';
import { character } from '../cards';
import RFIDValidationScreen from './RFIDValidationScreen';

export default function LunoUnlockScreen(props) {
  return <RFIDValidationScreen {...props} card={character('Luno')} />;
}

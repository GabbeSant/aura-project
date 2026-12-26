import React from 'react';
import { character } from '../cards';
import RFIDValidationScreen from './RFIDValidationScreen';

export default function NoctiUnlockScreen(props) {
  return <RFIDValidationScreen {...props} card={character('Nocti')} />;
}

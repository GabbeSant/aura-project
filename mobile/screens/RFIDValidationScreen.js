import { useLayout } from '../theme';
import React, { useState } from 'react';
import { Text, Image } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Panel, Action, styles, portraits } from '../Panel';
import { api } from '../api';
import { identify } from '../cards';

// As três rotas acadêmicas compartilham a mesma validação, inclusive na demonstração.
export default function RFIDValidationScreen({ navigation, route, card = identify(route.params?.id) }) {
  const { mode, scannedFromQR } = route.params || {};
  const [status, setStatus] = useState('');
  const [ready, setReady] = useState(false);
  const [retry, setRetry] = useState(0);
  const [pending, setPending] = useState(false);
  const { art } = useLayout();
  const demo = mode === 'demo';

  useFocusEffect(
    React.useCallback(() => {
      let active = true;
      let timer;
      setReady(false);
      setPending(false);
      setStatus('Preparando o leitor…');
      async function check(first) {
        try {
          if (!card || (!demo && !scannedFromQR)) throw Error();
          const event = first ? await api.reset(mode) : await api.check(card.id);
          if (!active) return;
          if (event.mode !== mode) throw Error();
          if (!demo && !event.connected) {
            setStatus('Porta serial desconectada. Verifique o dispositivo.');
          } else if (event.unlocked && event.cardId === card.id) {
            setReady(false);
            setStatus(demo ? 'Leitura simulada confirmada!' : 'Carta reconhecida!');
            await api.reset(mode);
            if (active) {
              timer = setTimeout(
                () => navigation.replace(card.profile, { mode, scannedFromQR, rfidVerified: !demo }),
                600,
              );
            }
            return;
          } else {
            setReady(true);
            setStatus(
              demo
                ? 'Simule a aproximação da carta ao leitor.'
                : 'Aproxime a carta de ' + card.name + ' do leitor RFID.',
            );
          }
          timer = setTimeout(() => check(false), 900);
        } catch {
          if (active) {
            setReady(false);
            setStatus('Não foi possível validar. Confira o servidor e volte à seleção se o modo mudou.');
          }
        }
      }
      check(true);
      return () => {
        active = false;
        clearTimeout(timer);
      };
    }, [card, mode, scannedFromQR, navigation, retry]),
  );

  async function simulate() {
    if (!demo || !ready || pending) return;
    setPending(true);
    try {
      await api.simulate(card.id);
    } catch {
      setPending(false);
      setStatus('Simulação indisponível. Tente novamente.');
    }
  }
  return (
    <Panel navigation={navigation} title={card?.name || 'Carta inválida'}>
      <Text style={styles.mode}>
        {demo
          ? 'Demonstração • sem leitor físico'
          : mode === 'real'
            ? 'Modo real • RFID físico'
            : 'Modo indisponível'}
      </Text>
      {card && <Image source={portraits[card.name]} resizeMode="contain" style={{ width: art, height: art }} />}
      <Text style={styles.text} accessibilityLiveRegion="polite">
        {status}
      </Text>
      {demo && <Action label="Simular leitura RFID" onPress={simulate} disabled={!ready || pending} />}
      <Action secondary label="Reiniciar leitura" onPress={() => setRetry((n) => n + 1)} />
    </Panel>
  );
}

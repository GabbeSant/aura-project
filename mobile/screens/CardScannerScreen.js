import React, { useCallback, useRef, useState } from 'react';
import { Text, View, Linking } from 'react-native';
import { useIsFocused, useFocusEffect } from '@react-navigation/native';
import { CameraView, useScannerPermission } from '../Camera';
import { api } from '../api';
import { cards, identify } from '../cards';
import { useLayout } from '../theme';
import { Choice, Action, Panel, portraits, styles } from '../Panel';

export default function CardScannerScreen({ navigation }) {
  const { wide, gap, art } = useLayout();
  const { blocked, canStart } = useScannerPermission();
  const [camera, setCamera] = useState(false);
  const [facing, setFacing] = useState('back');
  const [mode, setMode] = useState('');
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const busy = useRef(false);
  const focused = useIsFocused();

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setMode('');
      setCamera(false);
      setError('');
      busy.current = false;
      api
        .health()
        .then((data) => {
          if (active) setMode(data.mode);
        })
        .catch(() => {
          if (active) setMode('offline');
        });
      return () => {
        active = false;
      };
    }, [retry]),
  );

  function select(card) {
    if (busy.current || !focused) return;
    if (!card) return setError('QR não reconhecido. Use uma carta AURA.');
    busy.current = true;
    setCamera(false);
    navigation.navigate(camera ? card.gate : 'RFIDValidation', { id: card.id, mode, scannedFromQR: camera });
  }

  async function openCamera() {
    setError('');
    try {
      if (await canStart()) setCamera(true);
      else setError('Autorize a câmera para ler uma carta.');
    } catch {
      setError('Não foi possível iniciar a câmera.');
    }
  }

  const status = {
    demo: 'Demonstração • RFID simulado',
    real: 'Modo real • RFID físico',
    offline: 'Servidor indisponível',
    '': 'Conectando…',
  }[mode];
  return (
    <Panel title={camera ? 'Ler QR Code' : 'Escolha sua carta'} navigation={navigation} mode={status}>
      {mode === 'offline' && (
        <>
          <Text style={styles.text}>Confira a conexão, o endereço e a credencial do servidor de integração.</Text>
          <Action label="Tentar novamente" onPress={() => setRetry((n) => n + 1)} />
        </>
      )}
      {mode === 'demo' && !camera && (
        <>
          <Text style={styles.text}>Toque em um personagem ou leia o QR Code da carta.</Text>
          <View style={[styles.row, { gap: wide ? gap : 8 }]}>
            {cards.map((card) => (
              <Choice
                key={card.id}
                name={card.name}
                label={card.name}
                source={portraits[card.name]}
                onPress={() => select(card)}
              />
            ))}
          </View>
        </>
      )}
      {mode === 'real' && !camera && (
        <Text style={styles.text}>Leia o QR Code da carta e aproxime-a do leitor RFID.</Text>
      )}
      {camera && focused && (
        <>
          <Text style={styles.text}>Centralize o QR Code da carta no quadro.</Text>
          <View
            style={{
              width: '100%',
              maxWidth: 520,
              height: art * 1.15,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 22,
              overflow: 'hidden',
              backgroundColor: '#11072b',
            }}
          >
            <CameraView
              style={{ width: '100%', height: art * 1.15 }}
              facing={facing}
              barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
              onMountError={() => {
                setError('Câmera indisponível.');
                setCamera(false);
              }}
              onBarcodeScanned={({ data }) => select(identify(data))}
            />
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                width: art * 0.86,
                height: art * 0.86,
                borderWidth: 2,
                borderRadius: 20,
                borderColor: '#ffdf86',
              }}
            />
          </View>
          <Action secondary label="Virar câmera" onPress={() => setFacing(facing === 'back' ? 'front' : 'back')} />
        </>
      )}
      {error && (
        <Text style={styles.text} accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}
      <View style={wide ? styles.row : styles.stack}>
        {['demo', 'real'].includes(mode) && (
          <Action
            icon="camera"
            label={camera ? 'Fechar câmera' : 'Ler QR Code'}
            onPress={camera ? () => setCamera(false) : openCamera}
          />
        )}
        {blocked && Linking.openSettings && (
          <Action
            secondary
            label="Abrir configurações"
            onPress={() => Linking.openSettings().catch(() => setError('Ajuste a câmera nas configurações.'))}
          />
        )}
        {!camera && (
          <Action
            secondary
            icon="qr"
            label="Gerar QR das cartas"
            onPress={() => navigation.navigate('QRCodeGenerator')}
          />
        )}
      </View>
    </Panel>
  );
}

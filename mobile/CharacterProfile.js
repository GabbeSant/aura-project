import React, { useState } from 'react';
import { View, Text, Image, Modal, ScrollView, Pressable } from 'react-native';
import { Panel, Action, Choice } from './Panel';
import { palette, styles, useLayout } from './theme';

export function CharacterProfile({ navigation, route, card, image, facts }) {
  const [open, setOpen] = useState(false);
  const { height, wide, content } = useLayout();
  const size = Math.min(content * (wide ? 0.44 : 0.65), height * (wide ? 0.55 : 0.36));
  const close = () => setOpen(false);
  return (
    <Panel
      navigation={navigation}
      mode={route.params?.mode === 'demo' ? 'Demonstração • carta simulada' : 'Leitura RFID'}
    >
      <View style={[styles.stack, { flexDirection: wide ? 'row' : 'column', gap: wide ? 34 : 14 }]}>
        <Image source={image} resizeMode="contain" style={{ width: size, height: size * 1.2 }} />
        <View style={[styles.stack, { width: wide ? '46%' : '100%' }]}>
          <Text accessibilityRole="header" style={[styles.title, { fontSize: wide ? 76 : 44 }]}>
            {card.name}
          </Text>
          <Action
            label="APRENDER"
            icon="play"
            onPress={() => navigation.navigate(card.menu, { mode: route.params?.mode })}
          />
          <Action label="INFORMAÇÕES" secondary icon="book" onPress={() => setOpen(true)} />
        </View>
      </View>
      <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
        <View
          style={{
            flex: 1,
            backgroundColor: '#08052bde',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 18,
          }}
        >
          <View style={[styles.sheet, { maxHeight: '90%' }]}>
            <View style={[styles.row, { width: '100%', justifyContent: 'space-between' }]}>
              <Text accessibilityRole="header" style={[styles.label, { fontSize: 30 }]}>
                {card.animal}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Fechar informações"
                onPress={close}
                style={{
                  width: 46,
                  height: 46,
                  backgroundColor: '#e8dfff',
                  borderRadius: 24,
                  justifyContent: 'center',
                }}
              >
                <Text style={styles.label}>✕</Text>
              </Pressable>
            </View>
            <ScrollView style={{ width: '100%' }} contentContainerStyle={{ gap: 15, paddingBottom: 12 }}>
              {facts.map(([title, body]) => (
                <View key={title} style={{ gap: 6 }}>
                  <Text style={[styles.label, { color: palette.accent, textAlign: 'left' }]}>{title}</Text>
                  <Text style={styles.copy}>{body}</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </Panel>
  );
}

export function GamesMenu({ navigation, route, card, choices }) {
  const { wide, gap } = useLayout();
  return (
    <Panel
      navigation={navigation}
      title="Escolher jogo"
      mode={route.params?.mode === 'demo' ? 'Demonstração • ' + card.name : card.name}
    >
      <View style={[styles.stack, { flexDirection: wide ? 'row' : 'column', gap }]}>
        {choices.map(([label, source], index) => (
          <Choice
            key={label}
            menu
            label={label}
            source={source}
            name={card.name}
            onPress={() => navigation.navigate(card.games[index], { mode: route.params?.mode })}
          />
        ))}
      </View>
    </Panel>
  );
}

import React from 'react';
import { View, Text, Pressable, Image, Modal, ScrollView } from 'react-native';
import { Action, Panel, portraits } from './Panel';
import { styles, palette, useLayout } from './theme';

export function GameStart({ navigation, scene, title, instructions, character, start, label = 'COMEÇAR' }) {
  const { art } = useLayout();
  return (
    <Panel navigation={navigation} game scene={scene} title={title}>
      <Image source={portraits[character]} resizeMode="contain" style={{ width: art, height: art }} />
      <Text style={[styles.text, { backgroundColor: '#100d32be', borderRadius: 18, padding: 13 }]}>
        {instructions}
      </Text>
      <Action icon="play" label={label} onPress={start} />
    </Panel>
  );
}

export function Stats({ values }) {
  return (
    <View style={[styles.row, { gap: 6 }]}>
      {Object.entries(values).map(([key, value]) => (
        <View
          key={key}
          style={[
            styles.row,
            { gap: 6, backgroundColor: '#120e30df', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 18 },
          ]}
        >
          <Text style={{ color: 'white', fontSize: 15, fontWeight: '600' }}>{key}</Text>
          <Text style={[styles.label, { color: palette.gold }]}>{value}</Text>
        </View>
      ))}
    </View>
  );
}

export function Feedback({ children, tone }) {
  const color = tone === 'success' ? '#bffaea' : tone === 'error' ? '#ffdec7' : '#ede6ff';
  return (
    <Text
      accessibilityLiveRegion="polite"
      style={[
        styles.label,
        {
          fontSize: 18,
          backgroundColor: color,
          paddingHorizontal: 16,
          paddingVertical: 10,
          borderRadius: 18,
          maxWidth: 540,
        },
      ]}
    >
      {children}
    </Text>
  );
}

export function Tile({ label, onPress, disabled, size, color = palette.paper, children, height = size }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed, hovered, focused }) => ({
        width: size,
        height,
        backgroundColor: color,
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{ scale: pressed ? 0.94 : 1 }],
        borderRadius: Math.min(20, size * 0.16),
        borderWidth: 3,
        borderColor: !disabled && (hovered || focused) ? palette.gold : '#ffffff88',
      })}
    >
      {children}
    </Pressable>
  );
}

export function GameResult({ title, message, buttons }) {
  return (
    <Modal visible transparent animationType="fade" onRequestClose={buttons[buttons.length - 1].onPress}>
      <View
        style={{
          flex: 1,
          backgroundColor: '#0c0633ce',
          justifyContent: 'center',
          alignItems: 'center',
          padding: 16,
        }}
      >
        <View style={[styles.sheet, { maxHeight: '90%' }]}>
          <ScrollView contentContainerStyle={{ alignItems: 'center', gap: 16, paddingVertical: 12 }}>
            <Text accessibilityRole="header" style={[styles.title, { fontSize: 30, color: palette.accent }]}>
              {title}
            </Text>
            <Text style={[styles.copy, { textAlign: 'center' }]}>{message}</Text>
            {buttons.map(({ text, onPress }, index) => (
              <Action key={text} label={text} secondary={index > 0} onPress={onPress} />
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

import React from 'react';
import { View, Text, Pressable, ScrollView, Image, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import Backdrop from './Backdrop';
import { styles, palette, fonts, measures, useLayout } from './theme';

export { styles };
export const portraits = {
  Luno: require('./assets/characters/luno/luno-star.png'),
  Mobi: require('./assets/characters/mobi/mobi-seated.png'),
  Nocti: require('./assets/characters/nocti/nocti-greeting.png'),
};
const icons = {
  back: 'M21 12H4m7-7-7 7 7 7',
  play: 'M6 4v16l14-8Z',
  qr: 'M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM15 15h2v2h-2zM21 15v6h-6',
  camera: 'M3 8V4h4M17 4h4v4M21 16v4h-4M7 20H3v-4M3 12h18',
  book: 'M12 6v14M3 4q6-1 9 2 3-3 9-2v14q-6-1-9 2-3-3-9-2Z',
};

export function Icon({ name, color }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24">
      <Path
        d={icons[name]}
        stroke={color}
        fill={name === 'play' ? color : 'none'}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2.2}
      />
    </Svg>
  );
}

export function Action({ label, onPress, secondary, disabled, icon, small, ...props }) {
  const color = secondary ? palette.paper : palette.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      {...props}
      style={({ pressed, hovered, focused }) => ({
        maxWidth: '100%',
        minWidth: small ? 86 : 150,
        paddingHorizontal: small ? 12 : 22,
        paddingVertical: 12,
        minHeight: measures.target,
        backgroundColor: secondary ? (hovered ? '#6538af' : '#452280') : hovered ? '#ffe89c' : palette.gold,
        borderRadius: 32,
        borderWidth: 2,
        borderBottomWidth: pressed ? 2 : 5,
        marginBottom: pressed ? 3 : 0,
        borderColor: focused ? '#74edff' : secondary ? '#b595ff' : '#e59542',
        opacity: disabled ? 0.55 : 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 9,
      })}
    >
      {icon && <Icon name={icon} color={color} />}
      <Text style={{ fontSize: 20, fontFamily: fonts.display, color, textAlign: 'center', flexShrink: 1 }}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Panel({ title, navigation, children, scene = 'space', mode, game = false, subtitle }) {
  const { wide, compact, gutter, gap, title: fontSize } = useLayout();
  return (
    <View style={{ flex: 1, backgroundColor: palette.navy }}>
      <StatusBar barStyle="light-content" />
      <Backdrop scene={scene} />
      <SafeAreaView style={{ flex: 1 }}>
        {navigation && (
          <View
            style={{
              paddingHorizontal: gutter,
              paddingVertical: compact ? 6 : 14,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Voltar"
              onPress={() => navigation.goBack()}
              style={({ pressed, hovered }) => [
                styles.row,
                {
                  gap: 6,
                  minHeight: 44,
                  paddingHorizontal: 16,
                  borderRadius: 24,
                  backgroundColor: pressed || hovered ? '#633cb0' : '#211646cf',
                  borderWidth: 1,
                  borderColor: '#ffffff63',
                },
              ]}
            >
              <Icon name="back" color="white" />
              <Text style={{ fontWeight: '700', fontSize: 16, color: 'white' }}>Voltar</Text>
            </Pressable>
            <Text style={[styles.title, { fontSize: 24, letterSpacing: 2 }]}>AURA</Text>
          </View>
        )}
        <ScrollView
          style={{ flex: 1 }}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: gutter,
            paddingTop: compact ? 6 : 14,
            paddingBottom: compact ? 18 : wide ? 50 : 28,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <View style={[styles.stack, { maxWidth: measures.max, gap: game ? (compact ? 10 : 16) : gap }]}>
            {mode && (
              <Text
                accessibilityLiveRegion="polite"
                style={[
                  styles.mode,
                  { backgroundColor: '#150f37c9', paddingVertical: 7, paddingHorizontal: 15, borderRadius: 20 },
                ]}
              >
                {mode}
              </Text>
            )}
            {title && (
              <Text
                accessibilityRole="header"
                style={[styles.title, { fontSize: game ? Math.min(fontSize, wide ? 44 : 31) : fontSize }]}
              >
                {title}
              </Text>
            )}
            {subtitle && <Text style={styles.text}>{subtitle}</Text>}
            {children}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const cardTints = {
  Luno: ['#e2faff', '#89cdf4'],
  Mobi: ['#fff4cd', '#ffbf6c'],
  Nocti: ['#fae2ff', '#c4a2ff'],
};

export function Choice({ name, label, source, onPress, menu = false }) {
  const { wide, content, height, compact } = useLayout();
  const horizontal = menu && !wide;
  const width = horizontal
    ? Math.min(content, 400)
    : Math.floor(Math.min(288, (content - (wide ? 48 : 16)) / 3, height * 0.326));
  const size = horizontal ? (compact ? 76 : 100) : Math.round(width * 0.94);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed, hovered, focused }) => ({
        width,
        transform: [{ translateY: pressed ? 3 : hovered ? -5 : 0 }],
        backgroundColor: '#341656',
        paddingBottom: 5,
        borderRadius: wide ? 32 : 19,
        opacity: pressed ? 0.9 : 1,
        borderWidth: focused ? 2 : 0,
        borderColor: palette.gold,
      })}
    >
      <LinearGradient
        colors={cardTints[name]}
        style={{
          overflow: 'hidden',
          borderRadius: wide ? 32 : 19,
          borderWidth: wide ? 4 : 2,
          borderColor: '#ffffffbf',
          alignItems: 'center',
          justifyContent: horizontal ? 'flex-start' : 'center',
          flexDirection: horizontal ? 'row' : 'column',
          paddingVertical: wide ? 18 : 10,
          paddingHorizontal: horizontal ? 12 : 0,
          gap: horizontal ? 12 : 4,
        }}
      >
        <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
          <View
            style={{
              position: 'absolute',
              width: '86%',
              height: '86%',
              borderRadius: size,
              backgroundColor: '#ffffff60',
            }}
          />
          <Text style={{ position: 'absolute', left: '5%', top: '10%', color: 'white', fontSize: size * 0.15 }}>
            ✦
          </Text>
          <Text
            style={{ position: 'absolute', right: '3%', bottom: '14%', color: 'white', fontSize: size * 0.12 }}
          >
            ✦
          </Text>
          <Image
            source={source}
            resizeMode="contain"
            style={{ width: name === 'Luno' ? '89%' : '97%', height: '100%' }}
          />
        </View>
        <View
          style={{
            justifyContent: 'center',
            flexShrink: 1,
            paddingHorizontal: 4,
            minHeight: menu && wide ? 62 : 0,
          }}
        >
          <Text
            style={[
              styles.label,
              { fontSize: menu ? (wide ? 24 : 20) : Math.min(36, Math.max(20, width * 0.18)) },
            ]}
          >
            {label}
          </Text>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

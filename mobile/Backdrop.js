import React from 'react';
import { Image, View, StyleSheet, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Path } from 'react-native-svg';

const scenes = {
  space: {
    art: require('./assets/backgrounds/space-sky.png'),
    ratio: 860 / 1527,
    colors: [
      '#000228',
      '#000228',
      '#060433',
      '#0f083c',
      '#170b49',
      '#1f0f56',
      '#291264',
      '#301671',
      '#39197c',
      '#421d87',
      '#4b2195',
    ],
  },
  night: {
    art: require('./assets/backgrounds/moonlit-savanna.jpeg'),
    ratio: 2 / 3,
    colors: ['#070d2d', '#223168', '#040929'],
  },
  forest: {
    art: require('./assets/backgrounds/forest-sunlight.png'),
    ratio: 5 / 8,
    colors: ['#192a26', '#3a4825', '#182623'],
  },
  sunset: {
    art: require('./assets/backgrounds/savanna-sunset.jpeg'),
    ratio: 2 / 3,
    colors: ['#400e27', '#932f12', '#380b1b'],
  },
};

// Coordenadas determinísticas para que as estrelas não pisquem ao redimensionar.
const sky = Array.from({ length: 170 }, (_, i) => ({
  x: ((i * 73.17 + 4) % 100) + '%',
  y: ((i * i * 13.107 + 8) % 100) + '%',
}));

export default function Backdrop({ scene = 'space' }) {
  const { width, height } = useWindowDimensions();
  const { art, ratio, colors } = scenes[scene];
  const space = scene === 'space';
  const imageWidth = height * ratio;
  const offset = Math.min(0, (width - imageWidth) / 2);
  const sides = !space && width > imageWidth * 1.65 ? [true, false] : [false];
  const base = colors[1];
  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {space ? (
        <LinearGradient colors={colors} style={StyleSheet.absoluteFill} />
      ) : (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: base }]} />
      )}
      {sides.map((left) => (
        <View
          key={String(left)}
          style={{
            position: 'absolute',
            top: 0,
            [left ? 'left' : 'right']: offset,
            width: imageWidth,
            height,
            opacity: space ? (width < 600 ? 0.58 : 1) : 0.72,
            transform: [{ scaleX: left ? -1 : 1 }],
          }}
        >
          <Image source={art} resizeMode="contain" style={{ width: imageWidth, height }} />

          {width > imageWidth && !space && (
            <LinearGradient
              colors={[base, base + '00']}
              start={{ x: 0, y: 0 }}
              end={{ x: 0.62, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
          )}
        </View>
      ))}
      {!space && <View style={[StyleSheet.absoluteFill, { backgroundColor: '#09092770' }]} />}
      {space && (
        <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
          {sky.slice(0, Math.max(28, width / 12)).map(({ x, y }, index) => (
            <Circle
              key={index}
              cx={x}
              cy={y}
              r={index % 5 === 0 ? 1.9 : 0.98}
              opacity={0.25 + (index % 4) * 0.16}
              fill="white"
            />
          ))}
          {[
            [0.12, 0.24],
            [0.85, 0.74],
            [0.24, 0.86],
            [0.74, 0.12],
            [0.92, 0.48],
            [0.07, 0.61],
          ].map(([x, y]) => (
            <Path
              key={x}
              transform={'translate(' + x * width + ' ' + y * height + ')'}
              d="M0 -10 Q1 0 7 0 Q1 0 0 10 Q-1 0 -7 0 Q-1 0 0 -10Z"
              fill="#ffefbd"
            />
          ))}
        </Svg>
      )}
    </View>
  );
}

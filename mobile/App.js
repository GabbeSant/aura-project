import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GameDialogs } from './GameAlert';
import { useFonts } from 'expo-font';
import { palette } from './theme';
import RFIDValidationScreen from './screens/RFIDValidationScreen';
import WelcomeScreen from './screens/WelcomeScreen';
import LoadingScreen from './screens/LoadingScreen';
import CardScannerScreen from './screens/CardScannerScreen';
import QRCodeGeneratorScreen from './screens/QRCodeGeneratorScreen';
import LunoScreen from './screens/LunoScreen';
import LunoGamesScreen from './screens/LunoGamesScreen';
import LunoUnlockScreen from './screens/LunoUnlockScreen';
import MobiScreen from './screens/MobiScreen';
import MobiGamesScreen from './screens/MobiGamesScreen';
import MobiUnlockScreen from './screens/MobiUnlockScreen';
import NoctiScreen from './screens/NoctiScreen';
import NoctiGamesScreen from './screens/NoctiGamesScreen';
import NoctiUnlockScreen from './screens/NoctiUnlockScreen';
import MemoryGameScreen from './screens/MemoryGameScreen';
import BananaCatchGameScreen from './screens/BananaCatchGameScreen';
import TicTacToeScreen from './screens/TicTacToeScreen';
import ElephantMatchGameScreen from './screens/ElephantMatchGameScreen';
import FeedElephantGameScreen from './screens/FeedElephantGameScreen';
import FeedMonkeyGameScreen from './screens/FeedMonkeyGameScreen';
import BananaCountingGameScreen from './screens/BananaCountingGameScreen';
import OwlTapGameScreen from './screens/OwlTapGameScreen';
import NumberGuessingGameScreen from './screens/NumberGuessingGameScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  const [loaded, error] = useFonts({
    LilitaOne: require('./assets/fonts/lilita-one-regular.ttf'),
    Kodchasan: require('./assets/fonts/kodchasan-regular.ttf'),
  });
  if (!loaded && !error) return null;
  return (
    <SafeAreaProvider style={{ backgroundColor: palette.navy }}>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Loading"
          screenOptions={{
            headerShown: false,
            animation: 'fade',
            contentStyle: { backgroundColor: palette.navy },
          }}
        >
          <Stack.Screen name="RFIDValidation" component={RFIDValidationScreen} />
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          <Stack.Screen name="Loading" component={LoadingScreen} />
          <Stack.Screen name="CardScanner" component={CardScannerScreen} />
          <Stack.Screen name="QRCodeGenerator" component={QRCodeGeneratorScreen} />
          <Stack.Screen name="Luno" component={LunoScreen} />
          <Stack.Screen name="LunoGames" component={LunoGamesScreen} />
          <Stack.Screen name="LunoUnlock" component={LunoUnlockScreen} />
          <Stack.Screen name="Mobi" component={MobiScreen} />
          <Stack.Screen name="MobiGames" component={MobiGamesScreen} />
          <Stack.Screen name="MobiUnlock" component={MobiUnlockScreen} />
          <Stack.Screen name="Nocti" component={NoctiScreen} />
          <Stack.Screen name="NoctiGames" component={NoctiGamesScreen} />
          <Stack.Screen name="NoctiUnlock" component={NoctiUnlockScreen} />
          <Stack.Screen name="MemoryGame" component={MemoryGameScreen} />
          <Stack.Screen name="BananaCatchGame" component={BananaCatchGameScreen} />
          <Stack.Screen name="TicTacToe" component={TicTacToeScreen} />
          <Stack.Screen name="ElephantMatchGame" component={ElephantMatchGameScreen} />
          <Stack.Screen name="FeedElephantGame" component={FeedElephantGameScreen} />
          <Stack.Screen name="FeedMonkeyGame" component={FeedMonkeyGameScreen} />
          <Stack.Screen name="BananaCountingGame" component={BananaCountingGameScreen} />
          <Stack.Screen name="OwlTapGame" component={OwlTapGameScreen} />
          <Stack.Screen name="NumberGuessingGame" component={NumberGuessingGameScreen} />
        </Stack.Navigator>
      </NavigationContainer>
      <GameDialogs />
    </SafeAreaProvider>
  );
}

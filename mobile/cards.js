// O identificador pertence às cartas impressas, à API e à serial. As rotas são locais.
export const cards = [
  {
    id: 'furry1',
    name: 'Luno',
    animal: 'Elefante',
    gate: 'LunoUnlock',
    profile: 'Luno',
    menu: 'LunoGames',
    games: ['MemoryGame', 'ElephantMatchGame', 'FeedElephantGame'],
  },
  {
    id: 'furry2',
    name: 'Mobi',
    animal: 'Macaco',
    gate: 'MobiUnlock',
    profile: 'Mobi',
    menu: 'MobiGames',
    games: ['BananaCatchGame', 'FeedMonkeyGame', 'BananaCountingGame'],
  },
  {
    id: 'furry3',
    name: 'Nocti',
    animal: 'Coruja',
    gate: 'NoctiUnlock',
    profile: 'Nocti',
    menu: 'NoctiGames',
    games: ['NumberGuessingGame', 'OwlTapGame', 'TicTacToe'],
  },
];

export function identify(value) {
  if (typeof value !== 'string') return;
  return cards.find((card) => card.id === value.trim().toLowerCase());
}

export const character = (name) => cards.find((card) => card.name === name);

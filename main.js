import Phaser from 'phaser';
import Boot from './src/scenes/Boot.js';
import Splash from './src/scenes/Splash.js';
import MainMenu from './src/scenes/MainMenu.js';
import Game from './src/scenes/Game.js';
import Sleep from './src/scenes/Sleep.js';
import Ending from './src/scenes/Ending.js';

const config = {
  type: Phaser.AUTO,
  width: 1280,
  height: 720,
  backgroundColor: '#000000',
  pixelArt: true,
  antialias: false,
  scene: [Boot, Splash, MainMenu, Game, Sleep, Ending],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
};

new Phaser.Game(config);

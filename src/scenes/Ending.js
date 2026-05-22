import Phaser from 'phaser';
import GameState from '../systems/GameState.js';

const ENDINGS = {
  screamer: {
    title: 'NO SOBREVIVISTE',
    body: 'Uno de ellos estaba esperando.\nNo todos los que entraron eran humanos.',
    color: 0x1a0000,
    textColor: '#cc0000',
  },
  overrun: {
    title: 'TE SUPERARON',
    body: 'Demasiados lograron entrar.\nLa casa ya no es tuya.',
    color: 0x120000,
    textColor: '#cc2200',
  },
  survived: {
    title: 'SOBREVIVISTE',
    body: 'Lograste resistir todas las noches.\nSigues aquí. Por ahora.',
    color: 0x001100,
    textColor: '#00cc44',
  },
  survived_clean: {
    title: 'SOBREVIVISTE — FINAL PERFECTO',
    body: 'Ninguno logró engañarte.\nTu casa sigue siendo tuya.',
    color: 0x001500,
    textColor: '#00ff66',
  },
  survived_infected: {
    title: 'SOBREVIVISTE… PERO',
    body: 'Algunos de los que dejaste entrar no eran humanos.\nViviste esta noche.\nLa próxima quizás no.',
    color: 0x101000,
    textColor: '#aacc00',
  },
};

export default class Ending extends Phaser.Scene {
  constructor() {
    super('Ending');
  }

  init(data) {
    // reason puede ser 'screamer' | 'overrun' | 'survived'
    // Si es 'survived', afinamos según el estado real
    let reason = data?.reason || 'survived';
    if (reason === 'survived') {
      reason = GameState.getEnding();
    }
    this.endData = ENDINGS[reason] || ENDINGS.survived;
  }

  create() {
    const { width, height } = this.cameras.main;
    const e = this.endData;

    this.add.rectangle(width / 2, height / 2, width, height, e.color);

    const PX = 'VT323';

    this.add.text(width / 2, height * 0.18, e.title, {
      font: `36px ${PX}`,
      fill: e.textColor,
      stroke: '#000000',
      strokeThickness: 3,
      wordWrap: { width: 900 },
      align: 'center',
    }).setOrigin(0.5);

    // Caja de texto del final
    this.add.rectangle(width / 2, height * 0.48, 900, 220, 0x000000, 0.88)
      .setStrokeStyle(2, 0x444444);
    this.add.text(width / 2, height * 0.48, e.body, {
      font: `24px ${PX}`,
      fill: '#bbbbbb',
      align: 'center',
      lineSpacing: 8,
      wordWrap: { width: 840 },
    }).setOrigin(0.5);

    // Estadísticas
    const stats = `Doppelgangers dentro: ${GameState.getDoppelgangerCount()}   Noches: ${Math.min(GameState.night - 1, GameState.maxNights)}`;
    this.add.text(width / 2, height * 0.76, stats, {
      font: `20px ${PX}`, fill: '#444444',
    }).setOrigin(0.5);

    // Botón volver (pixel art)
    const btnBg = this.add.rectangle(width / 2, height * 0.88, 340, 52, 0x000000)
      .setStrokeStyle(2, 0xffffff).setInteractive({ useHandCursor: true });
    const btn = this.add.text(width / 2, height * 0.88, 'Volver al menu', {
      font: `22px ${PX}`, fill: '#ffffff',
    }).setOrigin(0.5);

    btnBg.on('pointerover',  () => { btnBg.setFillStyle(0xffffff); btn.setStyle({ fill: '#000000' }); });
    btnBg.on('pointerout',   () => { btnBg.setFillStyle(0x000000); btn.setStyle({ fill: '#ffffff' }); });
    btnBg.on('pointerdown',  () => {
      this.cameras.main.fadeOut(500, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('MainMenu'));
    });

    this.cameras.main.fadeIn(800);
  }
}

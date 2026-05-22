import Phaser from 'phaser';
import GameState from '../systems/GameState.js';

const INTRO_LINES = [
  'Hace varios meses, una extraña crisis comenzó a expandirse por la ciudad.',
  'Personas desaparecían y otras regresaban actuando de manera inquietante.',
  'Con el tiempo, se descubrió la existencia de los "Doppelgangers",\nentidades capaces de copiar la apariencia humana casi perfectamente.',
  'Ahora, el resto de la ciudad ha colapsado y tú permaneces atrapado\nen tu pequeño hogar aislado.',
  'Cada noche llegan personas buscando refugio,\npero no todas son humanas.',
  'Tu trabajo es decidir cuidadosamente a quién dejar entrar\ny a quién rechazar.\n\nObserva sus comportamientos.\nBusca detalles extraños.\nNo confíes en nadie.',
  'Si demasiados Doppelgangers logran entrar a tu casa,\nno sobrevivirás.',
];

export default class MainMenu extends Phaser.Scene {
  constructor() {
    super('MainMenu');
  }

  create() {
    GameState.reset();
    const { width, height } = this.cameras.main;

    // Fondo
    if (this.textures.exists('bg_menu')) {
      this.add.image(width / 2, height / 2, 'bg_menu').setDisplaySize(width, height).setAlpha(0.35);
    }
    this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.6);

    const PX = 'VT323';

    // Título
    this.add.text(width / 2, 56, 'Night Shift', {
      font: `44px ${PX}`,
      fill: '#cc0000',
      stroke: '#000000',
      strokeThickness: 4,
    }).setOrigin(0.5);

    // Caja de texto del intro (con borde pixel art)
    this.panelBg = this.add.rectangle(width / 2, height * 0.46, 900, 240, 0x000000, 0.88)
      .setStrokeStyle(2, 0x444444);

    this.lineIndex = 0;
    this.textBox = this.add.text(width / 2, height * 0.46, '', {
      font: `22px ${PX}`,
      fill: '#cccccc',
      align: 'center',
      wordWrap: { width: 840 },
      lineSpacing: 8,
    }).setOrigin(0.5);

    // Botón continuar (pixel art)
    const btnW = 320, btnH = 52;
    this.contBtnBg = this.add.rectangle(width / 2, height * 0.84, btnW, btnH, 0x000000)
      .setStrokeStyle(2, 0xffffff).setInteractive({ useHandCursor: true });
    this.contBtn = this.add.text(width / 2, height * 0.84, 'Continuar', {
      font: `22px ${PX}`, fill: '#ffffff',
    }).setOrigin(0.5);

    this.contBtnBg.on('pointerover',  () => { this.contBtnBg.setFillStyle(0xffffff); this.contBtn.setStyle({ fill: '#000000' }); });
    this.contBtnBg.on('pointerout',   () => { this.contBtnBg.setFillStyle(0x000000); this.contBtn.setStyle({ fill: '#ffffff' }); });
    this.contBtnBg.on('pointerdown',  () => this.advance());

    this.showLine();
    this.cameras.main.fadeIn(600);
  }

  showLine() {
    this.textBox.setText(INTRO_LINES[this.lineIndex]);

    const isLast = this.lineIndex === INTRO_LINES.length - 1;
    this.contBtn.setText(isLast ? 'Comenzar' : 'Continuar');
    if (isLast) {
      this.contBtnBg.setStrokeStyle(2, 0xcc0000);
      this.contBtn.setStyle({ fill: '#cc0000' });
    } else {
      this.contBtnBg.setStrokeStyle(2, 0xffffff);
      this.contBtn.setStyle({ fill: '#ffffff' });
    }
  }

  advance() {
    if (this.lineIndex < INTRO_LINES.length - 1) {
      this.lineIndex++;
      this.showLine();
    } else {
      this.cameras.main.fadeOut(600, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Game'));
    }
  }
}

import Phaser from 'phaser';

const PX = 'VT323';

export default class Splash extends Phaser.Scene {
  constructor() {
    super('Splash');
  }

  create() {
    const { width, height } = this.cameras.main;

    // Fondo 1 y 2 apilados; se alterna con crossfade
    this.bg1 = this.add.image(width / 2, height / 2, 'bg_splash1')
      .setDisplaySize(width, height).setAlpha(1);
    this.bg2 = this.add.image(width / 2, height / 2, 'bg_splash2')
      .setDisplaySize(width, height).setAlpha(0);

    // Velo oscuro para que el texto sea legible
    this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.52);

    // Título
    this.add.text(width / 2, height * 0.34, 'Night Shift', {
      font: `80px ${PX}`,
      fill: '#cc0000',
      stroke: '#000000',
      strokeThickness: 6,
    }).setOrigin(0.5);

    // Botón Empezar
    const btnBg = this.add.rectangle(width / 2, height * 0.68, 360, 64, 0x000000)
      .setStrokeStyle(2, 0xffffff).setInteractive({ useHandCursor: true });
    const btnTxt = this.add.text(width / 2, height * 0.68, 'Empezar', {
      font: `30px ${PX}`, fill: '#ffffff',
    }).setOrigin(0.5);

    btnBg.on('pointerover', () => { btnBg.setFillStyle(0xffffff); btnTxt.setStyle({ fill: '#000000' }); });
    btnBg.on('pointerout',  () => { btnBg.setFillStyle(0x000000); btnTxt.setStyle({ fill: '#ffffff' }); });
    btnBg.on('pointerdown', () => {
      this.cameras.main.fadeOut(600, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('MainMenu'));
    });

    // Alternar fondos cada 4 segundos
    this.bgIndex = 0;
    this.time.addEvent({
      delay: 4000,
      callback: this.crossfade,
      callbackScope: this,
      loop: true,
    });

    this.cameras.main.fadeIn(1200);
  }

  crossfade() {
    const fadeOut = this.bgIndex === 0 ? this.bg1 : this.bg2;
    const fadeIn  = this.bgIndex === 0 ? this.bg2 : this.bg1;
    this.bgIndex  = 1 - this.bgIndex;

    this.tweens.add({ targets: fadeOut, alpha: 0, duration: 1500, ease: 'Linear' });
    this.tweens.add({ targets: fadeIn,  alpha: 1, duration: 1500, ease: 'Linear' });
  }
}

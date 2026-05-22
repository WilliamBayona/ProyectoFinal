import Phaser from 'phaser';
import GameState from '../systems/GameState.js';
import { playScreamer } from '../systems/screamer.js';

const DARKNESS_DURATION = 5000; // ms hasta oscuridad total
const SCREAMER_CHECK_AT  = 0.65; // punto de progreso donde se evalúa el screamer

export default class Sleep extends Phaser.Scene {
  constructor() {
    super('Sleep');
  }

  create() {
    const { width, height } = this.cameras.main;
    this.W = width;
    this.H = height;
    this.screamChecked = false;
    this.screamed = false;

    // Imagen POV de la cama
    if (this.textures.exists('bg_cama')) {
      this.add.image(width / 2, height / 2, 'bg_cama').setDisplaySize(width, height);
    } else {
      this.add.rectangle(width / 2, height / 2, width, height, 0x0a0808);
      this.add.text(width / 2, height / 2, 'Cierra los ojos…', {
        font: '28px serif', fill: '#222222',
      }).setOrigin(0.5);
    }

    // Overlay de oscuridad
    this.darkness = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0)
      .setDepth(10);

    this.cameras.main.fadeIn(400);

    // Programar el chequeo del screamer al 65% de la oscuridad
    const screamerDelay = DARKNESS_DURATION * SCREAMER_CHECK_AT;
    this.time.delayedCall(screamerDelay, () => this.checkScreamer());

    // Oscurecer gradualmente
    this.tweens.add({
      targets: this.darkness,
      fillAlpha: 1,
      duration: DARKNESS_DURATION,
      ease: 'Linear',
      onComplete: () => {
        if (!this.screamed) this.processAndContinue();
      },
    });
  }

  checkScreamer() {
    if (this.screamed) return;

    const chance = GameState.getScreamerChance();
    if (Math.random() < chance) {
      this.triggerScreamer();
    }
  }

  triggerScreamer() {
    this.screamed = true;
    this.tweens.killTweensOf(this.darkness);
    playScreamer(this);
  }

  processAndContinue() {
    // Procesar eventos de la noche (muertes / salidas)
    const result = GameState.processNight();

    GameState.night++;
    GameState.prepareNight();

    // Verificar condiciones de fin
    if (GameState.night > GameState.maxNights) {
      this.scene.start('Ending', { reason: 'survived' });
      return;
    }

    // Cualquier derrota (incluido el exceso de doppelgangers) se muestra como screamer
    if (GameState.checkGameOver()) {
      playScreamer(this);
      return;
    }

    // Nueva noche
    this.scene.start('Game', { nightResult: result });
  }
}

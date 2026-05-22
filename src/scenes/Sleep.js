import Phaser from 'phaser';
import GameState from '../systems/GameState.js';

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

    const { W, H } = this;

    this.tweens.killTweensOf(this.darkness);

    // Sonido del screamer
    if (this.cache.audio.exists('aud_screamer')) {
      this.sound.play('aud_screamer', { volume: 0.7 });
    }

    // Elegir el doppelganger que "ataca" (o cualquier persona adentro)
    const doppels = GameState.inside.filter((p) => p.isDoppelganger);
    const screamChar = doppels[Math.floor(Math.random() * doppels.length)]
      || GameState.inside[0];

    // Flash rojo
    const flash = this.add.rectangle(W / 2, H / 2, W, H, 0xff0000, 0).setDepth(20);
    this.tweens.add({
      targets: flash,
      fillAlpha: 0.85,
      duration: 80,
      onComplete: () => {
        const hasJump = screamChar && screamChar.screamer
          && this.textures.exists(screamChar.screamer);

        if (hasJump) {
          // Imagen jump scare cubriendo la pantalla, con golpe de zoom
          const img = this.add.image(W / 2, H / 2, screamChar.screamer).setDepth(22);
          const cover = Math.max(W / img.width, H / img.height);
          img.setScale(cover * 0.92);
          this.tweens.add({
            targets: img,
            scale: cover * 1.08,
            duration: 500,
            ease: 'Power3',
          });
        } else if (screamChar && this.textures.exists(screamChar.sprite)) {
          // Sin imagen jump scare (Mujer Alterada): zoom al rostro de su sprite
          const face = this.add.image(W / 2, H / 2, screamChar.sprite)
            .setOrigin(0.5, 0.15)
            .setDepth(22)
            .setScale(0.4);

          this.tweens.add({
            targets: face,
            scaleX: 8,
            scaleY: 8,
            duration: 900,
            ease: 'Power3',
          });
        } else {
          this.add.text(W / 2, H / 2, '!', {
            font: `bold ${Math.floor(H * 0.7)}px serif`,
            fill: '#ffffff',
          }).setOrigin(0.5).setDepth(22).setAlpha(0.9);
        }

        this.cameras.main.shake(600, 0.04);

        this.time.delayedCall(1100, () => {
          this.cameras.main.fadeOut(400, 0, 0, 0);
          this.cameras.main.once('camerafadeoutcomplete', () =>
            this.scene.start('Ending', { reason: 'screamer' }),
          );
        });
      },
    });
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

    const goResult = GameState.checkGameOver();
    if (goResult) {
      this.scene.start('Ending', { reason: goResult });
      return;
    }

    // Nueva noche
    this.scene.start('Game', { nightResult: result });
  }
}

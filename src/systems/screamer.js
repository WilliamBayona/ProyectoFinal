import GameState from './GameState.js';

// Efecto de screamer reutilizable: flash rojo, rostro del doppelganger,
// sacudida de cámara y transición a la pantalla final.
// Toda derrota pasa por aquí: muerte al dormir, exceso de doppelgangers y ventana.
// screamChar opcional: si no se pasa, se elige un doppelganger de adentro.
export function playScreamer(scene, screamChar) {
  const W = scene.cameras.main.width;
  const H = scene.cameras.main.height;

  if (scene.cache.audio.exists('aud_screamer')) {
    scene.sound.play('aud_screamer', { volume: 0.7 });
  }

  // El doppelganger que "ataca" (o cualquier persona adentro como respaldo)
  if (!screamChar) {
    const doppels = GameState.inside.filter((p) => p.isDoppelganger);
    screamChar = doppels[Math.floor(Math.random() * doppels.length)]
      || GameState.inside[0];
  }

  // Flash rojo
  const flash = scene.add.rectangle(W / 2, H / 2, W, H, 0xff0000, 0).setDepth(40);
  scene.tweens.add({
    targets: flash,
    fillAlpha: 0.85,
    duration: 80,
    onComplete: () => {
      const hasJump = screamChar && screamChar.screamer
        && scene.textures.exists(screamChar.screamer);

      if (hasJump) {
        // Imagen jump scare cubriendo la pantalla, con golpe de zoom
        const img = scene.add.image(W / 2, H / 2, screamChar.screamer).setDepth(42);
        const cover = Math.max(W / img.width, H / img.height);
        img.setScale(cover * 0.92);
        scene.tweens.add({
          targets: img, scale: cover * 1.08, duration: 500, ease: 'Power3',
        });
      } else if (screamChar && scene.textures.exists(screamChar.sprite)) {
        // Sin imagen jump scare (Mujer Alterada): zoom al rostro de su sprite
        const face = scene.add.image(W / 2, H / 2, screamChar.sprite)
          .setOrigin(0.5, 0.15).setDepth(42).setScale(0.4);
        scene.tweens.add({
          targets: face, scaleX: 8, scaleY: 8, duration: 900, ease: 'Power3',
        });
      } else {
        scene.add.text(W / 2, H / 2, '!', {
          font: `bold ${Math.floor(H * 0.7)}px serif`, fill: '#ffffff',
        }).setOrigin(0.5).setDepth(42).setAlpha(0.9);
      }

      scene.cameras.main.shake(600, 0.04);

      scene.time.delayedCall(1100, () => {
        scene.cameras.main.fadeOut(400, 0, 0, 0);
        scene.cameras.main.once('camerafadeoutcomplete', () =>
          scene.scene.start('Ending', { reason: 'screamer' }));
      });
    },
  });
}

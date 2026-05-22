// Crea y maneja el panel de diálogo superpuesto en una escena de Phaser.
// Uso: const dialog = new DialogSystem(scene); dialog.show('Texto...', onDone);
export default class DialogSystem {
  constructor(scene) {
    this.scene = scene;
    this.container = null;
  }

  show(text, onComplete) {
    this.destroy();

    const { width, height } = this.scene.cameras.main;
    this.container = this.scene.add.container(0, height - 160);

    const bg = this.scene.add.rectangle(width / 2, 70, width - 40, 140, 0x000000, 0.85)
      .setStrokeStyle(1, 0x440000);

    const label = this.scene.add.text(30, 15, text, {
      font: '18px serif',
      fill: '#dddddd',
      wordWrap: { width: width - 80 },
    });

    const prompt = this.scene.add.text(width - 30, 125, '[ continuar ]', {
      font: '14px monospace',
      fill: '#666666',
    }).setOrigin(1, 1).setInteractive({ useHandCursor: true });

    prompt.on('pointerover', () => prompt.setStyle({ fill: '#cc0000' }));
    prompt.on('pointerdown', () => {
      this.destroy();
      if (onComplete) onComplete();
    });

    this.container.add([bg, label, prompt]);
  }

  destroy() {
    if (this.container) {
      this.container.destroy(true);
      this.container = null;
    }
  }
}

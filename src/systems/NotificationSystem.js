const PX = 'VT323';
const PANEL_H = 150;

export default class NotificationSystem {
  constructor(scene) {
    this.scene = scene;
    this.container = null;
    this.dismissTimer = null;
  }

  // options: [{ label, action }]
  // Sin opciones: se auto-descarta a los 3.5s
  show({ message, options = [] }) {
    this.dismiss();

    const scene = this.scene;
    const W = scene.cameras.main.width;
    const H = scene.cameras.main.height;
    const hasButtons = options.length > 0;

    // Container empieza fuera de pantalla (abajo) y sube hasta quedar alineado
    // con todos los demás paneles del juego: base a 6px del borde inferior.
    // endY es la posición Y del container; el bg dentro está en (W/2, PANEL_H/2)
    // → bg world-y = endY + PANEL_H/2 = H - PANEL_H/2 - 6  ✓
    const startY = H;
    const endY   = H - PANEL_H - 6;

    this.container = scene.add.container(0, startY).setDepth(20);

    const bg = scene.add.rectangle(W / 2, PANEL_H / 2, W - 16, PANEL_H, 0x000000, 0.97)
      .setStrokeStyle(2, 0xffffff);

    // Mensaje: centrado si no hay botones; en el tercio superior si los hay
    const msgY = hasButtons ? 34 : PANEL_H / 2;
    const msg = scene.add.text(W / 2, msgY, message, {
      font: `20px ${PX}`,
      fill: '#cccccc',
      wordWrap: { width: W - 80 },
      align: 'center',
      lineSpacing: 4,
    }).setOrigin(0.5, hasButtons ? 0 : 0.5);

    this.container.add([bg, msg]);

    if (hasButtons) {
      const totalW  = W - 80;
      const spacing = totalW / options.length;
      options.forEach((opt, i) => {
        const btnX  = 40 + spacing * i + spacing / 2;
        const btnW  = Math.max(180, opt.label.length * 12 + 50);
        const btnBg = scene.add.rectangle(btnX, PANEL_H - 44, btnW, 44, 0x000000)
          .setStrokeStyle(2, 0xffffff).setInteractive({ useHandCursor: true });
        const btnTxt = scene.add.text(btnX, PANEL_H - 44, opt.label, {
          font: `20px ${PX}`, fill: '#ffffff',
        }).setOrigin(0.5);

        btnBg.on('pointerover',  () => { btnBg.setFillStyle(0xffffff); btnTxt.setStyle({ fill: '#000000' }); });
        btnBg.on('pointerout',   () => { btnBg.setFillStyle(0x000000); btnTxt.setStyle({ fill: '#ffffff' }); });
        btnBg.on('pointerdown',  () => { this.dismiss(); opt.action(); });

        this.container.add([btnBg, btnTxt]);
      });
    }

    scene.tweens.add({
      targets: this.container,
      y: endY,
      duration: 280,
      ease: 'Power2',
    });

    if (!hasButtons) {
      this.dismissTimer = scene.time.delayedCall(3500, () => this.dismiss());
    }
  }

  dismiss() {
    if (this.dismissTimer) {
      this.dismissTimer.remove();
      this.dismissTimer = null;
    }
    if (this.container) {
      this.container.destroy(true);
      this.container = null;
    }
  }
}

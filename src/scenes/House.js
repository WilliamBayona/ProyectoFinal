import Phaser from 'phaser';
import GameState from '../systems/GameState.js';
import { ROOMS } from '../data/rooms.js';
import { CHARACTERS } from '../data/characters.js';

export default class House extends Phaser.Scene {
  constructor() {
    super('House');
  }

  create() {
    this.knockTimer = null;
    this.render();
    this.scheduleKnock();
  }

  render() {
    this.children.removeAll(true);
    const { width, height } = this.cameras.main;
    const room = ROOMS[GameState.currentRoom];

    // Fondo
    if (this.textures.exists(room.background)) {
      this.add.image(width / 2, height / 2, room.background).setDisplaySize(width, height);
    } else {
      this.add.rectangle(width / 2, height / 2, width, height, room.placeholderColor);
      this.add.text(width / 2, height / 2, room.name, {
        font: '32px serif', fill: '#333333',
      }).setOrigin(0.5);
    }

    this.drawNav(room, width, height);
    this.drawHUD(width);

    if (room.hasDoor && GameState.pendingKnock) {
      this.drawKnockPrompt(width, height);
    }
  }

  drawNav(room, width, height) {
    if (room.connections.left) {
      const a = this.add.text(50, height / 2, '◀', {
        font: '52px serif', fill: '#ffffff',
      }).setOrigin(0.5).setAlpha(0.5).setInteractive({ useHandCursor: true });
      a.on('pointerover', () => a.setAlpha(1));
      a.on('pointerout', () => a.setAlpha(0.5));
      a.on('pointerdown', () => this.goTo(room.connections.left));
    }
    if (room.connections.right) {
      const a = this.add.text(width - 50, height / 2, '▶', {
        font: '52px serif', fill: '#ffffff',
      }).setOrigin(0.5).setAlpha(0.5).setInteractive({ useHandCursor: true });
      a.on('pointerover', () => a.setAlpha(1));
      a.on('pointerout', () => a.setAlpha(0.5));
      a.on('pointerdown', () => this.goTo(room.connections.right));
    }
  }

  drawHUD(width) {
    const room = ROOMS[GameState.currentRoom];
    this.add.text(width / 2, 16, room.name.toUpperCase(), {
      font: '16px monospace', fill: '#444444',
    }).setOrigin(0.5, 0);

    const filled = '█'.repeat(GameState.danger);
    const empty = '░'.repeat(5 - GameState.danger);
    const color = GameState.danger >= 3 ? '#cc0000' : '#555555';
    this.add.text(16, 16, `PELIGRO  ${filled}${empty}`, {
      font: '15px monospace', fill: color,
    });

    const remaining = GameState.encountersLeft;
    this.add.text(16, 36, `Encuentros restantes: ${remaining}`, {
      font: '13px monospace', fill: '#333333',
    });
  }

  drawKnockPrompt(width, height) {
    const txt = this.add.text(width / 2, height - 60, '>>> Alguien llama a la puerta <<<', {
      font: '22px monospace', fill: '#cc0000',
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    this.tweens.add({ targets: txt, alpha: 0.2, duration: 700, yoyo: true, repeat: -1 });
    txt.on('pointerdown', () => this.startEncounter());
  }

  goTo(roomId) {
    GameState.currentRoom = roomId;
    this.render();
  }

  scheduleKnock() {
    if (GameState.encountersLeft <= 0) {
      this.time.delayedCall(2500, () => {
        this.cameras.main.fadeOut(600, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Ending'));
      });
      return;
    }

    const delay = Phaser.Math.Between(5000, 12000);
    this.knockTimer = this.time.delayedCall(delay, () => {
      GameState.pendingKnock = true;
      this.render();
      this.scheduleKnock();
    });
  }

  startEncounter() {
    if (!GameState.pendingKnock) return;
    GameState.pendingKnock = false;
    GameState.encountersLeft--;

    const available = CHARACTERS.filter(
      (c) => !GameState.encounteredIds.includes(c.id),
    );
    if (available.length === 0) {
      this.scene.start('Ending');
      return;
    }

    const character = Phaser.Utils.Array.GetRandom(available);
    GameState.encounteredIds.push(character.id);

    this.cameras.main.fadeOut(400, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('Encounter', { characterId: character.id });
    });
  }
}

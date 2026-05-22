import Phaser from 'phaser';
import GameState from '../systems/GameState.js';
import { CHARACTERS } from '../data/characters.js';

export default class Encounter extends Phaser.Scene {
  constructor() {
    super('Encounter');
  }

  init(data) {
    this.character = CHARACTERS.find((c) => c.id === data.characterId);
    this.askedQuestions = [];
    this.answerVisible = false;
  }

  create() {
    const { width, height } = this.cameras.main;

    // Fondo oscuro (puedes poner el fondo de la puerta aquí)
    this.add.rectangle(width / 2, height / 2, width, height, 0x080808);

    // Retrato del personaje (placeholder si no hay asset)
    if (this.textures.exists(this.character.portrait)) {
      this.add.image(width * 0.25, height * 0.5, this.character.portrait)
        .setDisplaySize(400, 560);
    } else {
      this.add.rectangle(width * 0.25, height * 0.5, 300, 420, 0x1a1a2e)
        .setStrokeStyle(2, 0x330000);
      this.add.text(width * 0.25, height * 0.5, '?', {
        font: 'bold 120px serif', fill: '#330000',
      }).setOrigin(0.5);
    }

    // Nombre y descripción
    this.add.text(width * 0.55, 30, this.character.name, {
      font: 'bold 32px serif', fill: '#dddddd',
    }).setOrigin(0, 0);

    this.add.text(width * 0.55, 74, this.character.description, {
      font: '17px serif', fill: '#777777',
      wordWrap: { width: width * 0.42 },
    }).setOrigin(0, 0);

    this.buildQuestions(width, height);
    this.buildDecisionButtons(width, height);

    // Panel de respuesta (oculto hasta que el jugador haga una pregunta)
    this.answerPanel = this.add.container(width * 0.55, height * 0.7);
    this.answerBg = this.add.rectangle(width * 0.22, 0, width * 0.44, 90, 0x0d0d0d, 0.9)
      .setStrokeStyle(1, 0x440000).setOrigin(0, 0.5);
    this.answerLabel = this.add.text(8, 0, '', {
      font: '17px serif', fill: '#cccccc',
      wordWrap: { width: width * 0.42 - 16 },
    }).setOrigin(0, 0.5);
    this.answerPanel.add([this.answerBg, this.answerLabel]);
    this.answerPanel.setVisible(false);

    this.cameras.main.fadeIn(400);
  }

  buildQuestions(width, height) {
    this.add.text(width * 0.55, height * 0.32, 'Preguntas:', {
      font: '15px monospace', fill: '#444444',
    });

    this.questionButtons = this.character.questions.map((q, i) => {
      const btn = this.add.text(width * 0.55, height * 0.38 + i * 42, `› ${q.text}`, {
        font: '17px serif', fill: '#999999',
        wordWrap: { width: width * 0.42 },
      }).setInteractive({ useHandCursor: true });

      btn.on('pointerover', () => {
        if (!this.askedQuestions.includes(i)) btn.setStyle({ fill: '#ffffff' });
      });
      btn.on('pointerout', () => {
        if (!this.askedQuestions.includes(i)) btn.setStyle({ fill: '#999999' });
      });
      btn.on('pointerdown', () => this.askQuestion(i, btn));

      return btn;
    });
  }

  buildDecisionButtons(width, height) {
    const enterBtn = this.add.text(width * 0.58, height - 60, '[ DEJAR ENTRAR ]', {
      font: '22px monospace', fill: '#00aa44',
    }).setInteractive({ useHandCursor: true });

    const denyBtn = this.add.text(width * 0.78, height - 60, '[ NEGAR ENTRADA ]', {
      font: '22px monospace', fill: '#aa4400',
    }).setOrigin(1, 0).setInteractive({ useHandCursor: true });

    enterBtn.on('pointerover', () => enterBtn.setStyle({ fill: '#00ff66' }));
    enterBtn.on('pointerout', () => enterBtn.setStyle({ fill: '#00aa44' }));
    enterBtn.on('pointerdown', () => this.decide(true));

    denyBtn.on('pointerover', () => denyBtn.setStyle({ fill: '#ff6600' }));
    denyBtn.on('pointerout', () => denyBtn.setStyle({ fill: '#aa4400' }));
    denyBtn.on('pointerdown', () => this.decide(false));
  }

  askQuestion(index, btn) {
    if (this.askedQuestions.includes(index)) return;
    this.askedQuestions.push(index);

    btn.setStyle({ fill: '#333333' }).disableInteractive();

    const q = this.character.questions[index];
    // El personaje siempre da SU respuesta (real o doppelganger según isDoppelganger)
    const response = this.character.isDoppelganger ? q.doppelAnswer : q.answer;

    this.answerLabel.setText(`"${response}"`);
    this.answerPanel.setVisible(true);
  }

  decide(letIn) {
    GameState.recordDecision(this.character, letIn);

    const { width, height } = this.cameras.main;
    const msg = letIn
      ? (this.character.isDoppelganger ? '... entraste.' : 'Dejaste entrar a alguien real.')
      : (this.character.isDoppelganger ? 'Lo mantuviste afuera.' : 'Rechazaste a alguien inocente.');

    const color = letIn
      ? (this.character.isDoppelganger ? '#cc0000' : '#00aa44')
      : (this.character.isDoppelganger ? '#00aa44' : '#aa6600');

    this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.7);
    this.add.text(width / 2, height / 2, msg, {
      font: '28px serif', fill: color,
    }).setOrigin(0.5);

    this.time.delayedCall(2200, () => {
      this.cameras.main.fadeOut(500, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('House'));
    });
  }
}

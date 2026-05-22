import Phaser from 'phaser';
import GameState from '../systems/GameState.js';
import NotificationSystem from '../systems/NotificationSystem.js';
import { SALA_EVENTS } from '../data/events.js';
import { CHARACTERS } from '../data/characters.js';
import { playScreamer } from '../systems/screamer.js';

const LOC = { ENTRADA: 'entrada', SALA: 'sala', ESCALERAS: 'escaleras', CUARTO: 'cuarto', VENTANA: 'ventana' };
// El Cuarto queda fuera del ciclo de flechas: se accede subiendo desde las Escaleras
const LOC_ORDER = [LOC.ENTRADA, LOC.SALA, LOC.ESCALERAS, LOC.VENTANA];
const PX = 'VT323';

// Todos los paneles inferiores comparten la misma altura y posición Y
const PANEL_H = 150;
const PANEL_W = 900;

const SLEEP_MSGS = [
  'La noche continúa avanzando…\nes mejor descansar.',
  'Ya es muy tarde.\nDeberías regresar a tu habitación.',
  'Tal vez deberías terminar el día\nantes de que empeore.',
];
const DOOR_MSGS = [
  'Alguien parece estar esperando afuera.',
  'Se oyen sonidos provenientes de la entrada.',
  'Parece que alguien llegó.',
];
const WINDOW_MSGS = [
  'Algo se mueve en la oscuridad…\ndeberías revisar.',
  'Los sonidos afuera no se detienen.',
  'Hay muchos ruidos afuera…\ndeberías mirar por la ventana.',
];
const SALA_NOISE_MSGS = [
  'Algo se movió en la sala.',
  'El ambiente de la sala\nse siente diferente.',
];

export default class Game extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  init(data) {
    this.nightResult = data?.nightResult || null;
  }

  create() {
    const { width, height } = this.cameras.main;
    this.W = width;
    this.H = height;
    this.currentLocation = LOC.CUARTO;
    this.doorOpened = false;
    this.activeSalaEvent = null;
    this.usedEventIds = [];
    this.eventPersons = [];
    this.expelPrompt = null;
    this.expelPromptPersonId = null;
    this.ventanaTimer = null;
    this.currentVoice = null;

    this.bg = this.add.image(width / 2, height / 2, 'bg_cuarto')
      .setDisplaySize(width, height).setDepth(0);
    this.locUI = this.add.container(0, 0).setDepth(1);

    this.buildArrows();
    this.notif = new NotificationSystem(this);

    if (!this.nightResult) {
      GameState.prepareNight();
    }

    this.navigateTo(LOC.CUARTO);

    if (this.nightResult) {
      this.showNightResult(this.nightResult);
    } else {
      this.time.delayedCall(1500, () => this.scheduleNextVisitor());
    }

    this.schedulePasos();
    this.cameras.main.fadeIn(700);
  }

  // ─── Botón pixel art ────────────────────────────────────────────────────────

  makeBtn(x, y, label, onClick, hoverColor = 0xffffff) {
    const W_BTN = Math.max(180, label.length * 12 + 50);
    const H_BTN = 44;
    const hoverText = hoverColor === 0xffffff ? '#000000' : '#ffffff';
    const bg = this.add.rectangle(x, y, W_BTN, H_BTN, 0x000000)
      .setStrokeStyle(2, 0xffffff).setInteractive({ useHandCursor: true });
    const txt = this.add.text(x, y, label, {
      font: `20px ${PX}`, fill: '#ffffff',
    }).setOrigin(0.5);

    bg.on('pointerover',  () => { bg.setFillStyle(hoverColor); txt.setStyle({ fill: hoverText }); });
    bg.on('pointerout',   () => { bg.setFillStyle(0x000000); txt.setStyle({ fill: '#ffffff' }); });
    bg.on('pointerdown',  onClick);
    return [bg, txt];
  }

  // Panel estándar: rect de PANEL_W x PANEL_H en la parte inferior
  panelY() { return this.H - PANEL_H / 2 - 6; }

  // ─── Flechas de navegación ───────────────────────────────────────────────────

  buildArrows() {
    const { W, H } = this;
    const midY = H / 2;
    const arrowW = 48;
    const arrowH = 130;

    const leftBg = this.add.rectangle(arrowW / 2, midY, arrowW, arrowH, 0x000000, 0.55)
      .setStrokeStyle(1, 0x555555).setInteractive({ useHandCursor: true }).setDepth(5);
    const leftTxt = this.add.text(arrowW / 2, midY, '<', {
      font: `32px ${PX}`, fill: '#888888',
    }).setOrigin(0.5).setDepth(5);
    leftBg.on('pointerover', () => { leftBg.setFillStyle(0x1a1a1a); leftTxt.setStyle({ fill: '#cccccc' }); });
    leftBg.on('pointerout',  () => { leftBg.setFillStyle(0x000000); leftTxt.setStyle({ fill: '#888888' }); });
    leftBg.on('pointerdown', () => this.navigatePrev());

    const rightBg = this.add.rectangle(W - arrowW / 2, midY, arrowW, arrowH, 0x000000, 0.55)
      .setStrokeStyle(1, 0x555555).setInteractive({ useHandCursor: true }).setDepth(5);
    const rightTxt = this.add.text(W - arrowW / 2, midY, '>', {
      font: `32px ${PX}`, fill: '#888888',
    }).setOrigin(0.5).setDepth(5);
    rightBg.on('pointerover', () => { rightBg.setFillStyle(0x1a1a1a); rightTxt.setStyle({ fill: '#cccccc' }); });
    rightBg.on('pointerout',  () => { rightBg.setFillStyle(0x000000); rightTxt.setStyle({ fill: '#888888' }); });
    rightBg.on('pointerdown', () => this.navigateNext());

    this.locationLabel = this.add.text(16, 12, '', {
      font: `20px ${PX}`, fill: '#8a8a8a',
    }).setDepth(5);
  }

  navigateNext() {
    const i = LOC_ORDER.indexOf(this.currentLocation);
    // En el Cuarto (fuera del ciclo) las flechas bajan a las Escaleras
    if (i === -1) { this.navigateTo(LOC.ESCALERAS); return; }
    this.navigateTo(LOC_ORDER[(i + 1) % LOC_ORDER.length]);
  }

  navigatePrev() {
    const i = LOC_ORDER.indexOf(this.currentLocation);
    if (i === -1) { this.navigateTo(LOC.ESCALERAS); return; }
    this.navigateTo(LOC_ORDER[(i - 1 + LOC_ORDER.length) % LOC_ORDER.length]);
  }

  getLocationName(loc) {
    return {
      entrada: 'PUERTA', sala: 'SALA', escaleras: 'ESCALERAS',
      cuarto: 'CUARTO', ventana: 'VENTANA',
    }[loc] || '';
  }

  // ─── Navigation ─────────────────────────────────────────────────────────────

  navigateTo(location) {
    this.currentLocation = location;
    if (this.locationLabel) this.locationLabel.setText(this.getLocationName(location));

    // Al salir de la ventana se cancela su temporizador de sustos
    if (this.ventanaTimer) { this.ventanaTimer.remove(); this.ventanaTimer = null; }

    const bgKey = this.getBgKey(location);
    if (this.textures.exists(bgKey)) this.bg.setTexture(bgKey);

    this.locUI.removeAll(true);
    this.expelPrompt = null;
    this.expelPromptPersonId = null;
    switch (location) {
      case LOC.ENTRADA:   this.buildEntrada();   break;
      case LOC.SALA:      this.buildSala();      break;
      case LOC.ESCALERAS: this.buildEscaleras(); break;
      case LOC.CUARTO:    this.buildCuarto();    break;
      case LOC.VENTANA:   this.buildVentana();   break;
    }
  }

  getBgKey(location) {
    if (location === LOC.ENTRADA) {
      return (GameState.pendingVisitor && this.doorOpened) ? 'bg_puerta_abierta' : 'bg_puerta_cerrada';
    }
    if (location === LOC.SALA) {
      return GameState.salaBloodied ? 'bg_sala_m' : 'bg_sala';
    }
    return { escaleras: 'bg_escaleras', cuarto: 'bg_cuarto', ventana: 'bg_ventana' }[location] || 'bg_cuarto';
  }

  // ─── Entrada ────────────────────────────────────────────────────────────────

  buildEntrada() {
    const { W } = this;
    const pY = this.panelY();
    const visitor = GameState.pendingVisitor;

    // Sin visitante
    if (!visitor) {
      const panel = this.add.rectangle(W / 2, pY, PANEL_W, PANEL_H, 0x000000, 0.95)
        .setStrokeStyle(2, 0x666666);
      const txt = this.add.text(W / 2, pY, 'Nadie llama a la puerta.', {
        font: `28px ${PX}`, fill: '#9a9a9a',
      }).setOrigin(0.5);
      this.locUI.add([panel, txt]);
      return;
    }

    // Visitante esperando, puerta cerrada — primer estado
    if (!this.doorOpened) {
      const panel = this.add.rectangle(W / 2, pY, PANEL_W, PANEL_H, 0x000000, 0.95)
        .setStrokeStyle(2, 0x888888);
      const knock = this.add.text(W / 2, pY - 22, 'Alguien llama a la puerta.', {
        font: `24px ${PX}`, fill: '#bbbbbb',
      }).setOrigin(0.5);
      const openItems = this.makeBtn(W / 2, pY + 26, 'Abrir la puerta', () => this.openDoor());
      this.locUI.add([panel, knock, ...openItems]);
      return;
    }

    // Puerta abierta — mostrar sprite e info del visitante
    // El pie se ancla al fondo de la pantalla para que el modal tape la parte inferior
    const maxSpriteH = Math.min(640, this.H * 0.91);

    if (this.textures.exists(visitor.sprite)) {
      const charSprite = this.add.image(W / 2, this.H, visitor.sprite)
        .setOrigin(0.5, 0.9);
      charSprite.setScale(maxSpriteH / charSprite.height);
      this.locUI.add(charSprite); // añadido ANTES del panel → queda detrás
    }

    const panel = this.add.rectangle(W / 2, pY, PANEL_W, PANEL_H, 0x000000, 0.95)
      .setStrokeStyle(2, 0xffffff);

    const nameLabel = this.add.text(W / 2, pY - 50, visitor.name, {
      font: `26px ${PX}`, fill: '#ffffff',
    }).setOrigin(0.5);

    const quote = this.add.text(W / 2, pY - 18, `"${visitor.arrivalText}"`, {
      font: `20px ${PX}`, fill: '#aaaaaa',
      wordWrap: { width: 860 }, align: 'center', lineSpacing: 2,
    }).setOrigin(0.5);

    const tell = this.add.text(W / 2, pY + 14, visitor.tell, {
      font: `16px ${PX}`, fill: '#5fa55f',
    }).setOrigin(0.5);

    const [letInBg, letInTxt] = this.makeBtn(W / 2 - 220, pY + 50, 'Dejar entrar',
      () => this.letIn(), 0x1f9d2f);
    letInBg.setStrokeStyle(3, 0x33d24a);

    const [rejectBg, rejectTxt] = this.makeBtn(W / 2 + 220, pY + 50, 'Rechazar',
      () => this.rejectVisitor(), 0xb02525);
    rejectBg.setStrokeStyle(3, 0xe83b3b);

    this.locUI.add([panel, nameLabel, quote, tell, letInBg, letInTxt, rejectBg, rejectTxt]);
  }

  openDoor() {
    this.doorOpened = true;
    this.bg.setTexture('bg_puerta_abierta');
    if (this.cache.audio.exists('aud_abrir')) this.sound.play('aud_abrir', { volume: 0.7 });
    this.locUI.removeAll(true);
    this.buildEntrada();
    this.playVoice(GameState.pendingVisitor);
  }

  letIn() {
    const visitor = GameState.pendingVisitor;
    if (!visitor) return;
    this.stopVoice();

    const added = GameState.addPerson(visitor);
    GameState.pendingVisitor = null;
    GameState.visitorsHandled++;
    GameState.consecutiveRejections = 0; // admitir a alguien calma a los doppelgangers
    this.doorOpened = false;

    this.bg.setTexture('bg_puerta_cerrada');
    this.locUI.removeAll(true);

    if (!added) {
      this.showFloatingMsg('La casa ya está llena.', '#aaaaaa');
    }
    this.time.delayedCall(2200, () => this.checkNightProgress());
  }

  rejectVisitor() {
    const visitor = GameState.pendingVisitor;
    if (!visitor) return;
    this.stopVoice();

    GameState.pendingVisitor = null;
    GameState.visitorsHandled++;
    GameState.consecutiveRejections++;
    this.doorOpened = false;

    this.bg.setTexture('bg_puerta_cerrada');
    this.locUI.removeAll(true);

    const { W } = this;
    const pY = this.panelY();

    const panel = this.add.rectangle(W / 2, pY, PANEL_W, PANEL_H, 0x000000, 0.93)
      .setStrokeStyle(2, 0x888888);
    const quote = this.add.text(W / 2, pY, `"${visitor.rejectText}"`, {
      font: `22px ${PX}`, fill: '#aaaaaa',
      wordWrap: { width: 840 }, align: 'center', lineSpacing: 6,
    }).setOrigin(0.5);
    this.locUI.add([panel, quote]);

    this.time.delayedCall(3000, () => {
      this.locUI.removeAll(true);
      // Con 2+ rechazos seguidos, los doppelgangers afuera se alborotan
      if (GameState.consecutiveRejections >= 2) {
        this.showFloatingMsg(
          'Los doppelgangers afuera se están alborotando.\nAsomarte a la ventana ahora es peligroso.',
          '#cc6644',
        );
      }
      this.checkNightProgress();
    });
  }

  // ─── Sala ───────────────────────────────────────────────────────────────────

  buildSala() {
    const { W, H } = this;

    if (GameState.inside.length === 0) {
      const pY = this.panelY();
      const panel = this.add.rectangle(W / 2, pY, PANEL_W, PANEL_H, 0x000000, 0.9)
        .setStrokeStyle(2, 0x666666);
      const txt = this.add.text(W / 2, pY, 'La sala está vacía.', {
        font: `28px ${PX}`, fill: '#9a9a9a',
      }).setOrigin(0.5);
      this.locUI.add([panel, txt]);
      return;
    }

    const title = this.add.text(W / 2, 14, 'PERSONAS EN LA SALA  —  haz clic en un personaje para expulsarlo', {
      font: `18px ${PX}`, fill: '#888888',
    }).setOrigin(0.5, 0);
    this.locUI.add(title);

    const count = GameState.inside.length;
    // Bajar el sprite: los pies quedan ~40px dentro del panel para verse más integrados
    const spriteBottom = H - PANEL_H + 80;
    const maxSpriteH = Math.min(500, spriteBottom - 40);
    const hasEvent = !!this.activeSalaEvent;

    // Posiciones X alineadas con las 4 sillas del fondo
    const chairX = [
      Math.round(W * 0.328),
      Math.round(W * 0.480),
      Math.round(W * 0.633),
      Math.round(W * 0.785),
    ];
    const personPositions = (
      count === 1 ? [Math.round(W / 2)] :
      count === 2 ? [chairX[1], chairX[2]] :
      count === 3 ? [chairX[0], chairX[1], chairX[2]] :
                    chairX
    );

    GameState.inside.forEach((person, i) => {
      const x = personPositions[i];

      if (this.textures.exists(person.sprite)) {
        // Origen (0.5, 1) ancla el pie del sprite en spriteBottom
        const sprite = this.add.image(x, spriteBottom, person.sprite)
          .setOrigin(0.5, 1)
          .setDepth(2);
        sprite.setScale(maxSpriteH / sprite.height);

        if (!hasEvent) {
          sprite.setInteractive({ useHandCursor: true });
          sprite.on('pointerover', () => sprite.setTint(0xff8888));
          sprite.on('pointerout', () => sprite.clearTint());
          sprite.on('pointerdown', () => this.showExpelPrompt(person));
        }
        this.locUI.add(sprite);
      }

      // Nombre encima del sprite (parte superior)
      const nameTopY = spriteBottom - maxSpriteH - 4;
      const nameTxt = this.add.text(x, Math.max(36, nameTopY), person.name, {
        font: `20px ${PX}`, fill: '#ffffff',
      }).setOrigin(0.5, 1).setDepth(3);

      this.locUI.add(nameTxt);
    });

    if (hasEvent) {
      this.buildSalaEventOverlay();
    }
  }

  showExpelPrompt(person) {
    const sameClicked = this.expelPromptPersonId === person.instanceId;

    if (this.expelPrompt) {
      this.expelPrompt.forEach((o) => o.destroy());
      this.expelPrompt = null;
      this.expelPromptPersonId = null;
    }

    if (sameClicked) return;

    // Diálogo del personaje al interactuar con él
    this.playVoice(person);

    const { W } = this;
    const pY = this.panelY();

    const panel = this.add.rectangle(W / 2, pY, PANEL_W, PANEL_H, 0x0d0000, 0.98)
      .setStrokeStyle(2, 0xcc2222).setDepth(10);

    const nameTxt = this.add.text(W / 2, pY - 44, person.name, {
      font: `24px ${PX}`, fill: '#cc4444',
    }).setOrigin(0.5).setDepth(11);

    const prompt = this.add.text(W / 2, pY - 16, '¿Expulsar de la casa?', {
      font: `20px ${PX}`, fill: '#aaaaaa',
    }).setOrigin(0.5).setDepth(11);

    const [expelBg, expelTxt] = this.makeBtn(W / 2 - 160, pY + 38, 'Expulsar', () => {
      this.expelPrompt = null;
      this.expelPromptPersonId = null;
      this.expelPerson(person.instanceId);
    });
    expelBg.setDepth(11); expelTxt.setDepth(12);

    const [cancelBg, cancelTxt] = this.makeBtn(W / 2 + 160, pY + 38, 'Cancelar', () => {
      this.expelPrompt.forEach((o) => o.destroy());
      this.expelPrompt = null;
      this.expelPromptPersonId = null;
    });
    cancelBg.setDepth(11); cancelTxt.setDepth(12);

    this.expelPromptPersonId = person.instanceId;
    this.expelPrompt = [panel, nameTxt, prompt, expelBg, expelTxt, cancelBg, cancelTxt];
    this.locUI.add(this.expelPrompt);
  }

  buildSalaEventOverlay() {
    const { W } = this;
    const pY = this.panelY();
    const event = this.activeSalaEvent;
    const persons = this.eventPersons;

    const overlay = this.add.rectangle(W / 2, pY, W - 16, PANEL_H, 0x000000, 0.97)
      .setStrokeStyle(2, 0xffffff);
    this.locUI.add(overlay);

    // Líneas de diálogo (parte superior del panel)
    let lineY = pY - 50;
    event.lines.forEach((line) => {
      const person = persons[line.personIndex] || persons[0];
      if (!person) return;
      const txt = this.add.text(30, lineY, `${person.name}: "${line.text}"`, {
        font: `20px ${PX}`, fill: '#cccccc',
        wordWrap: { width: W - 60 },
      });
      this.locUI.add(txt);
      lineY += 28;
    });

    // Botones (parte inferior del panel)
    const totalBtns = event.actions.length;
    const btnSpacing = (W - 60) / totalBtns;
    event.actions.forEach((action, i) => {
      const target = action.targetIndex !== null ? persons[action.targetIndex] : null;
      const btnX = 30 + btnSpacing * i + btnSpacing / 2;
      const items = this.makeBtn(btnX, pY + 46, action.label, () => this.resolveEvent(action, target));
      this.locUI.add(items);
    });
  }

  resolveEvent(action, target) {
    const afterText = action.afterText || null;
    this.activeSalaEvent = null;
    this.eventPersons = [];

    if (target) {
      this.expelPerson(target.instanceId, afterText);
    } else {
      if (afterText) this.showFloatingMsg(`"${afterText}"`);
      this.time.delayedCall(2200, () => this.navigateTo(LOC.SALA));
    }
  }

  // ─── Escaleras ──────────────────────────────────────────────────────────────

  buildEscaleras() {
    const { W } = this;
    const pY = this.panelY();

    const panel = this.add.rectangle(W / 2, pY, PANEL_W, PANEL_H, 0x000000, 0.93)
      .setStrokeStyle(2, 0x888888);
    const txt = this.add.text(W / 2, pY - 32, 'Las escaleras conducen al piso de arriba.', {
      font: `22px ${PX}`, fill: '#bbbbbb',
    }).setOrigin(0.5);
    const upItems = this.makeBtn(W / 2, pY + 28, 'Subir al cuarto', () => this.navigateTo(LOC.CUARTO));

    this.locUI.add([panel, txt, ...upItems]);
  }

  // ─── Cuarto ─────────────────────────────────────────────────────────────────

  buildCuarto() {
    const { W } = this;
    const pY = this.panelY();

    const panel = this.add.rectangle(W / 2, pY, PANEL_W, PANEL_H, 0x000000, 0.93)
      .setStrokeStyle(2, GameState.canSleep ? 0xffffff : 0x555555);

    if (GameState.canSleep) {
      const txt = this.add.text(W / 2, pY, 'Ir a dormir', {
        font: `30px ${PX}`, fill: '#ffffff',
      }).setOrigin(0.5);

      panel.setInteractive({ useHandCursor: true });
      this.tweens.add({ targets: [panel, txt], alpha: 0.5, duration: 900, yoyo: true, repeat: -1 });

      panel.on('pointerover',  () => { panel.setFillStyle(0xffffff); txt.setStyle({ fill: '#000000' }); });
      panel.on('pointerout',   () => { panel.setFillStyle(0x000000); txt.setStyle({ fill: '#ffffff' }); });
      panel.on('pointerdown',  () => this.goToSleep());

      this.locUI.add([panel, txt]);
    } else {
      const txt = this.add.text(W / 2, pY, 'Aún no es momento de dormir.', {
        font: `22px ${PX}`, fill: '#8a8a8a',
      }).setOrigin(0.5);
      this.locUI.add([panel, txt]);
    }

    // Botón para volver a bajar a las escaleras
    const bajarItems = this.makeBtn(W / 2, pY - PANEL_H / 2 - 38, 'Bajar a las escaleras',
      () => this.navigateTo(LOC.ESCALERAS));
    this.locUI.add(bajarItems);
  }

  // ─── Ventana ────────────────────────────────────────────────────────────────

  buildVentana() {
    const { W } = this;
    const pY = this.panelY();

    const lines = [
      'La oscuridad afuera es total.',
      'Se escuchan sonidos lejanos.',
      'Algo se mueve entre las sombras.',
      'Las calles están vacías.\nO eso parece.',
      'No puedes distinguir\nsi es el viento o algo más.',
    ];
    const line = lines[Math.floor(Math.random() * lines.length)];

    const panel = this.add.rectangle(W / 2, pY, PANEL_W, PANEL_H, 0x000000, 0.9)
      .setStrokeStyle(2, 0x666666);
    const txt = this.add.text(W / 2, pY, line, {
      font: `22px ${PX}`, fill: '#9a9a9a', align: 'center', lineSpacing: 6,
    }).setOrigin(0.5);
    this.locUI.add([panel, txt]);

    this.scheduleVentanaScare();
  }

  // Mientras observas la ventana, a ratos aparece algo y luego desaparece
  scheduleVentanaScare() {
    const delay = Phaser.Math.Between(4000, 9000);
    this.ventanaTimer = this.time.delayedCall(delay, () => {
      if (this.currentLocation !== LOC.VENTANA) return;

      // Doppelgangers alborotados (2+ rechazos seguidos): el susto puede ser un screamer mortal
      if (GameState.consecutiveRejections >= 2 && Math.random() < 0.45) {
        this.ventanaTimer = null;
        this.stopVoice();
        const char = CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)];
        playScreamer(this, char);
        return;
      }

      const variant = Math.random() < 0.5 ? 'bg_ventana_bicho' : 'bg_ventana_cucha';
      if (this.textures.exists(variant)) this.bg.setTexture(variant);

      this.ventanaTimer = this.time.delayedCall(Phaser.Math.Between(700, 1500), () => {
        if (this.currentLocation !== LOC.VENTANA) return;
        this.bg.setTexture('bg_ventana');
        this.scheduleVentanaScare();
      });
    });
  }

  // ─── Night cycle ─────────────────────────────────────────────────────────────

  scheduleNextVisitor() {
    if (GameState.visitorsHandled >= GameState.requiredVisitors) return;
    if (GameState.pendingVisitor) return;

    const char = GameState.nightVisitors[GameState.visitorsHandled];
    if (!char) return;

    const delay = Phaser.Math.Between(5000, 10000);
    this.time.delayedCall(delay, () => this.visitorArrives(char));
  }

  visitorArrives(char) {
    if (GameState.visitorsHandled >= GameState.requiredVisitors) return;

    GameState.pendingVisitor = char;
    this.doorOpened = false;

    if (this.cache.audio.exists('aud_tocar')) this.sound.play('aud_tocar', { volume: 0.7 });
    if (this.currentLocation === LOC.ENTRADA) this.navigateTo(LOC.ENTRADA);

    const msg = DOOR_MSGS[Math.floor(Math.random() * DOOR_MSGS.length)];
    this.notif.show({ message: msg, options: [] });
  }

  checkNightProgress() {
    if (GameState.visitorsHandled < GameState.requiredVisitors) {
      this.scheduleNextVisitor();
      return;
    }

    if (!GameState.canSleep) {
      GameState.canSleep = true;
      if (this.currentLocation === LOC.CUARTO) this.navigateTo(LOC.CUARTO);

      const msg = SLEEP_MSGS[Math.floor(Math.random() * SLEEP_MSGS.length)];
      this.time.delayedCall(2000, () => {
        this.notif.show({
          message: msg,
          options: [{ label: 'Ir a la habitacion', action: () => this.navigateTo(LOC.CUARTO) }],
        });
      });

      if (GameState.inside.length >= 1) this.scheduleSalaEvent();
      this.scheduleWindowNotif();
    }
  }

  scheduleSalaEvent() {
    const delay = Phaser.Math.Between(10000, 20000);
    this.time.delayedCall(delay, () => {
      if (!GameState.canSleep || GameState.inside.length < 1) return;

      const available = SALA_EVENTS.filter(
        (e) => !this.usedEventIds.includes(e.id) && GameState.inside.length >= e.minPersons,
      );
      if (available.length === 0) return;

      const event = available[Math.floor(Math.random() * available.length)];
      this.usedEventIds.push(event.id);
      this.triggerSalaEvent(event);
    });
  }

  triggerSalaEvent(event) {
    const shuffled = [...GameState.inside].sort(() => Math.random() - 0.5);
    this.eventPersons = shuffled.slice(0, 2);
    this.activeSalaEvent = event;

    const msg = SALA_NOISE_MSGS[Math.floor(Math.random() * SALA_NOISE_MSGS.length)];
    this.notif.show({
      message: msg,
      options: [
        { label: 'Ir a la sala', action: () => this.navigateTo(LOC.SALA) },
        { label: 'Ignorar',      action: () => { this.activeSalaEvent = null; this.eventPersons = []; } },
      ],
    });
  }

  scheduleWindowNotif() {
    const delay = Phaser.Math.Between(15000, 30000);
    this.time.delayedCall(delay, () => {
      if (!GameState.canSleep) return;
      const msg = WINDOW_MSGS[Math.floor(Math.random() * WINDOW_MSGS.length)];
      this.notif.show({
        message: msg,
        options: [{ label: 'Mirar por la ventana', action: () => this.navigateTo(LOC.VENTANA) }],
      });
    });
  }

  // ─── Acciones ────────────────────────────────────────────────────────────────

  expelPerson(instanceId, afterText) {
    const person = GameState.inside.find((p) => p.instanceId === instanceId);
    if (!person) return;

    GameState.removePerson(instanceId);
    this.activeSalaEvent = null;
    this.eventPersons = [];

    const response = afterText || person.expelText;
    this.showFloatingMsg(`"${response}"`);

    this.time.delayedCall(2500, () => {
      this.navigateTo(LOC.SALA);
      this.checkGameOver();
    });
  }

  goToSleep() {
    if (!GameState.canSleep) return;
    this.stopVoice();
    this.notif.dismiss();
    this.cameras.main.fadeOut(500, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Sleep'));
  }

  checkGameOver() {
    // Toda derrota se presenta como screamer antes de la pantalla final
    if (!GameState.checkGameOver()) return;
    this.stopVoice();
    playScreamer(this);
  }

  // ─── Helpers ─────────────────────────────────────────────────────────────────

  showNightResult(result) {
    let msg = '';
    if (result.killed) msg = `${result.killed.name} no amaneció.`;
    else if (result.left) msg = `${result.left.name} se fue durante la noche.`;

    if (!msg) {
      this.time.delayedCall(1500, () => this.scheduleNextVisitor());
      return;
    }

    this.showFloatingMsg(msg, '#aaaaaa');
    this.time.delayedCall(3200, () => this.scheduleNextVisitor());
  }

  showFloatingMsg(text, color = '#aaaaaa') {
    const { W, H } = this;
    const panelH = 80;
    const panelY = H / 2 - 60;

    const bg = this.add.rectangle(W / 2, panelY, 820, panelH, 0x000000, 0.93)
      .setStrokeStyle(2, 0x777777).setDepth(15);
    const txt = this.add.text(W / 2, panelY, text, {
      font: `22px ${PX}`, fill: color,
      wordWrap: { width: 760 }, align: 'center', lineSpacing: 6,
    }).setOrigin(0.5).setDepth(16);

    this.time.delayedCall(2600, () => { bg.destroy(); txt.destroy(); });
  }

  // ─── Audio ───────────────────────────────────────────────────────────────────

  // Pasos aleatorios mientras NO estás en la sala
  schedulePasos() {
    const delay = Phaser.Math.Between(7000, 16000);
    this.time.delayedCall(delay, () => {
      if (this.currentLocation !== LOC.SALA && this.cache.audio.exists('aud_pasos')) {
        this.sound.play('aud_pasos', { volume: 0.45 });
      }
      this.schedulePasos();
    });
  }

  // Reproduce el diálogo de voz del personaje (interrumpe el anterior)
  playVoice(person) {
    this.stopVoice();
    if (!person || !person.voice || !this.cache.audio.exists(person.voice)) return;
    this.currentVoice = this.sound.add(person.voice, { volume: 0.9 });
    this.currentVoice.play();
  }

  stopVoice() {
    if (this.currentVoice) {
      this.currentVoice.stop();
      this.currentVoice.destroy();
      this.currentVoice = null;
    }
  }
}

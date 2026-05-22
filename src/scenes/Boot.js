import Phaser from 'phaser';

export default class Boot extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    const { width, height } = this.cameras.main;

    // Barra de progreso
    const box = this.add.rectangle(width / 2, height / 2, 320, 50, 0x111111);
    const bar = this.add.rectangle(width / 2 - 150, height / 2, 0, 30, 0xcc0000).setOrigin(0, 0.5);
    this.add.text(width / 2, height / 2 - 44, 'Cargando…', {
      font: '18px monospace', fill: '#555555',
    }).setOrigin(0.5);

    this.load.on('progress', (v) => { bar.width = 300 * v; });

    // ─── Fondos de habitaciones (public/imagenes/habitaciones/) ───
    this.load.image('bg_cuarto',         'imagenes/habitaciones/cuarto/cuarto remaster.png');
    this.load.image('bg_cama',           'imagenes/habitaciones/cuarto/Cuarto a dormir remaster.png');
    this.load.image('bg_sala',           'imagenes/habitaciones/sala/sala remaster.png');
    this.load.image('bg_sala_m',         'imagenes/habitaciones/sala/sala vuelta m remaster.png');
    this.load.image('bg_puerta_cerrada', 'imagenes/habitaciones/entrada/puerta cerrada remaster.png');
    this.load.image('bg_puerta_abierta', 'imagenes/habitaciones/entrada/puerta abierta remaster.png');
    this.load.image('bg_escaleras',      'imagenes/habitaciones/escaleras/escaleras remaster.png');
    this.load.image('bg_ventana',        'imagenes/habitaciones/ventana/ventana remaster.png');
    this.load.image('bg_ventana_cucha',  'imagenes/habitaciones/ventana/ventana cucha remaster.png');
    this.load.image('bg_ventana_bicho',  'imagenes/habitaciones/ventana/ventana con bicho remaster.png');

    // ─── Fondos de inicio (public/imagenes/) ───
    this.load.image('bg_menu',    'imagenes/casa desde arriba remaster.png');
    this.load.image('bg_splash1', 'imagenes/casa desde arriba remaster.png');
    this.load.image('bg_splash2', 'imagenes/casa remaster.png');

    // ─── Sprites de personajes (public/imagenes/personajes/) ───
    this.load.image('char_doctor',  'imagenes/personajes/doctor remaster.png');
    this.load.image('char_senor',   'imagenes/personajes/señor remaster.png');
    this.load.image('char_senora',  'imagenes/personajes/señora remaster.png');
    this.load.image('char_nino',    'imagenes/personajes/niño remaster.png');
    this.load.image('char_viejita', 'imagenes/personajes/viejita remaster.png');

    // ─── Imágenes de screamer (public/imagenes/screamer/) ───
    this.load.image('scream_doctor',  'imagenes/screamer/jump scare medico.png');
    this.load.image('scream_senor',   'imagenes/screamer/jump scare señor pero blanco porque william jode.png');
    this.load.image('scream_nino',    'imagenes/screamer/jump scare niño pero blanco porque william jode.png');
    this.load.image('scream_viejita', 'imagenes/screamer/jump scare viejita pero blanco porque william jode.png');

    // ─── Audio (public/audio/) ───
    this.load.audio('aud_bgm',      'audio/Fondo Loop.wav');
    this.load.audio('aud_pasos',    'audio/pasos.mp3');
    this.load.audio('aud_tocar',    'audio/tocarPuerta.mp3');
    this.load.audio('aud_abrir',    'audio/AbrirPuerta.mp3');
    this.load.audio('aud_screamer', 'audio/screamer.wav');
    this.load.audio('dlg_hombre',   'audio/dialogos/hombre largo.wav');
    this.load.audio('dlg_mujer',    'audio/dialogos/mujer largo.wav');
    this.load.audio('dlg_nino',     'audio/dialogos/niño largo.wav');
  }

  create() {
    // Música de fondo: siempre, bajito y en loop. Boot corre una sola vez.
    if (!this.registry.get('bgmStarted')) {
      this.registry.set('bgmStarted', true);
      this.sound.play('aud_bgm', { loop: true, volume: 0.32 });
    }

    document.fonts.ready.then(() => {
      this.scene.start('Splash');
    });
  }
}

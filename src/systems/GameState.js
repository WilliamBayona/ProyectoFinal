import { pickNightVisitors } from '../data/characters.js';

const GameState = {
  night: 1,
  maxNights: 7,

  // Personas actualmente en la sala: { id, name, isDoppelganger, instanceId, behavior, expelText }
  inside: [],
  maxInside: 4,

  // Visitante esperando en la puerta (null si no hay nadie)
  pendingVisitor: null,

  // Visitantes programados para esta noche
  nightVisitors: [],
  visitorsHandled: 0,
  requiredVisitors: 2,

  // El jugador puede ir a dormir cuando ya recibió los 2 visitantes
  canSleep: false,

  // La sala pasa a su versión "ensangrentada" tras la primera muerte
  salaBloodied: false,

  // Rechazos consecutivos: con 2+ alborota a los doppelgangers y la ventana se vuelve mortal.
  // Solo se reinicia al dejar entrar a alguien; persiste entre noches.
  consecutiveRejections: 0,

  reset() {
    this.night = 1;
    this.inside = [];
    this.pendingVisitor = null;
    this.nightVisitors = [];
    this.visitorsHandled = 0;
    this.canSleep = false;
    this.salaBloodied = false;
    this.consecutiveRejections = 0;
  },

  prepareNight() {
    this.visitorsHandled = 0;
    this.canSleep = false;
    this.pendingVisitor = null;

    const insideIds = this.inside.map((p) => p.id);
    this.nightVisitors = pickNightVisitors(insideIds, this.requiredVisitors);
  },

  addPerson(visitorConfig) {
    if (this.inside.length >= this.maxInside) return false;
    this.inside.push({
      ...visitorConfig,
      instanceId: `${visitorConfig.id}_${Date.now()}`,
    });
    return true;
  },

  removePerson(instanceId) {
    this.inside = this.inside.filter((p) => p.instanceId !== instanceId);
  },

  getDoppelgangerCount() {
    return this.inside.filter((p) => p.isDoppelganger).length;
  },

  // Probabilidad de screamer: 15% base + 15% por cada espacio vacío (max 4 personas)
  getScreamerChance() {
    const dopps = this.getDoppelgangerCount();
    if (dopps === 0) return 0;
    const missing = this.maxInside - this.inside.length;
    return Math.min(0.9, 0.15 + missing * 0.15);
  },

  // Se llama al despertar. Devuelve { killed?, left? } con la persona afectada.
  processNight() {
    const result = {};

    const dopps = this.inside.filter((p) => p.isDoppelganger);
    const humans = this.inside.filter((p) => !p.isDoppelganger);

    // Doppelganger puede matar a alguien
    if (dopps.length > 0 && humans.length > 0 && Math.random() < 0.35) {
      const idx = Math.floor(Math.random() * humans.length);
      const victim = humans[idx];
      this.removePerson(victim.instanceId);
      result.killed = victim;
      this.salaBloodied = true;
      return result;
    }

    // Persona real puede irse aleatoriamente
    if (this.inside.length > 0 && Math.random() < 0.18) {
      const idx = Math.floor(Math.random() * this.inside.length);
      const leaver = this.inside[idx];
      this.removePerson(leaver.instanceId);
      result.left = leaver;
    }

    return result;
  },

  // Retorna 'overrun' si hay condición de game over, null si todo bien.
  checkGameOver() {
    if (this.getDoppelgangerCount() >= 3) return 'overrun';
    const onlyDopps =
      this.inside.length > 0 && this.inside.every((p) => p.isDoppelganger);
    if (onlyDopps) return 'overrun';
    return null;
  },

  getEnding() {
    if (this.inside.every((p) => !p.isDoppelganger)) return 'survived_clean';
    return 'survived_infected';
  },
};

export default GameState;

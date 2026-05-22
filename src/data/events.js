// Eventos aleatorios que ocurren en la sala cuando hay al menos 2 personas adentro.
// personIndex 0 y 1 hacen referencia a dos personas aleatorias de GameState.inside.
// actions.targetIndex: índice de persona a expulsar (null = no expulsar).
export const SALA_EVENTS = [
  {
    id: 'discusion',
    notification: 'Escuchas una discusión en la sala de espera.',
    minPersons: 2,
    lines: [
      { personIndex: 0, text: 'Ese tipo lleva mirándome raro desde hace rato…' },
      { personIndex: 1, text: '¿Qué? Yo no hice nada.' },
    ],
    actions: [
      { label: 'Expulsar al primero', targetIndex: 0 },
      { label: 'Expulsar al segundo', targetIndex: 1 },
      { label: 'No expulsar a nadie', targetIndex: null },
    ],
  },
  {
    id: 'presencia',
    notification: 'Algo se siente extraño en la sala.',
    minPersons: 2,
    lines: [
      { personIndex: 0, text: '…Juraría que alguien estaba parado aquí hace un segundo.' },
      { personIndex: 1, text: 'No había nadie.' },
    ],
    actions: [
      { label: 'Expulsar al sospechoso', targetIndex: 1 },
      { label: 'Mantenerlos dentro', targetIndex: null },
    ],
  },
  {
    id: 'luces',
    notification: 'Escuchas movimientos extraños provenientes de la sala.',
    minPersons: 2,
    lines: [
      { personIndex: 0, text: '¿Por qué las luces siguen apagándose?' },
      { personIndex: 1, text: '…Porque algo está caminando aquí.' },
    ],
    actions: [
      { label: 'Expulsar al segundo', targetIndex: 1 },
      { label: 'No hacer nada', targetIndex: null },
    ],
  },
  {
    id: 'miedo',
    notification: 'Notas comportamientos inusuales en uno de los visitantes.',
    minPersons: 1,
    lines: [
      { personIndex: 0, text: 'Todos aquí actúan como si tuvieran miedo de mí.' },
    ],
    actions: [
      { label: 'Expulsarlo', targetIndex: 0, afterText: 'Vas a arrepentirte de eso.' },
      { label: 'Dejarlo quedarse', targetIndex: null, afterText: '…Buena decisión.' },
    ],
  },
  {
    id: 'monologue',
    notification: 'Alguien en la sala parece estar hablando solo.',
    minPersons: 1,
    lines: [
      { personIndex: 0, text: 'No… no… ellos no deberían entrar…' },
    ],
    actions: [
      { label: 'Expulsarlo', targetIndex: 0, afterText: '¡No entiendes lo que viene!' },
      { label: 'Calmarlo', targetIndex: null, afterText: '…Gracias.' },
      { label: 'No intervenir', targetIndex: null, afterText: null },
    ],
  },
];

// Cada plantilla de personaje puede aparecer como real o doppelganger.
// GameState.prepareNight() clona estas plantillas y asigna isDoppelganger.
export const CHARACTERS = [
  {
    id: 'doctor',
    sprite: 'char_doctor',
    screamer: 'scream_doctor',
    voice: 'dlg_hombre',
    name: 'Doctor Cansado',
    arrivalText: 'Por favor… déjame entrar. Llevo horas caminando y no queda nadie vivo afuera.',
    rejectText: 'Entonces no abras la puerta cuando escuches gritos esta noche.',
    expelText: 'Cometes un error… ellos ya están aquí.',

    // Pista visible en la puerta (al llegar)
    realTell: 'Sus manos tiemblan. Tiene suciedad en los zapatos.',
    doppelTell: 'Sus manos están perfectamente limpias. Sonríe levemente.',

    // Comportamiento visible en la sala
    realBehavior: 'Se sienta en silencio. Parece agotado.',
    doppelBehavior: 'Mira hacia la puerta con demasiada frecuencia.',
  },
  {
    id: 'mujer',
    sprite: 'char_senora',
    screamer: null,
    voice: 'dlg_mujer',
    name: 'Mujer Alterada',
    arrivalText: '¡Rápido! Algo venía detrás de mí. Lo vi cambiar de rostro.',
    rejectText: '¡¿Qué clase de persona eres?!',
    expelText: 'No entiendes nada… ¡te van a encontrar igual!',

    realTell: 'Le tiembla la voz. Tiene el cabello revuelto.',
    doppelTell: 'Sus movimientos son demasiado fluidos para alguien asustado.',

    realBehavior: 'Está nerviosa. No para de mirar la ventana.',
    doppelBehavior: 'Lleva varios minutos sin parpadear.',
  },
  {
    id: 'nino',
    sprite: 'char_nino',
    screamer: 'scream_nino',
    voice: 'dlg_nino',
    name: 'Niño Extraño',
    arrivalText: '…Mi mamá desapareció.',
    rejectText: '…Ella también cerró la puerta.',
    expelText: '¿Por qué todos me miran así?',

    realTell: 'Está llorando. Sus ojos están enrojecidos.',
    doppelTell: 'No llora, pero actúa como si lo hiciera.',

    realBehavior: 'Está callado y triste. Mira el suelo.',
    doppelBehavior: 'Sonríe aunque está llorando.',
  },
  {
    id: 'hombre',
    sprite: 'char_senor',
    screamer: 'scream_senor',
    voice: 'dlg_hombre',
    name: 'Hombre Sospechoso',
    arrivalText: 'Sé cómo funcionan esas cosas. Si me dejas entrar, puedo ayudarte.',
    rejectText: 'Perfecto. Entonces aprende solo.',
    expelText: 'Cuando empiecen los ruidos, no vengas a buscarme.',

    realTell: 'Mira por encima del hombro con frecuencia.',
    doppelTell: 'Hace contacto visual durante demasiado tiempo.',

    realBehavior: 'Observa a los demás con cautela.',
    doppelBehavior: 'Su sombra no se mueve cuando él lo hace.',
  },
  {
    id: 'anciana',
    sprite: 'char_viejita',
    screamer: 'scream_viejita',
    voice: 'dlg_mujer',
    name: 'Anciana Silenciosa',
    arrivalText: 'He visto demasiadas noches como esta…',
    rejectText: 'Algunos destinos no pueden evitarse.',
    expelText: '…Ya no queda mucho tiempo.',

    realTell: 'Camina despacio. Sus manos están frías.',
    doppelTell: 'Se mueve con una agilidad extraña para su edad.',

    realBehavior: 'Se mueve lentamente. Parece cansada.',
    doppelBehavior: 'Repite las últimas palabras de los demás en voz baja.',
  },
];

// Selecciona n personajes para la noche, asignando isDoppelganger al azar.
// Excluye los que ya están adentro (por id base).
export function pickNightVisitors(insideIds, n = 2) {
  const available = CHARACTERS.filter((c) => !insideIds.includes(c.id));
  const pool = available.length >= n ? available : CHARACTERS;

  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, n).map((c) => {
    const isDoppelganger = Math.random() < 0.45;
    return {
      ...c,
      isDoppelganger,
      tell: isDoppelganger ? c.doppelTell : c.realTell,
      behavior: isDoppelganger ? c.doppelBehavior : c.realBehavior,
    };
  });
}

// Mapa de la casa. Cada cuarto tiene conexiones a los cuartos adyacentes.
// background: clave del asset cargado en Boot.js
// hasDoor: true si en este cuarto aparece la puerta principal (donde llaman)
// placeholderColor: color mientras no hay asset cargado
export const ROOMS = {
  entrada: {
    id: 'entrada',
    name: 'Entrada',
    background: 'room_entrada',
    placeholderColor: 0x1a1008,
    hasDoor: true,
    connections: { right: 'sala' },
  },
  sala: {
    id: 'sala',
    name: 'Sala',
    background: 'room_sala',
    placeholderColor: 0x080d1a,
    hasDoor: false,
    connections: { left: 'entrada', right: 'cocina' },
  },
  cocina: {
    id: 'cocina',
    name: 'Cocina',
    background: 'room_cocina',
    placeholderColor: 0x0d1a08,
    hasDoor: false,
    connections: { left: 'sala', right: 'pasillo' },
  },
  pasillo: {
    id: 'pasillo',
    name: 'Pasillo',
    background: 'room_pasillo',
    placeholderColor: 0x1a0808,
    hasDoor: false,
    connections: { left: 'cocina' },
  },
};

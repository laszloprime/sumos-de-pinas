// Al hacer clic en el icono de la barra, abre el juego en una pestaña nueva.
// 'browser' en Safari/Firefox, 'chrome' en Chrome: se usa el que exista.
const api = (typeof browser !== 'undefined') ? browser : chrome;
const GAME_URL = api.runtime.getURL('game.html');

api.action.onClicked.addListener(() => {
  api.tabs.create({ url: GAME_URL });
});

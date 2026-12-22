// Runs before the game. The presentation pages open it as ?lang=es: the game follows the language of
// the browser, so that is what is changed.
const asked = new URLSearchParams(location.search).get("lang");
if (["en", "es", "fr", "de", "it", "pt"].includes(asked)) {
    Object.defineProperty(navigator, "language", { value: asked });
    Object.defineProperty(navigator, "languages", { value: [asked] });
    document.documentElement.lang = asked;
} else {
    document.documentElement.lang = navigator.language;
}

// The game needs a recent browser (WebAssembly with garbage collection). Without it, or if the
// download breaks, starting fails: say so instead of loading for ever.
const failed = {
    en: "The game could not start. Reload the page or try an up-to-date browser.",
    es: "El juego no ha podido arrancar. Recarga la página o prueba con un navegador actualizado.",
    fr: "Le jeu n'a pas pu démarrer. Recharge la page ou essaie un navigateur à jour.",
    de: "Das Spiel konnte nicht starten. Lade die Seite neu oder nutze einen aktuellen Browser.",
    it: "Il gioco non è riuscito ad avviarsi. Ricarica la pagina o prova un browser aggiornato.",
    pt: "O jogo não conseguiu arrancar. Recarrega a página ou tenta um navegador atualizado.",
};
function sayFailed() {
    const loading = document.getElementById("loading");
    if (!loading) return;
    const text = document.createElement("p");
    text.textContent = failed[navigator.language.slice(0, 2)] || failed.en;
    loading.replaceChildren(text);
}
addEventListener("error", (event) => {
    // Also the script of the game not downloading, which does not bubble; other files may fail.
    if (event instanceof ErrorEvent || event.target.id === "engine") sayFailed();
}, true);
addEventListener("unhandledrejection", sayFailed);

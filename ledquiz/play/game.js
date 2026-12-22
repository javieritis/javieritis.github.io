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

// The browser can take the graphics away from a page: a driver error, seen when Chrome has just been
// opened on Android, or a page left in the background. The game cannot get them back and stays black,
// so the page loads again, once it is looked at. The same if it is refused them, which can last for a
// while after such an error. If that keeps happening, it says so.
const RESTARTS = "ledquiz_restarts";
function restart() {
    if (document.hidden) {
        document.addEventListener("visibilitychange", restart, { once: true });
        return;
    }
    let recent = [];
    try {
        recent = JSON.parse(sessionStorage.getItem(RESTARTS) || "[]").filter((it) => Date.now() - it < 60000);
        sessionStorage.setItem(RESTARTS, JSON.stringify([...recent, Date.now()]));
    } catch {
        recent = [0, 0, 0]; // Without a count it could load again for ever.
    }
    if (recent.length < 3) {
        location.reload();
        return;
    }
    if (!document.getElementById("loading")) {
        const loading = document.createElement("div");
        loading.id = "loading";
        document.body.append(loading);
    }
    sayFailed();
}
const getContext = HTMLCanvasElement.prototype.getContext;
const watched = new WeakSet();
let refused = false;
HTMLCanvasElement.prototype.getContext = function (...what) {
    if (!watched.has(this)) {
        watched.add(this);
        // The engine also tries canvases that are never shown.
        this.addEventListener("webglcontextlost", () => { if (this.isConnected) restart(); });
    }
    const context = getContext.apply(this, what);
    if (!context && what[0] === "webgl2" && !refused) {
        refused = true;
        setTimeout(restart, 2000);
    }
    return context;
};

addEventListener("error", (event) => {
    // Also the script of the game not downloading, which does not bubble; other files may fail.
    if (event instanceof ErrorEvent || event.target.id === "engine") sayFailed();
}, true);
addEventListener("unhandledrejection", sayFailed);

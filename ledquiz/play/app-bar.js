// On Android, a bar at the top that offers the app. Chrome's own install dialog opens from it when
// Chrome allows it (it needs a tap, and decides by itself when it is available); otherwise the
// button opens Google Play. On an iPhone there is nothing to do here: Safari draws Apple's own bar
// from the apple-itunes-app tag of the page.
(() => {
    const CLOSED = "ledquiz_app_bar_closed";
    const STORE = "https://play.google.com/store/apps/details?id=com.javieritis.ledquiz";
    const texts = {
        en: ["Play offline", "Install", "Close"],
        es: ["Juega sin conexión", "Instalar", "Cerrar"],
        fr: ["Joue hors connexion", "Installer", "Fermer"],
        de: ["Spiel ohne Internet", "Installieren", "Schließen"],
        it: ["Gioca offline", "Installa", "Chiudi"],
        pt: ["Joga sem ligação", "Instalar", "Fechar"],
    };

    let dialog = null;
    addEventListener("beforeinstallprompt", (event) => {
        event.preventDefault();
        dialog = event;
    });

    const wasClosed = () => { try { return localStorage.getItem(CLOSED) !== null; } catch { return false; } };
    const isApp = matchMedia("(display-mode: standalone)").matches;
    if (!/Android/.test(navigator.userAgent) || isApp || wasClosed()) return;

    const [reason, install, close] = texts[document.documentElement.lang.slice(0, 2)] || texts.en;
    const make = (tag, properties) => Object.assign(document.createElement(tag), properties);
    const bar = make("aside", { id: "app-bar" });
    const closing = make("button", { type: "button", textContent: "×" });
    closing.setAttribute("aria-label", close);
    const name = make("p", {});
    name.append(make("strong", { textContent: "LEDquiz" }), make("span", { textContent: reason }));
    const get = make("a", { href: STORE, textContent: install });
    bar.append(closing, make("img", { src: new URL("icon.png", document.currentScript.src).href, alt: "" }), name, get);

    const hide = () => { bar.remove(); document.documentElement.classList.remove("with-app-bar"); };
    closing.addEventListener("click", () => {
        try { localStorage.setItem(CLOSED, "1"); } catch { /* it will be offered again */ }
        hide();
    });
    get.addEventListener("click", (event) => {
        if (!dialog) return;
        event.preventDefault();
        dialog.prompt();
        dialog = null;
    });
    addEventListener("appinstalled", hide);

    document.documentElement.classList.add("with-app-bar");
    document.body.prepend(bar);
})();

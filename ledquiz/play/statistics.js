// Usage statistics, with Google Analytics: the browser version is one more app of the Firebase project.
// Nothing of Google's is loaded, and nothing is stored, until the visitor says yes. Without a
// measurement id (webApp/build.gradle.kts) there are no statistics and nobody is asked.
(() => {
    const id = document.querySelector('meta[name="measurement-id"]')?.content;
    if (!id) return;

    const ANSWER = "ledquiz_statistics";
    const POLICY = "https://javieritis.github.io/privacy_policy_ledquiz.html";
    const texts = {
        en: ["May we count how the game is used? It takes Google Analytics cookies, for statistics only.", "Privacy", "No", "Yes"],
        es: ["¿Podemos contar cómo se usa el juego? Hacen falta cookies de Google Analytics, solo para estadísticas.", "Privacidad", "No", "Sí"],
        fr: ["Pouvons-nous mesurer l'usage du jeu ? Cela demande des cookies Google Analytics, pour les statistiques uniquement.", "Confidentialité", "Non", "Oui"],
        de: ["Dürfen wir zählen, wie das Spiel genutzt wird? Dafür braucht es Cookies von Google Analytics, nur für Statistiken.", "Datenschutz", "Nein", "Ja"],
        it: ["Possiamo contare come viene usato il gioco? Servono cookie di Google Analytics, solo per le statistiche.", "Privacy", "No", "Sì"],
        pt: ["Podemos contar como o jogo é usado? São precisos cookies do Google Analytics, só para estatísticas.", "Privacidade", "Não", "Sim"],
    };
    const lang = document.documentElement.lang.slice(0, 2) in texts ? document.documentElement.lang.slice(0, 2) : "en";
    const page = document.documentElement;
    const make = (tag, properties) => Object.assign(document.createElement(tag), properties);

    let answer = null;
    try { answer = localStorage.getItem(ANSWER); } catch { /* asked again on the next visit */ }

    let loaded = false;
    window.dataLayer = window.dataLayer || [];
    function gtag() { dataLayer.push(arguments); }

    function start() {
        window["ga-disable-" + id] = false;
        if (loaded) return;
        loaded = true;
        gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
        gtag("js", new Date());
        gtag("config", id, { allow_google_signals: false });
        document.head.append(make("script", { async: true, src: "https://www.googletagmanager.com/gtag/js?id=" + id }));
    }

    function stop() {
        window["ga-disable-" + id] = true;
        for (const cookie of document.cookie.split("; ").map((it) => it.split("=")[0]).filter((it) => it.startsWith("_ga"))) {
            // Google chooses where they live; a cookie only goes away if its place is named.
            for (const place of ["", "; domain=" + location.hostname]) document.cookie = cookie + "=; path=/; max-age=0" + place;
        }
    }

    // What the game reports (BrowserTracker.kt).
    window.ledquizEvent = (name, parameters) => { if (answer === "yes") gtag("event", name, parameters); };

    function ask() {
        if (document.getElementById("statistics-notice")) return;
        const [question, privacy, no, yes] = texts[lang];
        const notice = make("aside", { id: "statistics-notice" });
        const text = make("p", { textContent: question + " " });
        text.append(make("a", { href: POLICY + "#" + lang, textContent: privacy }));
        // The game, or the end of the page, stays above the notice.
        const size = new ResizeObserver(() => page.style.setProperty("--notice", notice.offsetHeight + "px"));
        const choose = (chosen) => () => {
            answer = chosen;
            try { localStorage.setItem(ANSWER, chosen); } catch { /* asked again on the next visit */ }
            size.disconnect();
            notice.remove();
            page.style.removeProperty("--notice");
            if (chosen === "yes") start(); else stop();
        };
        const buttons = [[no, "no"], [yes, "yes"]].map(([label, value]) => {
            const button = make("button", { type: "button", textContent: label });
            button.addEventListener("click", choose(value));
            return button;
        });
        notice.append(text, ...buttons);
        document.body.append(notice);
        size.observe(notice);
    }

    for (const link of document.querySelectorAll("[data-statistics]")) {
        link.hidden = false;
        link.addEventListener("click", ask);
    }
    if (answer === "yes") start();
    else if (answer !== "no") ask();
})();

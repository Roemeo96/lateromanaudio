# Arbeitspaket 8 · Security und Freigabe

Stand 28.12.2026. **Präsentation lokal geprüft, öffentliche Freigabe offen. Verkauf gesperrt.** Der Lieferumfang ist eine statische Ankündigung zu 239,00 EUR. Es wurde weder veröffentlicht noch ein Betreiberkonto geändert. Der öffentlich beobachtete Stand ist älter als dieser Build.

## 1. Befunde und Maßnahmen

| Priorität | Befund und Vertrauensgrenze | Maßnahme und Nachweis |
|---|---|---|
| Hoch · PROD-01 | In `templates/index.html` enthielt der deaktivierte Button trotz Coming soon eine vollständige Snipcart-Produktdefinition einschließlich eines fest eingetragenen Steuerflags. Browserattribute und deaktivierte Controls sind keine serverseitige Verkaufssperre. | HTML ohne Bestellklasse, Produktattribute oder Steuerannahme. Keine Offer-Auszeichnung. `scripts/presentation.mjs` bricht bei widersprüchlichem Bestand, Label, ID, Preis, Währung, Grenzen oder Canonical ab. Im Betreiberkonto bleibt die Sperre gesondert nachzuweisen. |
| Hoch · SEC-01 | Die öffentliche CSP sperrt die externe Checkout-JavaScript-Datei. CSS und API-Verbindungen wären ebenfalls nicht zugelassen. Gleichzeitige pauschale Inline-CSS-Erlaubnisse und ein Skripthash sind für den neuen Build unnötig. | Präsentation lädt kein SDK. Vorschlag unten in Vite Preview erzwungen. Test der alten öffentlichen script-src-Direktive in einem isolierten Dokument. |
| Mittel · SEC-02 | `src/snipcart.js` enthielt einen eingebetteten minifizierten Loader, ein öffentliches Schlüsselfeld und einen beweglichen v3.0-Pfad. Doppelte Ereignisse und eine nach Timeout eintreffende SDK-Antwort waren schwer überprüfbar. | Separater lesbarer Testadapter mit fester Version, Integritätswerten und Abschlusszuständen. Kein Import in `src/main.js`, kein Schlüssel im Build. |
| Mittel · Templates | `scripts/generate-pages.mjs` interpolierte auch Attribute und zukünftige Mediendaten direkt. Derzeit stammen die Werte aus versioniertem Code. Kein bestätigter DOM-XSS-Pfad von Besuchereingaben. | Standardmäßig HTML-Escaping, geprüfte lokale Medienpfade, explizite Liste generierter HTML-Fragmente, separates JSON-LD-Encoding. Rohfragmente und Templates bleiben vertrauenswürdiger Build-Code. Niemals unverarbeitete CMS-Daten als Fragmente liefern. |
| Mittel · SEC-04/05 | Datenschutztext beschreibt einen aktiven Checkout und lässt das Intro-Flag unspezifisch. Der Mikrofonzugriff hat einen anderen Lebenszyklus als der AudioContext. | Technischer Abgleich und redaktionelle Aufgaben unten. Kein neuer Dienst und keine Änderung an AUDIO-01. |
| Hoch · SEC-06 | Deploy baute separat mit Schreibrechten und ohne verpflichtende Browser-QA. Bewegliche Action-Tags und Node-Major erschwerten die Reproduktion. | Gemeinsamer QA-Workflow, getrennte Berechtigungen, unveränderliche Action-Referenzen, ein Build und ein Pages-Artefakt je Lauf und Versuch. |
| Betriebsrisiko | Öffentliche Altversion mit PreOrder, zwei fehlenden Ratgeberseiten und historischen 404-Antworten. | Nach Freigabe Auslieferung, Caches und Redirects gegen die Prüfliste unten abnehmen. |

### Abhängigkeiten, Secrets und Ressourcen

- `npm audit` einschließlich Entwicklungsabhängigkeiten meldete zum Prüfzeitpunkt **0** bekannte Schwachstellen. Alle 76 Lockfile-Einträge mit Paketquelle erfüllten die Prüfung auf npm-Registry und SHA-512-Metadaten. `npm ci` überprüft die Tarballs anhand des Locks. Keine Paketupdates oder neuen Runtime-Abhängigkeiten. Vite warnt weiter vor dem großen asynchronen Viewer-Chunk.
- `node scripts/security.mjs --repository` prüft den Arbeitsbaum ohne generierte Abhängigkeits-, Test- und Git-Verzeichnisse, separat `dist` sowie Textdiffs und Commit-Nachrichten aller lokal erreichbaren Git-Refs. 233 erreichbare Commits. Keine Treffer für die geprüften privaten Schlüssel-, Token-, Kennwort- und Zugangsdatenmuster. 13 historische Zeilen mit öffentlicher Schlüsselzuweisung einschließlich Entfernungen, keine Aussage über die Zahl verschiedener Schlüssel. Keine Werte protokolliert. Das bisherige Feld war für einen öffentlichen Schlüssel vorgesehen. Modus und Berechtigungen wurden im Dashboard nicht bestätigt.
- Der Scan ist heuristisch. Unbekannte Formate, binäre historische Objekte, nicht erreichbare Commits, entfernte Refs, CI-Logs und Betreiberkonten sind nicht vollständig erfasst. Bei Verdacht echten privaten Schlüssel sofort sperren und ersetzen, dann Historie und Logs gesondert bereinigen. Private [Snipcart-API-Schlüssel](https://docs.snipcart.com/v3/api-reference/authentication) gehören ausschließlich auf ein autorisiertes Backend. Keine Schlüssel in Vite-Variablen, Templates, Tests oder Pages-Artefakten.
- Lokal sind HTML, CSS, JS, Bilder, GLB und HDR eigene Ressourcen. Model Viewer und tsParticles kommen aus dem Lockfile. Es gibt keine benötigte externe Schrift-, Tracking- oder Zahlungsintegration. Externe Dokumentations-, Datenschutz- und Social-Links sind bewusste Navigation. Die Anwendung schreibt Status und Werte als Text bzw. Attribute. Eingaben aus Fragmenten, Mikrofon und Reglern werden nicht als HTML ausgeführt. JSON-LD ersetzt das öffnende Kleinerzeichen durch eine Unicode-Escape-Sequenz, einschließlich der Ratgeber.
- Die QA sperrt ungeplante externe HTTP-Anfragen, prüft fehlgeschlagene Requests, Browserfehler und CSP-Ereignisse. Das Build-Gate prüft zusätzlich Checkout-Marker, verdächtige Dateien, Links im Dateisystem sowie Bild- und Modellpfade. Die vorhandenen Dateilisten-, Link-, Schema- und Budgettests bleiben aktiv. Das schützt nicht vor einem vollständig kompromittierten Build-Runner.

## 2. Öffentlich beobachtet

Einzelne GET- und HEAD-Abrufe vom 28.12.2026 über Cloudflare, ohne Betreiberzugriff. Kein aktiver Angriffstest und kein Checkout-Aufruf.

| URL oder Header | Beobachtung |
|---|---|
| HTTP auf der Hauptdomain und HTTPS auf www | jeweils 301 nach https://lateromanaudio.de/ |
| /, /imprint.html, /privacy.html, /weltgeist-manual.html | 200, Cache-Control max-age=600, CF-Cache-Status DYNAMIC |
| /what-is-an-expression-pedal.html, /expression-pedal-compatibility.html | jeweils 404 |
| /sitemap.xml, /robots.txt, /models/weltgeist.glb | 200. Sitemap und GLB 600 Sekunden, robots 14400 Sekunden und EXPIRED |
| /index.html, /weltgeist-manual | 200 statt kanonischer Weiterleitung |
| /en/, /de/, /weltgeist, /manual und unbekannte Testseite | 404 |
| HSTS, nosniff, Referrer, Framing | max-age=31536000, nosniff, strict-origin-when-cross-origin, DENY und frame-ancestors 'none' auf geprüften HTTPS-Antworten |
| Permissions-Policy | Bei den geprüften Antworten nicht vorhanden |
| CSP | default-src self, script-src self mit WASM und einem Hash, style-src-elem und style-src-attr erlauben Inline-CSS, Bilder auch data: und blob:, connect-src self und blob:, object-src none, base-uri und form-action self |
| Öffentliche Startseite | Produktattribute und PreOrder weiterhin vorhanden, lokales JS mit Snipcart-CDN-Verweis. Zusätzlich gleichursprüngliches Cloudflare-Skript zur E-Mail-Decodierung. Bei einem GET keine Cookies in der Antwort. |

Eine Cache-Stichprobe beweist weder weltweite Aktualität noch garantierte Cache-Regeln. Die öffentliche CSP ist nicht die unten getestete Policy. Insbesondere belegt die blockierte JavaScript-Datei keine serverseitige Verkaufssperre.

## 3. Präsentations-CSP und Cloudflare

Verbindliche lokale Quelle ist [scripts/headers.mjs](../scripts/headers.mjs). Vite Preview setzt die Werte zur Prüfung. GitHub Pages übernimmt diese Preview-Konfiguration nicht. Jeder Headerwert gehört in ein einzelnes Feld.

```http
Content-Security-Policy: default-src 'none'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'none'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self'; style-src-elem 'self' 'sha256-M4KveduwkrVkR4l2/PpZXcG809vxk13u7ZhSoQyghN0=' 'sha256-F7kvx28zBT3UUQL/hTOYst+55RSmqyCY3muSCYmt6A4='; style-src-attr 'none'; img-src 'self'; connect-src 'self' blob:; worker-src 'none'
Strict-Transport-Security: max-age=31536000
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: microphone=(self), camera=(), geolocation=(), payment=()
X-Frame-Options: DENY
```

| Freigabe | Grund und Kontrollversuch |
|---|---|
| self bei Skripten, Styles, Bildern und Verbindungen | Eigene Module, dynamische Imports, Stylesheets, Papiertextur, Fotos sowie Abrufe von Modell und Beleuchtung. |
| wasm-unsafe-eval | Ohne diese [WASM-spezifische Freigabe](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/script-src) scheiterte WebAssembly.instantiate im Viewer trotz sichtbarem Modell. Kein allgemeines unsafe-eval. |
| Erster CSS-Hash | Minifizierte noscript-Regel für das mobile Menü. Ohne Freigabe war die Navigation bei deaktiviertem JavaScript verborgen. |
| Zweiter CSS-Hash | Vom Modell-Viewer erzeugter Styleblock. Die Negativprobe erzeugte eine CSP-Verletzung. Bei Änderungen der Build-Werkzeuge oder des Viewers neu prüfen. |
| blob: nur in connect-src | Interne GLB-Texturabrufe schlugen ohne diese Quelle fehl. Keine Freigabe als Skript, Worker oder beliebiges Bildziel. |
| microphone=(self) | Optionales lokales Live Audio benötigt Browserzustimmung und sicheren Kontext. Keine Audioübermittlung. Canvas, Partikel, WebGL und JSON-LD benötigen keine zusätzliche externe Quelle. |

### Manuelle Umsetzung in Cloudflare

1. Bisherige Regeln und Reihenfolge sichern. DNS-Proxy, gültiges Origin-Zertifikat, Full (strict), HTTPS-Weiterleitung und Pages-Domain prüfen. HSTS für HTTPS beibehalten, nicht doppelt setzen. Keine Erweiterung auf Subdomains oder Preload ohne gesonderte Prüfung.
2. In der Zone unter **Rules → Overview → Create rule → Response Header Transform Rule** die [offizielle Anleitung](https://developers.cloudflare.com/rules/transform/response-header-modification/create-dashboard/) verwenden. Bedingung für die betreffenden HTTPS-Hosts beispielsweise `(ssl and http.host in {"lateromanaudio.de" "www.lateromanaudio.de"})`. Andere Anwendungen auf diesen Hosts vorher ausschließen.
3. Zunächst auf einer isolierten Vorschau mit dem neuen Build prüfen. Mit **Set static** die neue CSP als `Content-Security-Policy-Report-Only` erproben, ohne öffentliches Reporting-Ziel über die Browserkonsole prüfen. Bestehende erzwungene CSP wirkt weiter. Keine neue Policy blind über den alten Build legen.
4. Nach erfolgreicher Abnahme Header mit **Set static** ersetzen. Bestehende CSP-Regeln konsolidieren, keine konkurrierende zweite CSP hinzufügen. Report-Only-Regel danach entfernen. Cloudflare HTML-Umschreibungen, E-Mail-Obfuscation, Rocket Loader und optionale Beacons für diese Seiten kontrollieren. Bei Konflikten unnötige Transformationen abschalten, keine pauschale Skriptfreigabe erteilen.
5. Mit frischem Browserprofil Header, Browserkonsole, Netzwerk und Weiterleitungen auf den sechs Seiten, www und 404 prüfen. Tests mit JavaScript aus, Reduced Motion an/aus, echtem WebGL und Audiofreigabe einschließen. Bei Fehlern vorherige Headerregel und passenden geprüften Build wiederherstellen.
6. HTML, Sitemap, robots und unveränderte Asset-URLs nach Änderungen gezielt invalidieren. Lange immutable-Laufzeiten nur für inhaltsadressierte Assets. Bei GLB, HDR und Bildern unter stabilen Namen kurze Laufzeit oder gezielte Invalidierung. Keine langfristige Zwischenspeicherung von 404 oder künftigen Bestellantworten.

## 4. Snipcart und Verkaufs-CSP

### Was der lokale Build durchsetzt

Die bisherige Schaltfläche Cart führt per Maus und Tastatur zum Produkt mit dem Hinweis Coming soon. Das Hauptprodukt bleibt bei 239,00 EUR. Die Menge 1–5 ist im Präsentationszustand verborgen. Die HTML-Quelle enthält weder `snipcart-add-item` noch `data-item-*`. Auch das Entfernen von disabled im Browser stellt keine SDK-Anbindung her. JSON-LD nennt das Produkt unter `https://lateromanaudio.de/#weltgeist` und verzichtet auf ein Angebot. Der Generator akzeptiert keinen Verkaufszustand. Ein Umstellen von available allein führt zum Build-Abbruch.

Der frühere Loader entsprach dem Muster der [Snipcart-Installation](https://docs.snipcart.com/v3/setup/installation) mit manueller Ladeauslösung. Die v3.0-URL liefert eine veränderliche Version. Für den getrennten Testadapter wurden die versionierten JS- und CSS-Dateien von `https://cdn.snipcart.com/themes/v3.9.1/default/` zweimal rein statisch abgerufen. Beide lieferten HTTP 200 und CORS für anonymes Laden. Die SHA-384-Werte in [src/snipcart.js](../src/snipcart.js) stimmten beim Kontrollabruf überein. Kein echtes SDK wurde im Checkout ausgeführt. Vor Einsatz Herstellerstand, Änderungen und SRI erneut prüfen. Eine unerwartete Änderung soll das Laden stoppen.

Der Adapter nimmt nur expliziten Testmodus, EUR und einen syntaktisch passenden öffentlichen Schlüssel an. Diese Prüfung beweist weder Echtheit noch Kontomodus. Die produktive Seite importiert ihn nicht. Es gibt keine automatische Umschaltung auf Live und keinen Rückfall auf einen anderen Schlüssel. In den Mocks werden DOM, SDK, SRI-Hashes und CSP gezielt für die Tests bereitgestellt. Testwerte haben keine Berechtigungen.

Erst die erste Aktivierung lädt CSS und JS. Die erste Aktion wartet auf CSS und die SDK-Bereitschaft. Doppelklick und doppeltes ready lösen keine doppelte Wiederholung aus. Ladefehler, unbrauchbare Konfiguration und ein Timeout nach 12 Sekunden führen zum Statushinweis mit Neuladen als kontrolliertem Wiederholungsweg. Keine automatische Schleife. Verspätetes ready spielt keine Bestellung nach. Ein bereits geladenes Fremdskript ist technisch nicht rückholbar. Auch deshalb müssen Ausfallfälle später am echten SDK geprüft werden.

### Bestellvalidierung und Betreibermaßnahmen

[Snipcart beschreibt die Validierung](https://docs.snipcart.com/v3/setup/order-validation) beim Bestätigen der Zahlung. Der Dienst prüft die erlaubte Domain und ruft die Produkt-URL selbst ab. Bei HTML sucht er die [Produktdefinition](https://docs.snipcart.com/v3/setup/products) mit passender Klasse und ID. Preis, ID und bei HTML die Höchstmenge gehören zu den Prüfdaten. Name, Beschreibung und Bild werden nicht verglichen. Eine lokale Preisanzeige und ein deaktivierter Button garantieren keine serverseitige Ablehnung. Das HTML-Crawling ist auch kein Bestandsnachweis.

1. Im Snipcart-Dashboard den Zustand der bisherigen öffentlichen Kennung, der Domains, eventueller Alternativquellen, vorhandener Warenkörbe, des Bestands und der Live-Zahlungen prüfen. Bis zur Verkaufsfreigabe Bestellannahme betreiberseitig sperren. Alte Produktquellen, Spiegel und Caches prüfen. Die öffentliche Altversion ist hier besonders relevant.
2. Für den späteren Test ein getrenntes Konto bzw. bestätigten Testmodus mit eigenem öffentlichem Testschlüssel und isolierter HTTPS-Domain verwenden. Nur diese Domain zulassen. Keine Vorschau auf einem Live-Schlüssel. Geheimnisse ausschließlich serverseitig. Nie als Build- oder Workflow-Eingabe für statisches HTML verwenden.
3. [scripts/checkout-definition.mjs](../scripts/checkout-definition.mjs) bildet ausschließlich den Testvertrag ab. Bei Verkaufsimplementierung die freigegebene Definition im ursprünglichen HTML erzeugen. ID weltgeist, Preis 239.00, EUR in SDK und Dashboard, Bild aus Produktdaten, Menge 1–5, absolute URL der tatsächlich abrufbaren Produktseite. Produktion wäre `https://lateromanaudio.de/`, Testbetrieb benötigt die isolierte Testdomain. Das Angebot darf auf den Produktabschnitt verweisen. Steuern, Versand und Verfügbarkeit erfordern eigene Freigaben.
4. Vom Snipcart-Crawler erreichbare HTML-Antwort ohne Login, Challenge, Cache-Altstand oder clientseitig nachgereichte Definition verifizieren. Keine allgemeine WAF-Ausnahme. Im Testmodus die Ablehnung abweichender Preise, falscher ID, überhöhter Menge und fehlender Produktdefinition nachweisen. Bestand und Mindestmenge separat prüfen.

### CSP-Erweiterungen ausschließlich für isolierte Verkaufsproben

Startpunkt ist die Präsentationspolicy. Die folgenden Einträge sind **Ergänzungen einzelner Direktiven**, kein zweiter CSP-Header. Der Mock benötigt nur die ersten beiden. Er ersetzt keine vollständige Netzwerkanalyse im späteren Testkonto.

| Direktive | Eng begrenzte Ergänzung | Evidenz |
|---|---|---|
| script-src | https://cdn.snipcart.com/themes/v3.9.1/default/snipcart.js | Versioniertes SDK, HTTP und SRI geprüft. Test mit lokalem Ersatz unter diesem Pfad. |
| style-src-elem | https://cdn.snipcart.com/themes/v3.9.1/default/snipcart.css | Passendes Stylesheet, gleiche Prüfung. |
| connect-src | https://app.snipcart.com bzw. https://api.snipcart.com | Kandidaten für Warenkorb- und API-Aufrufe aus dem SDK-Quelltext. Nur nach beobachtetem Browserbedarf einzeln ergänzen. Eine serverseitige API benötigt keine Browserfreigabe. |
| frame-src | https://payment.snipcart.com | Im SDK enthaltene Zahlungsdomain. Nur für nachgewiesene eingebettete Zahlungsoberfläche. |
| Weitere Direktiven | vorerst keine | Erst nach Providerwahl und kontrollierter Messung gezielte Quellen für Zahlungsframes, 3-D Secure, Fonts, Bilder, zusätzliche Chunks oder Formularziele genehmigen. Mikrofon bleibt auf die eigene Herkunft beschränkt. Payment-Berechtigung nur bei nachgewiesenem Bedarf prüfen. |

Domainliterale im SDK beweisen keinen tatsächlichen Request. Insbesondere keine Freigabe für docs.snipcart.com aufgrund eines Links. Keine Wildcards, kein allgemeines unsafe-eval oder unsafe-inline. Dynamische Styles und mögliche SDK-Nachladungen in der Testumgebung untersuchen. Ohne kompatible Lösung bleibt der Verkauf gesperrt. Browser-Netzwerk, CSP-Ereignisse und Storage vor Auswahl, nach Öffnen, bei Abbruch und nach Testzahlung erfassen. Nur bereinigte Befunde ablegen, keine rohen HAR-Dateien mit Kunden- oder Zahlungsdaten.

## 5. Datenschutz und Audio

| Bereich | Technischer Stand | Redaktionelle Prüfung von templates/privacy.html |
|---|---|---|
| Cloudflare und GitHub Pages | Öffentlich Cloudflare und E-Mail-Decodierung sichtbar. GitHub Pages ist im Repository konfiguriert. Einzelabrufe erlauben keine Aussage über interne Logs, Aufbewahrung oder bedingte Challenges. | Abschnitte 2, 3 und 5 mit tatsächlichen Kontoeinstellungen, Diensten, Laufzeiten und Verträgen abgleichen. |
| Speicherung | Frische lokale Browserkontexte auf den sechs Seiten ohne Cookies und ohne localStorage-Einträge. `src/motion.js` setzt für das einmalige Intro das Session-Flag `lra:logo-intro:v3` ohne Nutzerkennung. | In Abschnitt 5 Zweck und Speicherdauer bis zum Ende der Seitensitzung erläutern. Erforderlichkeit und Rechtsgrundlage gesondert bewerten lassen. |
| Live Audio | Erst nach Wahl von Live Audio. Lokale Analyse über Web Audio. Keine Übertragung an einen Server im geprüften Ablauf. Im Hintergrund pausieren Messung und Kontext, der Stream kann weiterhin aktiv sein. Manual bzw. Verlassen der Seite beendet Tracks und schließt den Kontext. | Abschnitt 7 um den Unterschied zwischen Tabwechsel und vollständigem Stoppen ergänzen. Browserberechtigung kann bestehen bleiben. Keine Aussage über andere Betriebssysteme allein aus den Mocks ableiten. |
| Checkout | Im neuen Präsentationsbuild keine Snipcart- oder Zahlungsanfragen. Die öffentlich beobachtete Altversion kann Ressourcen anfordern, die ihre CSP blockiert. | Abschnitte 5, 8, 9 und Empfängerliste zeitlich trennen. Im Präsentationszustand keinen aktiven Checkout behaupten. Vor Verkauf konkreten Anbieter, Datenflüsse, Speicher, Empfänger, Übermittlungen, Einwilligungsbedarf und Informationspflichten prüfen lassen. |

Die bestehende Datenschutzerklärung wurde nicht rechtlich umgeschrieben. AUDIO-01 blieb unverändert. Chromium prüft synthetische Streams einschließlich beider Tracks, Berechtigungsablehnung, verspätete Freigabe, Tabwechsel, mehrfachen Wechsel, Fehler beim Trennen sowie das Schließen des AudioContext. Kein echtes Mikrofon, keine Zahlungsdaten und kein Trackingdienst wurden verwendet.

## 6. CI/CD und Lieferkette

[qa.yml](../.github/workflows/qa.yml) läuft für Pull Requests, manuell und als wiederverwendbarer Pflichtjob. [deploy.yml](../.github/workflows/deploy.yml) behält den bestehenden Main-Push und manuelle Starts bei, beschränkt die Ausführung auf refs/heads/main und serialisiert Veröffentlichungen. Keine freien Shell-Eingaben. Ein erneuter Versuch bekommt einen eigenen Artefaktnamen. Bei Wiederholung des Deployments den **gesamten Workflow** einschließlich QA erneut starten.

Der Windows-Job hat nur contents:read, speichert keine Checkout-Credentials, prüft die Registry und Lock-Metadaten vor der Installation, verwendet npm ci ohne Installationsskripte, blockiert hohe und kritische Auditbefunde und prüft das erzeugte dist einschließlich echter Browserregressionen. Fehlgeschlagene obligatorische Schritte blockieren das Verpacken. Der getrennte Deployment-Job benötigt erfolgreiche QA, erhält nur pages:write und id-token:write, führt keinen Projektcode aus und veröffentlicht das Pages-Artefakt desselben Laufs und Versuchs ohne Neubau. Keine Änderung der Pages-Einstellungen durch configure-pages. [GitHub Pages mit eigenen Workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

Die vollständigen SHA-Pins wurden über die offiziellen GitHub-API-Release-Tags und Commits der jeweiligen Action geprüft. GitHub meldete für die fünf direkten Release-Commits verifizierte Signaturen.

| Action | Release und geprüfter Commit |
|---|---|
| checkout | [v7.0.1](https://github.com/actions/checkout/commit/3d3c42e5aac5ba805825da76410c181273ba90b1) |
| setup-node | [v7.2.0](https://github.com/actions/setup-node/commit/8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce) |
| upload-artifact für Fehlerbilder | [v7.0.2](https://github.com/actions/upload-artifact/commit/cf430e030ddbb5b0abf93d22962f4752f3646cd9) |
| upload-pages-artifact | [v5.0.1](https://github.com/actions/upload-pages-artifact/commit/184611a949513b20f61dfa428290541c8711cfdf), intern ebenfalls festes [upload-artifact v7.0.1](https://github.com/actions/upload-artifact/commit/043fb46d1a93c77aae656e7c1c64a875d1fc6a0a) |
| deploy-pages | [v5.0.1](https://github.com/actions/deploy-pages/commit/368f82528645a54fb793d4d04e342629a3f51346) |

### Manuelle GitHub-Aufgaben

- [ ] Pages-Quelle GitHub Actions, verifizierte Custom Domain, CNAME, DNS und HTTPS kontrollieren. Unbenutzte Domainzuordnungen entfernen, soweit bestätigt.
- [ ] Main per Ruleset absichern. Pflichtreview, erfolgreiche Regression vor Merge, Schutz vor Force-Push und Löschung, Reviews für Workflows, Lockfile und Release-Gates. Keine unkontrollierten Ausnahmen.
- [ ] Environment github-pages auf Main beschränken, unabhängige Freigabe und Schutz vor Selbstfreigabe einrichten, soweit vom Tarif unterstützt. Vor Genehmigung aktuellen Main-SHA, Lauf, Artefakt und Freigabeprotokoll vergleichen. Ältere Läufe nicht versehentlich veröffentlichen.
- [ ] Default-Token auf Lesen begrenzen, Actions-Allowlist und vollständige Pins durchsetzen. Secret Scanning, Push Protection und Dependency-Alerts prüfen. Keine privaten Snipcart-Schlüssel in diesem statischen Deployment.
- [ ] QA auf GitHub ohne Veröffentlichung ausführen. Abbruch bei fehlerhafter Prüfung und Pages-Übergabe in einer getrennten Vorschau verifizieren. Bei der späteren Freigabe Artefakt-Digest protokollieren und Rückkehr zum letzten geprüften Präsentationsstand vorbereiten. Lokales actionlint prüft keine Kontoberechtigungen.

## 7. Abschlussprüfung

| Messung | Vorher | Nachher |
|---|---:|---:|
| Node-Tests | 23 | 25 |
| Playwright | 55 | 63 |
| Insgesamt erfolgreich | 78 | 88 |
| Visuelle Referenzen bestanden | 10 | 10 |
| Generierte HTML-Seiten | 6 | 6 |
| Build gesamt, Byte | 8.952.857 | 8.948.916 |
| JavaScript, Byte | 1.157.512 | 1.154.041 |
| CSS, Byte | 63.159 | 63.159 |
| HTML, Byte | 93.481 | 93.011 |
| Einstieg gzip, Byte | 12.414 | 11.345 |
| CSS gzip, Byte | 15.210 | 15.210 |

Beide vollständigen QA-Läufe endeten mit Exitcode 0. Die 78 bestehenden Fälle wurden beibehalten. Checkout-Annahmen wurden an die Trennung von Ankündigung und isolierter Verkaufsprobe angepasst. Zwei zusätzliche Node-Fälle prüfen ungültige Konfiguration und Encoding. Acht zusätzliche Browserfälle prüfen Header und Storage, Navigation ohne JavaScript, JS- und CSS-Fehler, falsche Konfiguration, parallele Aktivierung und verspätete Bereitschaft, Produktdaten im Mock sowie die öffentliche CSP-Negativprobe. Keine unerwarteten Browser- oder CSP-Fehler im Abschlusslauf. Die isolierte Negativprobe erwartet ausdrücklich einen blockierten CDN-Versuch.

Ein separater sauberer Zwischenlauf mit Node 24.24.0, npm 11.21.3 und npm ci --ignore-scripts bestand vor den letzten beiden Browserfällen mit 86 Tests. Der finale Lauf im Arbeitsverzeichnis nutzte dieselbe Node-Version. Beide Workflows bestanden actionlint 1.7.12. Keine Referenzen oder Budgetlimits geändert. Das Ergebnis gilt lokal auf Windows und Chromium. Die GitHub-Runner, echte CDN-Auslieferung des neuen Builds, andere Browser und der echte Checkout sind damit nicht verifiziert.

Wiederholung im lokalen Projekt mit der Version aus .node-version und freiem Port 4297.

```sh
node scripts/check-lock.mjs
npm ci --ignore-scripts --no-audit
npm audit
npx --no-install playwright install chromium --only-shell
npm run qa
node scripts/security.mjs --repository
```

## 8. Freigabechecklisten

### Präsentationslaunch · lokal bestanden, externe Abnahme offen

- [x] Sechs Seiten, unveränderte Budgets und Referenzbilder, Ressourcen- und Linkprüfung, Sitemap mit vier indexierbaren Zielen, Canonicals und robots.
- [x] Coming soon, 239 EUR, keine kaufbare Produktdefinition, kein Offer und kein externes Checkout-Laden. Präsentations-CSP im lokalen Preview, Modell bei funktionierendem WebGL und Foto-Fallback ohne WebGL geprüft.
- [x] Accessibility-Regressionen, Tastatur, Reduced Motion, Mikrofonlebenszyklus und technische SEO im lokalen Build. Siehe [AP7](ACCESSIBILITY.md) und [SEO](SEO.md).
- [ ] Betreiberseitige Verkaufssperre, alte Quellen und erlaubte Domains in Snipcart kontrollieren. Datenschutz und Pflichtinformationen redaktionell und rechtlich abnehmen.
- [ ] GitHub-Schutz und Cloudflare-Header wie oben einrichten. Prüfen, dass der gesamte Arbeitsstand einschließlich neuer Dateien im vorgesehenen Release enthalten ist. Keine lokale Datei wird durch diese Prüfung automatisch veröffentlicht.
- [ ] Nach autorisiertem Release alle sechs kanonischen URLs, Sitemap, robots, Social-Bilder, Modell und Texturen auf Status, Content-Type, Cache und passende Version prüfen. Alte PreOrder- und Bestellattribute müssen verschwunden sein. Keine externen SDK-Anfragen im frischen Browser.
- [ ] HTTP und www, historische Sprach- und Produktpfade, Manual-Aliase und unbekannte URLs anhand der [Redirect-Matrix](SEO.md) abnehmen. Nur bestätigte Entsprechungen permanent umleiten. Unbekannte Seiten sollen echte 404 liefern. Fehlerseiten, fehlende Assets, langsame Verbindungen und Modell-Fallback hinter dem CDN prüfen.
- [ ] Echte Screenreader und Touchgeräte nach AP7 prüfen. Keine umfassende WCAG- oder Rechtsfreigabe aus automatisierten Tests ableiten.

### Verkaufslaunch · gesperrt

- [ ] Demos fertigstellen und veröffentlichte Medien mit Untertiteln, Transkripten und Beschreibung der hörbaren Unterschiede prüfen. Produktdaten, Anschlüsse, Kompatibilität, Preis, Bestand und Lieferfähigkeit bestätigen.
- [ ] Verkaufsänderung getrennt prüfen und genehmigen. Expliziter Build-Modus, produktseitige Verfügbarkeit, korrekter Anbieterstatus und vollständige Konfiguration müssen gemeinsam vorliegen. Test- und Live-Domain sowie öffentliche Schlüssel eindeutig trennen. JSON-LD-Angebot erst bei tatsächlicher Verfügbarkeit.
- [ ] Zahlungsanbieter, Steuern, Versandkosten, Lieferländer, Lieferzeiten und Regelungen bei fehlendem Bestand durch den Betreiber festlegen und im Testkonto konfigurieren. Pflichtinformationen zu Endpreis, Versand, Vertrag, Widerruf, Bestellabschluss und Datenschutz gesondert prüfen lassen.
- [ ] Echte Testbestellungen erst im bestätigten isolierten Snipcart-Testbetrieb durchführen. Erfolgreiche und abgelehnte Testzahlung, Abbruch, erneuter Versuch, Doppelklick und gegebenenfalls 3-D Secure abdecken. Kein Echtgeld.
- [ ] Versandkosten je freigegebenem Land, ausgeschlossene Länder, Steuerberechnung, Grenzmengen 1 und 5, Ablehnung von 0 und 6, Ausverkauf, Parallelbestellungen und serverseitige Produktvalidierung testen.
- [ ] Bestellübersicht, Bestätigung im Dashboard und Bestätigungs-E-Mail an kontrolliertes Testpostfach abgleichen. Nur eine Bestellung je erfolgreicher Zahlung. Abgelehnte Zahlung darf keine erfolgreiche Bestätigung auslösen.
- [ ] Abschließende CSP im Testbetrieb erzwingen, Provider-Frames, Fehlerfälle, Speicher und Datenschutz erneut prüfen. Tastatur, Fokusübernahme und Rückkehr, Screenreader-Ansagen, Formularfehler, Zoom und mobile Bedienung im echten Checkout abnehmen.
- [ ] Erst nach dokumentierter fachlicher, technischer und rechtlicher Freigabe Produktionsmodus separat genehmigen. Rückfallplan mit sofortiger betreiberseitiger Verkaufssperre und geprüftem Präsentationsartefakt vorhalten.



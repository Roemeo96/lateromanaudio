# Performance, Responsiveness und Accessibility

## Messaufbau

Drei lokale Ladevorgänge pro Produktionsbuild in Headless Edge mit deaktiviertem HTTP-Cache, 390 × 844 CSS-Pixeln und ohne Netzwerk-Drosselung. Die Browserwerte wurden etwa 1,1 s nach dem Laden ausgelesen. LCP und ausgeführte JavaScript-Frame-Callbacks sind Mediane. Die übertragenen Bytes in der Tabelle sind unkomprimierte Ressourcen des lokalen Testservers. Die Gzip-Größen wurden separat am Build gemessen.

| Startseite | Vorher | Nachher |
| --- | ---: | ---: |
| Einstiegsbundle JavaScript | 1.112.481 B | 15.787 B |
| Einstiegsbundle JavaScript, Gzip | 313.255 B | 5.758 B |
| JavaScript insgesamt im Messfenster | 1.187.144 B | 165.105 B |
| CSS im Messfenster | 29.428 B | 30.350 B |
| Partikel-Canvas im Messfenster | 5 | 1 |
| Ausgeführte Frame-Callbacks im Messfenster | 476 | 62 |
| LCP | 64 ms | 52 ms |
| CLS im Messfenster | 0,289 | 0,000 |

Der geringe lokale LCP-Unterschied liegt innerhalb der beobachteten Streuung. Die robuste Verbesserung besteht in der geringeren JavaScript-Menge beim Einstieg und dem ausgebliebenen Layout Shift. Manual, Imprint und Privacy luden in beiden Builds kein JavaScript. Sie laden die Basis-Styles und ihren jeweiligen Seitentyp.

## Änderungen

- Der 3D-Viewer wird in der Nähe seines Abschnitts importiert. Das GLB mit 4.860.120 B wurde beim Einstieg nicht angefordert und beim Scrollen zur Bühne geladen. Die Modell-Datei bleibt in Originalqualität. Die Warnung über den großen separaten Viewer-Chunk bleibt bestehen.
- Die Partikel-Engine startet nach der ersten Rendering-Phase. Die einzelnen Canvas werden in Sichtnähe angelegt. Ihre bestehende Pause außerhalb des Sichtfelds beziehungsweise beim Verlassen des Tabs bleibt aktiv. Bei reduzierter Bewegung wird der Effekt beim Start übersprungen. Automatische Modellrotation, Reveal-Effekt und weiches Scrollen werden in diesem Modus abgeschaltet.
- Die Simulation plant Frames bei einer Änderung ihrer Zielposition und setzt die Animation nach einem Tabwechsel bedarfsgerecht fort. Der Audio-Kontext wird im Hintergrund angehalten. Beim Wechsel zu manuellem Eingang, bei einem Fehler während der Initialisierung und beim Verlassen der Seite werden die Audio-Ressourcen freigegeben.
- Die mobile Navigation ist vor der JavaScript-Initialisierung bereits eingeklappt. Ohne JavaScript bleiben die Navigationslinks zugänglich. Das lazy geladene Produktbild enthält seine intrinsischen Maße. Es bleibt beim vorhandenen WebP mit 1.122 × 1.402 Pixeln und 168.590 B. Die Bildbreite passt sich dem Container an. Neue Bildvarianten wurden nicht erstellt. Das Demo-Karussell enthält derzeit Platzhalter mit reserviertem Seitenverhältnis. Es gibt keine Video-Datei, deren Übertragung geprüft werden konnte.
- Die Seiten haben einen sichtbaren Sprunglink bei Tastaturfokus. Escape schließt das Mobilmenü und gibt den Fokus an den Auslöser zurück. Regler haben eine mindestens 24 px hohe Bedienfläche bei weiterhin schmaler sichtbarer Spur. Die Ausgangsanzeige ist als Messwert ausgezeichnet.

## Verifikation und Grenzen

- Alle vier Seiten bei 360, 390, 768, 1024, 1440 und 1920 px geprüft. Bei normaler und bei 200 % CSS-Grundschrift gab es im finalen Build keinen horizontalen Seitenüberlauf. A6-Druck erzeugt weiterhin vier Seiten.
- Tastaturbedienung von Sprunglink und Menü, sichtbarer Tastaturfokus, zugängliche Reglerbeschriftungen und Messwertrolle im Edge-Accessibility-Tree geprüft. Der 3D-Ladevorgang und die Audio-Freigabe wurden geprüft. Für suspend, resume und pagehide wurde ein Audio-Testobjekt verwendet. Build und Devserver waren erfolgreich. Im Repository gibt es kein Testskript.
- Berechnete Kontraste für ausgewählte undurchsichtige Farben auf dem Grundton liegen bei 16,72:1 für Haupttext, 5,19:1 für Nebentext und 5,26:1 für Magenta. Magenta auf einer hellen Oberfläche erreicht 5,49:1. Die Maße der Bedienelemente wurden gegen die Mindestanforderungen geprüft. Eine vollständige Konformitätsprüfung einschließlich Textur, erzwungener Farben und Drittanbieter-Checkout steht aus. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- Die lokale Browserumgebung erlaubt keine Aussage zu realen Core Web Vitals auf Mobilfunk oder zu Feld-INP. Eine vollständige Screenreader- und browserübergreifende Prüfung mit Safari und Firefox, reale Touch-Gesten, Mikrofonhardware und ein Live-Kauf wurden nicht geprüft. Für CPU und Speicher wurden keine belastbaren Vergleichswerte erhoben. Die Frame-Anzahl beschreibt planmäßig ausgeführte JavaScript-Callbacks, keine Auslastung.

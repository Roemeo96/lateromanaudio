# Launch-Prüfbericht

Geprüft wurden der lokale Produktionsbuild und separat die öffentlich erreichbare Website. Der öffentliche Stand zeigt ältere Inhalte. Dieses Arbeitspaket enthält kein Deployment.

## Verbleibende Befunde

| Priorität | Befund | Ausstehende Entscheidung oder Prüfung |
| --- | --- | --- |
| P0 | Imprint und Privacy enthalten Platzhalter für Straße, Hausnummer, Postleitzahl und Ort. | Freigegebene Unternehmensanschrift bereitstellen. Die Rechtstexte wurden inhaltlich nicht geändert. |
| P0 | Die Produktseite zeigt „Coming soon“, einen aktiven Kauf-Button und `PreOrder` in den strukturierten Daten. | Verkaufsmodus bestätigen und sichtbaren Status, Kaufmöglichkeit und Metadaten darauf abstimmen. |
| P0 | Der tatsächliche Snipcart-Modus und der vollständige Kauffluss sind unbestätigt. Privacy beschreibt derzeit keinen aktivierten Live-Zahlungsanbieter. | Vor einem Verkaufslaunch im Dashboard Test-/Live-Modus, Währung, Preisvalidierung, Steuern, Versand und Anbieter bestätigen. Falls ein Zahlungsdienst aktiviert wird, die Datenschutzaussagen prüfen lassen. |
| P1 | Der öffentliche Stand liegt hinter dem geprüften lokalen Build. Die DNS-Auflösung und die öffentlichen HTTPS-Routen funktionieren. | Vor der Freigabe den vorgesehenen Commit gezielt veröffentlichen und die Produktionsprüfung wiederholen. Die administrativen Pages- und Cloudflare-Einstellungen waren nicht zugänglich. |
| P1 | Snipcart wird erst mit der Shop-Aktion geladen. Die Cookies, Speicherzugriffe und Zahlungsanbieter nach einer echten SDK-Initialisierung wurden nicht erhoben. | Im bestätigten Shop-Modus den tatsächlichen Drittanbieter-Datenfluss und die Speicherzugriffe mit Privacy abgleichen. |
| P2 | Das Demo-Karussell enthält zwei gekennzeichnete Platzhalter. Der separate 3D-Viewer erzeugt weiterhin die Vite-Größenwarnung. | Demo-Medien nach Verfügbarkeit einsetzen. Die 3D-Dateien und der Viewer werden bereits bedarfsgerecht geladen. |
| P3 | Social-Metadaten nutzen das vorhandene Produkt-WebP. Die tatsächliche Darstellung einzelner Plattformen wurde nicht geprüft. | Nach Veröffentlichung die Social-Caches und die Vorschau bei Bedarf in den jeweiligen Plattformwerkzeugen prüfen. |

## Erfolgreich getestet

- Frische Quellkopie ohne Abhängigkeiten und Build-Output mit `npm ci`, `npm run build` und `npm test` unter Node.js 24. Alle 26 Ausgabedateien waren bytegleich zum lokalen Build. Der Workflow ist für Node.js 22 konfiguriert und führt die Build-Tests vor dem Upload aus. Ein GitHub-Actions-Lauf wurde nicht ausgelöst.
- Automatisiert geprüft wurden die vier Seiten mit englischer Dokumentsprache, individuellen Titeln, Descriptions und Canonicals, genau einer H1, gültigen lokalen Links und Fragmenten, vorhandenen Assets und übereinstimmenden Produkt- und Shopdaten. Landingpage und Manual sind indexierbar und in der Sitemap. Imprint und Privacy behalten `noindex, follow` und sind aus der Sitemap ausgeschlossen.
- Im Produktionsbuild unter Edge wurden direkter Aufruf und Reload der vier Seiten, Navigation zum Manual, Mobilmenü mit Escape, Mengenbegrenzung, Demo-Karussell, verzögerte Partikel, 3D-Modell und vierseitiger A6-Druck geprüft. Die Simulation wurde mit manuellem Eingang, Invert und einer simulierten Mikrofonverweigerung geprüft. Bei verweigertem Zugriff erschien der Hinweis und der manuelle Eingang blieb nutzbar.
- Die Checkout-Initialisierung und einmalige Weitergabe der ursprünglichen Aktion wurden mit einem SDK-Ersatz getestet. Bei blockierten CDN- oder GLB-Anfragen erschienen der Warenkorb-Hinweis beziehungsweise der Link zum Produktfoto. Ein echter Checkout oder Kauf wurde nicht ausgeführt.
- Öffentliche HTTPS-GETs lieferten für die vier Seiten, robots.txt, sitemap.xml, Cloudflare- und GitHub-Datenschutzlinks, Snipcart, Instagram und die beiden Snipcart-CDN-Dateien HTTP 200. Der alte Cloudflare-Pfad leitet auf die aktuelle Datenschutzerklärung weiter. Ein Postfachtest und das Öffnen des Instagram-Profils in einem angemeldeten Konto waren nicht Teil der Prüfung.

## Statisch geprüft

- Der Anwendungscode lädt vor einer Shop-Aktion keine externen Skripte oder Medien. In Edge wurden beim Start weder Cookies noch Einträge in Local oder Session Storage beobachtet. Snipcart wird extern eingebunden, Instagram ist ein ausgehender Link, und das Mikrofon wird vom eigenen Code lokal verarbeitet. GitHub Pages und Cloudflare stimmen grundsätzlich mit den Hosting-Angaben überein. Anbieter-Konfiguration und Drittanbieter-Cookies nach einer Shop-Aktion bleiben gesondert zu prüfen.
- Der Scan auf verbreitete Schlüssel- und Tokenmuster fand keine bestätigten privaten Zugangsdaten. Die AWS-Mustertreffer lagen in einer eingebetteten Model-Viewer-Daten-URI. Die Snipcart-Konfiguration enthält den für das Browser-SDK vorgesehenen öffentlichen Schlüssel. Die Prüfung umfasst den aktuellen Quellstand und Build, nicht die gesamte Git-Historie. [Snipcart-Installation](https://docs.snipcart.com/v3/setup/installation)
- Der Anwendungscode enthält keine direkten Zuweisungen an HTML-Sinks oder Browser-Speicherzugriffe. Der Generator maskiert die neuen Attributwerte und serialisiert Produkt-JSON vor der Einbettung. Externe Links in einem neuen Tab tragen `noopener noreferrer`.
- Das npm-Audit meldete ursprünglich drei betroffene Pakete. Kompatible Updates brachten Vite auf 8.4.1, nanoid auf 3.3.20 und source-map-js auf 1.3.0. Das erneute Audit meldete null bekannte Schwachstellen. npm 11 wies weiterhin auf ein Installationsskript von tsParticles hin; der Build gelang ohne zusätzliche Skriptfreigabe.
- DNS und HTTPS waren für `lateromanaudio.de` erreichbar. Der Actions-Workflow veröffentlicht ausschließlich `dist/`. Bei dieser Veröffentlichungsart wird die Custom Domain über die Pages-Einstellungen verwaltet. [GitHub Pages und Custom Domains](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/troubleshooting-custom-domains-and-github-pages)

## Grenzen der Browserprüfung

Im normalen Edge-Ablauf trat eine Warnung des Software-WebGL-Treibers zu `ReadPixels` auf. Im Testablauf wurden keine unbehandelten JavaScript-Ausnahmen erfasst. Die absichtlich blockierten Testanfragen erzeugen erwartete Netzwerkfehler. Echtes Mikrofon, Live-Checkout, reale Zahlungswege, Anbieter-Dashboards, Search Console und geräteübergreifende Social-Vorschauen wurden nicht verifiziert.

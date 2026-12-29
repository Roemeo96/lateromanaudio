# Arbeitspaket 6a · Technische SEO und GEO

Stand 28.12.2026. Die Änderungen betreffen den lokalen Production-Build. Die öffentliche Website liefert weiterhin die alten Metadaten und PreOrder aus. Es gab keine Veröffentlichung und keine Änderung bei Cloudflare.

## Metadaten und Seitenstruktur

Alle vier Dateien sind auf Englisch (lang=en) und haben je einen absoluten, selbstreferenziellen Canonical unter https://lateromanaudio.de. Die Produktseite verwendet den Root-Pfad. Keine fremdsprachigen Varianten oder hreflang-Verweise.

| Seite | Title vorher | Title danach | Robots unverändert |
|---|---|---|---|
| / | Late Roman Audio &#124; Weltgeist – Dynamics-Controlled Expression Pedal | Weltgeist – Dynamics-Controlled Expression Pedal &#124; Late Roman Audio | Standard, indexierbar |
| /weltgeist-manual.html | Weltgeist &#124; Manual | Weltgeist Expression Pedal Manual &#124; Late Roman Audio | Standard, indexierbar |
| /imprint.html | Imprint &#124; Late Roman Audio | unverändert | noindex, follow |
| /privacy.html | Privacy Policy &#124; Late Roman Audio | unverändert | noindex, follow |

| Meta-Description | Vorher | Danach |
|---|---|---|
| Produkt | Weltgeist transforms your instrument's playing dynamics into expression-pedal control, letting you control compatible effects directly through your performance. | Weltgeist is a dynamics-controlled expression pedal by Late Roman Audio. Use your playing dynamics to control compatible guitar and bass effects pedals. |
| Anleitung | Setup, controls and example signal chains for the Weltgeist expression pedal by Late Roman Audio. | Learn how to connect the Weltgeist expression pedal, check compatibility and set its controls. Includes example signal chains for guitar and bass. |
| Impressum | Publisher and contact information for Late Roman Audio. | unverändert |
| Datenschutz | How Late Roman Audio handles personal data when you visit the website or use the shop. | unverändert |

Titel, Beschreibung und URL werden für Open Graph aus denselben Werten erzeugt. Alle Seiten haben jetzt auch explizite Twitter-Titel und Beschreibungen. Produkt und Anleitung verwenden statt der bisherigen Summary-Karte mit Hochformat eine große Bildkarte mit dem vorhandenen Übersichtsbild SOL_0024.webp (1800 × 1198), Alt-Text und OG-Bildmaßen. Die Rechtstexte erhalten keine Produktbilder. Externe Vorschau und Bildzuschnitt hängen vom jeweiligen Dienst ab.

Produktname und Untertitel bilden gemeinsam die sichtbare H1. Die vorherige separate, visuell ausgeblendete Überschrift entfällt. Die Anleitung hat einen verständlichen H1-Namen und verlinkt auf die Produktseite sowie den Kompatibilitätshinweis. Technische Eigenschaften stehen in nativen Details- und Definitionslisten, die auch ohne Skripte funktionieren. Der Hinweis zur Anleitung nennt Gitarre und Bass. Die vorhandenen Alt-Texte für Übersicht, Detail und Bedienelemente bleiben erhalten. Trennbild und Schlussbild sind dekorativ.

Siehe Googles Empfehlungen zu [Titeln](https://developers.google.com/search/docs/appearance/title-link), [Beschreibungen](https://developers.google.com/search/docs/appearance/snippet) und [KI-Suchfunktionen](https://developers.google.com/search/docs/appearance/ai-features). Es gibt keine zusätzliche KI-Datei oder alternative Crawler-Fassung.

## Produktdaten und Kaufstatus

Vorher enthielt Product einen Namen, ein Bild, eine Kurzbeschreibung, Brand ohne ID und ein Offer über 239,00 EUR mit PreOrder. Der Shop akzeptiert keine Vorbestellungen. [PreOrder](https://schema.org/PreOrder) würde das Gegenteil aussagen.

Jetzt erzeugt [product-schema.mjs](../scripts/product-schema.mjs) aus [product.js](../src/product.js) und der englischen Beschreibung ein statisches [Product](https://schema.org/Product) mit vier Bild-URLs, category Expression Pedal, Beschreibung wie in der Meta-Description, Brand und Organization als Hersteller. IDs sind absolute URLs mit #weltgeist, #brand und #organization. subjectOf verweist auf die Anleitung als [TechArticle](https://schema.org/TechArticle) mit /weltgeist-manual.html#manual und demselben Herausgeber.

Gewicht 300 g als QuantitativeValue mit GRM. Die acht PropertyValue-Einträge übernehmen TS-Eingang, zwei TRS-Expression-Ausgänge, TS-Ausgang, Ausgangsimpedanz, Netzteil, Stromaufnahme, True Bypass und Maße aus der sichtbaren Tabelle. Für 145 mm × 100 mm × 100 mm ist die Achsenfolge nicht ausgewiesen. Keine erfundene Breite, Höhe oder Tiefe. Die interne Warenkorb-ID belegt keine Herstellerartikelnummer. Keine SKU, MPN, GTIN, Bewertung oder Zertifizierung ergänzt.

* **Angekündigt.** Coming soon, sichtbare 239,00 EUR und deaktivierter Kauf bleiben bestehen. Kein Offer, keine Bestandsangabe und kein erfundener Verkaufsstart.
* **Verkauf.** Die bestehende Freigabe available=true erzeugt ein Offer mit #weltgeist-offer, der Kaufsektion, zentralem Preis, Währung und InStock. Erst bei tatsächlicher Bestell- und Lieferbarkeit freischalten.
* **Künftige Sonderfälle.** Vorbestellung und ausverkauft sind keine Zustände des heutigen Shops. Vor Einführung die Konfiguration, sichtbare Beschriftung, Bestelllogik und Tests gemeinsam erweitern. PreOrder nur bei möglicher Vorbestellung, OutOfStock bei einem tatsächlich bestehenden, zeitweise vergriffenen Angebot.

Ohne offers, review oder aggregateRating fehlt eine Voraussetzung für [Google Product Snippets](https://developers.google.com/search/docs/appearance/structured-data/product-snippet). [Merchant Listings](https://developers.google.com/search/docs/appearance/structured-data/merchant-listing) verlangen eine kaufbare Produktseite. Die fehlende Eignung ist beabsichtigt. Ein entsprechender Hinweis im Rich Results Test ist vor Verkaufsstart zu erwarten.

## URL-Prüfung und Redirect-Matrix

Öffentliche Einzelabrufe ohne automatisches Folgen der Weiterleitung. Wo kein Host steht, gilt HTTPS ohne www. Ziel immer https://lateromanaudio.de mit dem angegebenen Pfad. Geschweifte Klammern bezeichnen einzelne geprüfte Alternativen, keine Cloudflare-Syntax.

| Quelle | Live | Empfehlung |
|---|---|---|
| http://lateromanaudio.de/ | 301 auf HTTPS ohne www | beibehalten |
| http://www.lateromanaudio.de/ | 301 auf HTTPS mit www, dann 301 auf / | möglichst direkt 301 auf / |
| https://www.lateromanaudio.de/ | 301 auf / | beibehalten |
| / und /weltgeist-manual.html | 200 | kanonische Ziele beibehalten |
| /index.html | 200, Canonical / | 301 auf / |
| /weltgeist-manual | 200, Canonical mit .html | 301 auf /weltgeist-manual.html |
| /weltgeist-manual/ und /weltgeist-manual.html/ | 404 | 301 auf /weltgeist-manual.html |
| /imprint.html und /privacy.html | 200 | noindex beibehalten |
| /imprint und /privacy | 200, Canonical mit .html | 301 auf jeweilige .html-Datei |
| /imprint/ und /privacy/ | 404 | optional 301 auf jeweilige .html-Datei |
| /{en,de,fr,it,es} jeweils ohne Slash, mit Slash und mit /index.html | 404 | 301 auf / als heutige Produktseite |
| /engineering/weltgeist, /engineering/weltgeist/, /engineering/weltgeist/index.html | 404 | eigenständiger früherer Engineering-Artikel ohne gleichwertigen Ersatz, 404 beibehalten oder bei dauerhafter Entfernung 410 |
| /weltgeist, /weltgeist/, /weltgeist.html, /weltgeist/index.html, /products/weltgeist mit und ohne Slash, /{en,de}/weltgeist mit und ohne Slash | 404 | bei nachgewiesenen alten Produktlinks 301 auf / |
| /manual, /manual/, /manual.html, /weltgeist/manual und /manual/weltgeist jeweils mit und ohne Slash, /{en,de}/weltgeist-manual.html, /weltgeist-manual.pdf | 404 | bei bestätigten Weltgeist-Verweisen 301 auf /weltgeist-manual.html, sonst 404 |

Die fünf Sprachverzeichnisse sind in der Git-Historie der Sitemap belegt. Der Engineering-Artikel ist in 146574a belegt. Die letzten beiden Zeilen sind geprüfte Kandidaten ohne Nachweis früherer Veröffentlichung. Keine pauschale Weiterleitung aller Fehlerseiten. Lokales dist enthält nur vier HTML-Dateien. Vite Preview lieferte bei Accept text/html etwa für /en/, /de/, /weltgeist, /engineering/weltgeist/ und /weltgeist-manual/ die Startseite mit 200. Das ist ein lokaler Fallback und kein produktiver Redirect.

Bei [Cloudflare Single Redirects](https://developers.cloudflare.com/rules/url-forwarding/single-redirects/settings/) genaue Host- und Pfadlisten einsetzen, Pfadregeln vor allgemeiner Hostnormalisierung prüfen, Ziel-Host fest vorgeben und Query-Strings explizit erhalten. Kanonische Pfade ausnehmen. Vor Aktivierung auf Schleifen testen. Nach Aktivierung pro Quelle Status, Location, Anzahl Sprünge und abschließendes 200 prüfen. Siehe [Google zu permanenten Weiterleitungen](https://developers.google.com/search/docs/crawling-indexing/301-redirects) und [Kanonisierung](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls).

## Crawling und Validierung

* [Sitemap](https://lateromanaudio.de/sitemap.xml) und [robots.txt](https://lateromanaudio.de/robots.txt) antworteten mit 200. Die XML-Datei enthält exakt / und /weltgeist-manual.html. Die beiden noindex-Seiten bleiben crawlbar. Keine Änderung der bereits passenden lokalen Dateien erforderlich, entsprechend [Googles Sitemap-Empfehlungen](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap).
* Lokal gilt Allow für alle Pfade. Live ergänzt Cloudflare Content-Signal search=yes,ai-train=no,use=reference und gesonderte Sperren unter anderem für GPTBot und Google-Extended. Keine individuelle Sperre für Googlebot, bingbot oder OAI-SearchBot beobachtet. [OpenAI unterscheidet Suchzugriff und Training](https://developers.openai.com/api/docs/bots). Keine dieser Entscheidungen geändert.
* GET mit jedem dieser drei User-Agent-Namen ergab für /, /weltgeist-manual.html und /robots.txt jeweils 200. Die vier Produktbilder antworteten auf HEAD mit 200. Kein X-Robots-Tag in den geprüften Antworten. User-Agent-Tests beweisen keinen Zugriff von verifizierten Bot-IP-Adressen und keine Aufnahme in einen Index.
* JSON syntaktisch geparst. Lokaler Abgleich mit dem [offiziellen Schema.org-Vokabular](https://schema.org/version/latest/schemaorg-current-https.jsonld) prüfte die Typen sowie 46 Eigenschafts- und Wertzuordnungen einschließlich Vererbung. Keine externe Freigabe durch Google. Sitemap separat als XML geparst. Canonicals, lokale Dateien, Fragmente, strukturierte Bilder und Verknüpfungen gegen dist geprüft.
* npm run qa vorab 19 Node- und 36 Browser-Tests. Neue Prüfungen für Verkaufszustände, Produktidentität und Eigenschaften, Sitemap und Robots sowie zwei Browserprüfungen ohne JavaScript. Metadaten- und Referenztests erweitert. Bei einem Wiederholungslauf brach ein schneller Seitenwechsel den Abruf von buried.png ab. Die Seitentests warten vor dem Wechsel auf offene Ressourcen. Fehlerkontrolle und zehn visuelle Referenzen unverändert.

Abschließendes npm run qa erfolgreich mit 22 Node- und 38 Browser-Tests, insgesamt 60 von 60. Die aktualisierte Asset-Baseline entspricht dem Build mit 8 926 420 Bytes. Alle Größenbudgets bleiben unverändert.

## Checkliste nach Veröffentlichung

1. Öffentliche Quelltexte mit dem geprüften Build vergleichen. HTML, robots.txt, Sitemap und Bilder aus dem CDN prüfen. Alte PreOrder-Antworten gegebenenfalls gezielt aus dem Cache entfernen. In Cloudflare Security Events nach verifizierten Suchbots, Challenges und Sperren filtern. Trainingsregeln beibehalten.
2. In [Google Search Console](https://search.google.com/search-console/) Domain-Property bestätigen. Für Startseite und Manual URL-Prüfung inklusive Live-Test, gerendertem HTML, abrufbaren Ressourcen und gewähltem Canonical durchführen. Für Rechtstexte noindex bestätigen. Aktualisierte URLs bei Bedarf zur Indexierung anfragen.
3. Sitemap einreichen oder den bestehenden Eintrag prüfen. Seitenindexierung, frühere Sitemaps, externe Links und 404-Berichte nach alten Sprach- und Produktpfaden durchsuchen. Redirect-Matrix mit diesen Daten abgleichen und nach Umsetzung erneut testen.
4. Produkt-URL im [Schema Markup Validator](https://validator.schema.org/) und [Rich Results Test](https://search.google.com/test/rich-results) prüfen. Die beiden Prüfziele getrennt bewerten. Produktberichte nach dem nächsten Crawl kontrollieren.
5. In [Bing Webmaster Tools](https://www.bing.com/webmasters/help/url-inspection-55a30305) Website bestätigen, Sitemap einreichen, beide URLs prüfen und Crawlfehler sowie historische Pfade abgleichen.
6. Erst bei Verkaufsstart Kaufablauf, Bestand, Preis, Währung, Versand, Rückgabe und tatsächlich vorhandene Produktkennungen prüfen. Offer erneut validieren. Im [Merchant Center](https://merchants.google.com/) Domain bestätigen, Produktquelle einrichten und Diagnosen mit Website und Checkout vergleichen.

Es wurden weder Konten verwendet noch Einreichungen, CDN-Regeln oder Deployments ausgelöst. Aussagen über tatsächliche Indexierung, Rankings oder KI-Zitate erfordern spätere externe Beobachtung.

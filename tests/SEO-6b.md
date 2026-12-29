# Weltgeist · Suchstrategie und Ratgeber

Stand 28.12.2026, lokaler Build. Die URLs sind Veröffentlichungsziele. Es wurden keine Seiten veröffentlicht, Konten abgefragt oder externen Kontakte angeschrieben.

## Suchintention und Zielseite

Qualitative Stichprobe mit elf englischen Websuchen. Ausgewertet wurden Seitentypen und der konkrete Informationsbedarf. Treffer ändern sich je nach Land, Zeitpunkt und Suchsystem. Die Zuordnung ist eine Arbeitshypothese. Es liegen keine gemessenen Suchvolumina, Schwierigkeitswerte oder eigenen Rankingdaten vor.

| Suchanfrage | Wahrscheinlicher Bedarf | Primäres Ziel |
|---|---|---|
| Expression Pedal | Gemischt, Begriff verstehen oder Modelle vergleichen | Grundlagen, anschließend Produkt |
| Guitar Expression Pedal | Kommerziell bis kaufnah, Effekt oder Controller für das Board auswählen | Produkt und Gitarrenbeispiel im Grundlagenartikel |
| Bass Expression Pedal | Kommerziell, Filtersteuerung oder Mehrfachfunktion gesucht | Bassbeispiel im Grundlagenartikel, danach Kompatibilität |
| Dynamic Expression Pedal | Vergleich von anschlagabhängigen Effekten und externen Controllern | Produkt, Abschnitt Why Weltgeist |
| Dynamics-Controlled Expression Pedal | Produktspezifisch, Funktionsprüfung und mögliche Kaufabsicht | Produkt, Simulation und Verfügbarkeit |
| Automatic Expression Pedal | Mehrdeutig, zeitgesteuerter Sweep oder Reaktion auf das Eingangssignal | Grundlagen, Vergleich Fuß und Spieldynamik |
| Hands-Free Expression Pedal | Alternative Steuerung für die Bühne, Vergleich | Grundlagen und Simulation |
| Envelope Follower Expression Pedal | Technisch, Signalpegel in Parameterbewegung übersetzen | Grundlagen und Manual mit Signalweg |
| Expression Pedal Compatibility | Technische Prüfung vor dem Kauf oder Fehlersuche | Kompatibilität, Prüfliste |
| How Does an Expression Pedal Work? | Definition und Bedienung | Grundlagen |
| Expression Pedal TRS Wiring | Technisch, Wiper, Polarität und Steckerbelegung | Kompatibilität, TRS-Tabelle |

Die Ergebnisse umfassten [Händlerkategorien](https://www.guitarguitar.co.uk/pedals/expression/), [kombinierte Bass-Controller](https://www.hotone.com/products/press/bass-press), [Handbücher](https://manuals.lehle.com/web/1032/Lehle-Dual-Expression_Manual_EN_v1.0.2.pdf#page=6), [dynamikabhängige Effekte](https://www.youtube.com/watch?v=pHXtmuz64P8) und [Hersteller-Support](https://www.strymon.net/faq/what-expression-pedal-can-i-use/). Bei „automatic“ waren die Ergebnisse besonders uneinheitlich. Weltgeist wird weder als programmierbarer Zeitsweep noch als universelles Volume/Wah-Pedal beschrieben. Die Anfrage zum konkreten Produkttyp lieferte auch einen Verweis auf den früheren Pfad /en/. Dessen Live-404 aus [6a](SEO.md) sollte priorisiert geprüft werden. Der Treffer belegt keine heutige Google-Indexierung.

## Änderungen im Build

* **Produktseite.** H1, Einstieg, Produktfotos und sichtbarer Preis bleiben bestehen. „Why Weltgeist?“ vergleicht Fußbewegung und Signalpegel mit einem Flanger-Beispiel. Der Anschlusshinweis fordert zur Prüfung von EXP-Belegung und Widerstand vor dem Anschließen auf. Die bisherigen Links zur Anleitung wurden unter Technical Details um zwei gleichrangige Textlinks ergänzt. Hauptnavigation, Bestellstatus und Produktdaten bleiben unverändert.
* **Grundlagen.** Ziel /what-is-an-expression-pedal.html, Title „How Does an Expression Pedal Work? | Late Roman Audio“. Beschreibung „Learn how a foot pedal controls guitar and bass effects, how expression differs from volume and wah, and when playing dynamics can replace foot movement.“ Die getrennten Wege für Audio und Steuerung, ein Delay-Hörversuch, Volume und Wah, Filterakzente beim Bass und die Grenzen eines Hüllkurvenfolgers stehen vor dem Produktbeispiel. Links führen zu Produkt, Simulation, Manual und Kompatibilität.
* **Kompatibilität.** Ziel /expression-pedal-compatibility.html, Title „Expression Pedal Compatibility and TRS Wiring | Late Roman Audio“. Beschreibung „Check TRS wiring, potentiometer resistance, polarity and calibration before connecting an expression pedal. Learn how EXP inputs differ from CV inputs.“ Vergleich zweier Wiper-Belegungen, Beispielrechnung für eine lineare Widerstandsbahn, CV-Abgrenzung und fünf Prüfschritte. Verweise auf Grundlagen, Produkt, Kompatibilitätshinweis und Manual.
* **Technik.** Gemeinsame [Artikelvorlage](../templates/partials/guide.html), bestehender Header, Footer, Typografie, Papiertextur und Farbvariablen. [Seitendefinitionen](../scripts/pages.mjs) liefern Überschrift, Titel und Beschreibung. Statische HTML-Links, absolute selbstreferenzielle Canonicals unter https://lateromanaudio.de, englisches lang, Open Graph article und Social-Karte. Beide Seiten enthalten [TechArticle](https://schema.org/TechArticle) mit URL, eigener #article-ID, mainEntityOfPage, headline, description, inLanguage, Late Roman Audio als publisher und Verweis auf /#weltgeist. Keine ungeprüfte persönliche Autorenschaft, Datumsangabe oder Bewertung. Reale Daten erst ergänzen, sobald redaktionell bestätigt und sichtbar. Keine spezielle KI-Fassung. Siehe [Google zu Artikeln](https://developers.google.com/search/docs/appearance/structured-data/article) und [KI-Suchfunktionen](https://developers.google.com/search/docs/appearance/ai-features).

## Fachliche Nachweise und Grenzen

* [LEHLE, S. 6](https://manuals.lehle.com/web/1032/Lehle-Dual-Expression_Manual_EN_v1.0.2.pdf#page=6) zur externen Parametersteuerung und [BOSS](https://articles.boss.info/order-of-operation-a-guide-to-bass-effects-signal-chain/) zur Effektkette beim Bass.
* [Electro-Harmonix](https://www.ehx.com/wp-content/uploads/2023/03/ehx-expression.pdf) dokumentiert zwei Wiper-Belegungen und einen 10-kΩ-Controller. [Strymon](https://www.strymon.net/faq/what-expression-pedal-can-i-use/) nennt in seiner FAQ eine Empfehlung ab 25 kΩ. Die Zahlen beschreiben verschiedene Seiten der Schnittstelle. Keine davon ist eine Angabe zum Widerstand von Weltgeist.
* [Red Panda](https://www.redpandalab.com/blog/control-voltage-cv-with-red-panda-pedals/) erläutert gerätespezifische Steuerspannungen und Leitungsbelegung. [Line 6](https://kb.line6.com/pod-hd500x-hd500-pedal-calibration) dient ausschließlich als Kalibrierbeispiel eines eingebauten Pedals.
* Weltgeist-Aussagen stammen aus [Produktkonfiguration](../src/product.js), [Bedienhinweisen](../src/i18n/en.js) und [Manual](../templates/weltgeist-manual.html). Beispiele für Klangverläufe sind vorgeschlagene Einstellungen. Keine konkrete Kombination wurde in diesem Arbeitspaket elektrisch oder klanglich getestet.

**Vom Hersteller zu klären.** Für beide EXP-Ausgänge Tip/Ring/Sleeve je Invert-Stellung dokumentieren. Endwiderstand und Verlauf über den Stellweg, zulässige Referenzspannung und Belastung, gemeinsames Masseverhalten bei zwei Empfängern sowie Verhalten bei Bypass und Stromausfall prüfen. Feststellen, ob sich für eine Kalibrierung reproduzierbare Endpunkte halten lassen. Keine numerischen Grenzwerte, galvanische Trennung oder universelle Kompatibilität aus der Software-Simulation ableiten.

## Aufnahmeplan für die acht vorgesehenen Demos

Die Titel sind redaktionelle Vorschläge für künftige Aufnahmen. Jede Zeile benennt eine zu prüfende Hörfrage. Texte erst nach Sichtung der tatsächlich aufgenommenen Passage veröffentlichen.

| Arbeitstitel | Vergleich und Inhalt der späteren Beschreibung |
|---|---|
| Weltgeist — Tremolo Rate Under Your Picking Hand | Gleicher Akkord, erst weich, dann hart. Ändert sich der Abstand der Lautstärkepulse bei gleicher Tiefe? |
| Weltgeist — Flanger Speed on a Sustained Chord | Festes Tempo gegen dynamische Rate. Den Verlauf der Schwebung im Ausklang beschreiben. |
| Weltgeist — Bass Accents and Low-Pass Cutoff | Dieselbe Bassfigur mit schwachen und betonten Noten. Höhenanteil und Rückkehr vor der nächsten Note vergleichen. |
| Weltgeist — Shaping a Guitar Swell | Kurze und lange Anstiegszeit bei derselben Phrase. Auf den hörbaren Anschlag und das Überlappen der Noten achten. |
| Weltgeist — Delay Modulation Depth | Zeit und Feedback festhalten. Auf die Tonhöhenschwankung der Wiederholungen achten. |
| Weltgeist — Reverb Modulation on the Decay | Dieselbe Hallfahne mit fester und dynamischer Modulation vergleichen. Modulation und Hallpegel getrennt beschreiben. |
| Weltgeist — Moving Delay Time with an Accent | Kurze Einzeltöne, dann Akzent. Zeitabstand und eventuelle Tonhöhenübergänge des getesteten Delays dokumentieren. |
| Weltgeist — Phaser Rate Across a Phrase | Dieselbe Phrase mit fester und dynamischer Rate. Bewegung der Filterkerben anhand der hörbaren Sweep-Geschwindigkeit erklären. |

Je Demo möglichst dieselbe eingespielte Spur bei vergleichbarem Ausgangspegel verwenden. Erst trocken, dann Effekt mit fixer Einstellung, dann dynamische Zuordnung. Instrument, Signalreihenfolge, Empfänger samt Firmware, Parameterbereich, Invert, Rise/Fall und eventuelle Nachbearbeitung angeben. Beschreibung mit Hörfrage beginnen, die tatsächlichen Zeitmarken und den passenden Ratgeber verlinken. Gesprochene Passagen nach Aufnahme transkribieren und korrigieren. Bei rein musikalischen Abschnitten zeitbezogene Hörhinweise als solche kennzeichnen. Untertitel und Transkript neben dem zugänglichen Video anbieten.

Erst nach Veröffentlichung [VideoObject](https://developers.google.com/search/docs/appearance/structured-data/video) aus verifizierten Angaben erzeugen. Tatsächlicher Titel, erreichbares Vorschaubild, erstes Veröffentlichungsdatum mit Zeitzone, Beschreibung, gemessene Dauer und passende contentUrl oder embedUrl. Keine Daten für leere Slots erzeugen. Bei späterem eigenständigem redaktionellem Nutzen eine [Videoseite mit dem Video als Hauptinhalt](https://developers.google.com/search/docs/appearance/video) prüfen. Die heutige Galerie allein garantiert keine Videoindexierung.

## Externe Maßnahmen in Reihenfolge

1. **Vor Freigabe.** Technische Aussagen durch die Hardwareentwicklung prüfen lassen. Eine Testkarte je Empfänger anlegen mit Modell, Revision, Firmware, Quelle der elektrischen Anforderungen, Kabel, Modus, Invert, Zielparameter, Mindest- und Höchstwert, Verlauf, Wiederholbarkeit und Zubehör. Erst elektrisch freigegebene Kombinationen praktisch prüfen. Ergebnisse getrennt als getestet, eingeschränkt, ungeprüft oder ungeeignet dokumentieren. Auch Fehlschläge mit Bedingungen festhalten.
2. **Bei Veröffentlichung.** Beide Canonicals samt Sitemap in Google Search Console und Bing Webmaster Tools prüfen. Status, gerenderten Inhalt, gewählte Canonicals und frühere Sprachpfade kontrollieren. Die [Redirect-Matrix](SEO.md) mit realen Verweisen abgleichen. Messbeginn und alle späteren Textänderungen datieren.
3. **Erste Belege.** Einen Bassfilter- und einen Gitarrenvergleich auf YouTube mit dokumentierter Signalkette veröffentlichen. Je einen Musiker für Bass und Gitarre sowie einen auf Pedaltechnik spezialisierten Creator für unabhängige Versuche auswählen. Auf bereits veröffentlichte vergleichbare Tests achten. Leihstellung und Bedingungen offenlegen. Kein positives Urteil oder Link als Gegenleistung verlangen.
4. **Fachmedien.** Redaktionell passende Gitarrenblogs, Bassmedien und Effekttechnik-Redaktionen einzeln ansprechen. Messprotokoll, freigegebene Fotos, Signalweg, Bedienungsanleitung und Grenzen bereitstellen. Für Anschlussfragen direkt die TRS-Tabelle anbieten. Redaktionelle Verweise aus dem Nutzwert entstehen lassen. Keine Linkkäufe, erzwungenen Ankertexte oder automatisierten Beiträge.
5. **Erst bei tatsächlicher Bestellbarkeit.** Preis, Bestand, Versand, Rückgabe und Identifikatoren mit Checkout und sichtbarer Produktseite abgleichen. Merchant Center einrichten, Datenquelle prüfen und Produktdiagnosen beobachten. Bis dahin bleibt Coming soon ohne Offer bestehen.

## Erfolgsmessung

* Vor Veröffentlichung die vorherigen 28 Tage für bestehende URLs sichern. Neue Seiten haben vor dem Start keine eigene Vergleichsperiode. Nach 7 Tagen Erreichbarkeit und Indexierung prüfen, nach 28 Tagen erste Daten sichern und nach 56 Tagen zwei vollständige Zeitfenster vergleichen. Bei kleinen Stichproben auf 90 Tage erweitern.
* [Google Search Console](https://support.google.com/webmasters/answer/7576553?hl=en) und [Bing Search Performance](https://www.bing.com/webmasters/help/search-performance-c680da36) getrennt auswerten. Pro URL, Land, Gerät und Suchbegriff Impressionen, Klicks und CTR erfassen. Durchschnittsposition nur im Kontext derselben Gruppe bewerten. Markenbegriffe Weltgeist und Late Roman Audio von Grundlagen, Verdrahtung sowie Dynamik trennen.
* Hohe Impressionen bei wenigen Klicks geben Anlass, Suchabsicht und angezeigten Titel zu prüfen. Bei unpassender Zielseite die internen Links und die konkrete Antwort kontrollieren. Bei fehlenden Impressionen zuerst Indexierung, Canonical und Crawlfehler prüfen. Je Änderung nur eine klar benannte Hypothese auswerten.
* Falls verfügbar, [Bing AI Performance](https://blogs.bing.com/search/2026/6/New-AI-Visibility-Insights-in-Bing-Webmaster-Tools-Intents-Topics-Citation-Share-Compare/) getrennt für Quellenverweise und zitierte URLs verwenden. Sichtbare Zitate, Suchklicks und tatsächliche Besuche getrennt zählen. Optional monatlich dieselben englischen Fachfragen mit Datum, System, Region und verlinkter Quelle protokollieren. Einzelantworten sind keine Reichweitenmessung. Keine neue Analyse- oder Trackingsoftware eingebaut.

## Qualitätssicherung

Vorher 22 Node- und 38 Browser-Tests. Abschließend 23 und 42 bestanden. Die zwei zusätzlichen Seiten werden automatisch in den Seitenprüfungen erfasst. Hinzu kommen zwei Tests ohne Seiten-JavaScript und ein Test der Artikeldaten. Die Link-, Metadaten-, Überschriften- und Sitemap-Prüfungen decken sechs HTML-Dateien und vier indexierbare Ziele ab. Beide Artikel bei 320, 390, 768, 1024 und 1440 CSS-Pixeln auf Überläufe geprüft. Bei 390 px zusätzlich Einstieg und Tabelle visuell geprüft.

Der erste Entwurf veränderte die Höhe zweier Absätze und damit den 320-px-Ausschnitt der Regler. Nach Kürzung stimmen die Absatzhöhen auf allen fünf Breiten mit dem Ausgangsstand überein. Alle zehn bestehenden Referenzbilder blieben unverändert. Kein Eingriff in Simulation, Modell, Viewer-Funktionen oder Kaufsteuerung.

HTML insgesamt 73 214 → 93 056 Bytes. Davon 9 287 und 10 312 Bytes für die Ratgeber sowie 243 zusätzliche Bytes auf der Produktseite. Das HTML-Budget steigt von 80 000 auf 100 000 Bytes, mit 6 944 Bytes Reserve. Die neue gemeinsame Artikel-CSS umfasst 1 372 Bytes. Keine zusätzliche JS-Datei oder Bibliothek. Sämtliche anderen Budgets unverändert. Gesamtbuild 8 947 873 Bytes.

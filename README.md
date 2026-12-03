# Gruppenbuch.

Eigenständiges, lokal gespeichertes Gruppenbuch für Unterricht und Förderung. Warmes Beige, Eukalyptus-Farbtöne, dunkler Kopfbereich und abgerundete Klassenkacheln und lokal mitgelieferter Permanent-Marker-Schrift. Ohne Konto, Firebase oder externe Daten-API.

## Auf GitHub Pages einschalten

Im Repository **Settings → Pages → Build and deployment** auswählen:

- Source: **Deploy from a branch**
- Branch: **main**
- Folder: **/ (root)**
- **Save**

Danach lautet die Adresse: https://markuspetrovicmp-cloud.github.io/Gruppenbuch/
Die Großschreibung des Repository-Pfads beibehalten. Nach erfolgreicher Bereitstellung im Browser öffnen und zum Startbildschirm hinzufügen. Beim ersten Öffnen braucht die App Internet, um ihre Offline-Dateien zu speichern.

## Benutzung

1. Klasse anlegen; Namen und Farbton kannst du später ändern.
2. Klasse öffnen und **Eintrag** wählen. Das tatsächliche Datum der Förderung angeben.
3. **Integrativ in der Klasse** blendet das Kinderfeld aus. Notizen bleiben immer verfügbar; bereits eingetragene Namen bleiben beim Umschalten erhalten.
4. Mehrere Einträge am selben Tag sind möglich. Die aktuelle Kalenderwoche ist aufgeklappt, vergangene Wochen lassen sich öffnen.
5. Einträge antippen zum Bearbeiten oder Löschen. Eine ganze Klasse lässt sich über **Klasse bearbeiten** löschen; beides mit verständlicher Bestätigung.
6. **PDF exportieren** erstellt einen lokalen Bericht pro Klasse und Schuljahr (September bis August), optional mit deinem Namen und der Schule.

## Datenspeicherung und Datenschutz

Alle eingegebenen Klassen, Kindernamen und Notizen bleiben in `localStorage` dieses Browsers. Zusätzliche lokale Wiederherstellungsstände liegen in IndexedDB. Es gibt keinen Daten-Upload, keine Analyse, keine externen Schriftarten und keine Synchronisierung. Auf GitHub liegt nur der Programmcode. Der Abruf der App-Dateien verursacht die üblichen Verbindungen zum Hosting-Anbieter, überträgt aber keine Gruppenbucheinträge. Ein Content-Security-Policy-Meta-Tag beschränkt Skripte und Verbindungen auf die eigene Herkunft.

Die Daten sind **nicht zusätzlich durch die App verschlüsselt**. Das Gerät mit Bildschirmsperre schützen. GitHub Pages-Projekte unter derselben Domain teilen einen Browser-Ursprung: andere eigene Apps dort gehören zur selben technischen Vertrauensgrenze. Für den Einsatz im Kollegium mit echten Schülerdaten ist eine eigene Herkunft/Domain sinnvoll; die schulischen Vorgaben zur Geräte- und Datennutzung müssen geklärt sein.

Browserdaten löschen, privater Modus, Speicherbereinigung oder Geräteverlust können lokale Daten entfernen. Lokale Sicherungsstände sind kein externes Backup.

## Backups

Die App aktualisiert einen Tagesstand nach Änderungen: maximal 14 Tagesstände und 5 Stände vor Löschen/Wiederherstellen. Unter **Einstellungen** lassen sie sich zurückholen. Die automatische Sicherung läuft bei Benutzung, nicht bei geschlossener App im Hintergrund.

Über **Backup** eine JSON-Datei herunterladen und getrennt vom Handy aufbewahren. Nach sieben Tagen ohne angestoßenen Backup-Download erinnert die App beim Benutzen daran. Der Browser entscheidet über Speicherort/Download-Dialog; die App kann nicht überprüfen, ob du die Datei tatsächlich aufbewahrt hast. Exportierte JSON-Dateien und PDFs enthalten die ausgewählten Daten im Klartext: bewusst speichern/weitergeben.

Ein eigenes Backup ersetzt den vorhandenen Stand nach Bestätigung. Ein `einkauf-v1`-Backup aus Liste ergänzt ausschließlich Gruppenbücher. Da frühere Einträge nur Kalenderwochen enthielten, werden sie als **Datum ergänzen** markiert. Erst nach Bestätigung des konkreten Tags erscheinen sie im PDF. Die alte Listen-App bleibt unverändert.

## Diktieren

Die eingebaute Taste verwendet ausschließlich browserseitig ausdrücklich erzwungene lokale Erkennung (`processLocally = true`). Sie prüft die Unterstützung und das deutsche Sprachpaket. Falls nötig kann das Sprachpaket nach gesondertem Antippen geladen werden. Es gibt **keinen Rückfall auf serverseitige Erkennung**. Verfügbarkeit hängt von Browser und Betriebssystem ab; iOS-/Android-Unterstützung ist nicht pauschal zugesichert. Als Alternative bleibt die Diktierfunktion der Tastatur, deren Datenverarbeitung außerhalb der Kontrolle dieser App liegt.

## Updates und technische Prüfung

Buildloses HTML/CSS/JavaScript. Keine Installation oder Build-Pipeline nötig. Service Worker lädt ausschließlich mitgelieferte statische App-Dateien. Bei Änderungen dessen Cache-Version erhöhen. Ein Update wird erst per Button aktiviert, damit offene Entwürfe nicht verschwinden.

Tests: `node --test tests/*.test.cjs`
Syntax: `node --check app.js` (ebenso model.js, snapshots.js, school-pdf.js, sw.js).

Datenmodell und Offline-/Datenschutz-Verträge sind automatisiert geprüft. Ein vollständiger Funktionstest auf echten iPhones und Android-Handys, einschließlich Download, Installation und lokaler Spracherkennung, steht noch aus. PDF-Inhalte werden lokal als Bildseiten eingebettet; Text ist im PDF nicht durchsuchbar.

## Gestaltung

Marker-Schrift für Titel und Klassen (20 px auf der Standard-Schriftgröße, angelehnt an die Listen-App), Systemschrift mit 16 px für Einträge. Klassenübersicht und geöffnete Klasse bilden getrennte Ansichten; mit dem oberen Einklapp-Pfeil kommst du zurück. PDF und Backup bleiben direkt erreichbar. Die Schriftdatei liegt lokal im Repository und wird offline gespeichert, Lizenz: Permanent-Marker-LICENSE.txt.

## App teilen

Unterhalb von PDF und Backup öffnet **App teilen** einen QR-Code. Link kopieren, System-Teilen (falls unterstützt) und QR-Code speichern sind direkt verfügbar. Der QR-Code ist als lokale Datei auch offline verfügbar. Geteilt wird ausschließlich die öffentliche App-Adresse, nie Klassen, Namen oder Einträge. Zum erstmaligen Öffnen auf dem empfangenden Gerät ist Internet nötig.

## PDF-Gestaltung

Der Bericht verwendet einen ruhigen A4-Satzspiegel: Titel mit Marker-Schrift, optionale Schul-/Namensangaben, dezente Wochenbänder, klare Datumsüberschriften, getrennte Dokumentationsabschnitte und Seitenzahlen. Kurze Einträge bleiben möglichst auf einer Seite; lange Notizen werden mit Datum und Fortsetzungskennzeichnung umgebrochen. Der Hintergrund bleibt weiß für sparsame Ausdrucke. Alle Inhalte entstehen weiter ausschließlich auf dem Gerät.

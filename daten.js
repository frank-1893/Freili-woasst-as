const THEMEN = {
 aktuell:['Aktuelle Themen','#00708f','#ffe14d'],
 geschichte:['Geschichte','#cf2c17','#f3b8c6'], politik:['Politik','#1f3fd6','#c3d0ff'], welt:['Weltlage','#0b4f6c','#f2b134'], wirtschaft:['Wirtschaft','#5a1846','#ffb38a'],
 essen:['Essen und Ernährung','#8a3d00','#ffd97a'], natur:['Natur und Medizin','#0f6146','#c4ecab'], technik:['Technik','#123b3f','#e2f04c'], alltag:['Alltagstechnik','#2c3a4a','#ff9d5c'], denken:['Denken und Glauben','#4b2a8c','#e3c8f7'], kunst:['Kunst und Literatur','#a80f56','#ffd24a'], all:['Planeten und Universum','#1c1f5e','#ffcf5c'] };
// Ruhige Farben für Themen, zu denen Plakatfarben und Dialekt nicht passen
const ERNST = ['', '#2f2d32', '#d9d4d0'];
// Zwischenüberschriften und Wegleiste, bisher nur für Essen und Ernährung
// Beginnt ein Name mit #, steht davor eine große Überschrift: '#Epoche|Abschnitt'
const BEREICHE = { all: ['Das große Bild', 'Planeten', 'Sterne und Schwarze Löcher', 'Ursprung und Leben'], geschichte: ['#20. Jahrhundert|Überblick', 'Erster Weltkrieg und Umbruch', 'Weimarer Republik', 'NS-Zeit und Zweiter Weltkrieg', 'Deutschland nach 1945', 'Kalter Krieg', 'Die Welt nach 1989', '#19. Jahrhundert|', '#Davor|'], aktuell: ['Weltpolitik', 'Deutschland'], essen: ['Das große Bild', 'Was die Welt isst', 'Wie es entsteht', 'Was im Körper passiert', 'Was dahintersteckt', 'Auf Feld, Wiese und Hof'] };
const WEGE = { essen: ['Feld', 'Verarbeitung', 'Körper', 'Welt'] };
// Kurze Namen für die Kacheln der Startseite
const KURZ = { essen: 'Essen', natur: 'Natur', alltag: 'Alltag', denken: 'Denken', kunst: 'Kunst' };
const REIHE = ['w1','avdepot','kuba26','satt','weltall','jahr20','rente','bismarck','gesetz','rund','feld','nach89','heizung','magdeburg','hormus','w2','raps','baum','pflanzen','solar','sterne','inflation','getreide','ww1','haushalt','wlan','iran26','usa','hafer','milch','loch','wehrdienst','uno','jugo','acker','rom','franz','klaer','mais','wiese','links','lenin','koerper','impfung','urknall','w3','kanzler','apartheid','gps','ruebe','wald','teller','evolution','kuehlen','ki','w4','wahl','wechsel','obst','herd','klima','allein','diktatur','finanz','china89','akku','juli14','mona','wind','nato','ukraine','biogas','w5','schia','shoa','karlsruhe','widerstand','ruanda','taiwan','eauto','krieg2','kant','kuba','eu','hiroshima','glasfaser','teilung','k1','strom','k2','mauer','nahost','k3','schulden','k4','faust','k5'];
const BA = n => `Foto: Bundesarchiv, Bild ${n} / CC-BY-SA 3.0, eingefärbt`;
// [Alternativtext, Nachweis, Bildausschnitt]
const BILDER = {
 scheid:['Menschen schwenken Hüte vor einem Balkon des Reichstags','Reichstag, 9. November 1918 (laut Wikimedia). Foto: Erich Greiser, gemeinfrei','50% 40%'],
 matrosen:['Gruppe von Matrosen mit einer Tafel des Soldatenrats',BA('183-J0908-0600-002'),'50% 40%'],
 versailles:['Tausende Menschen vor dem Reichstag','Massendemonstration gegen den Vertrag, Berlin, 15. Mai 1919. Gemeinfrei','50% 40%'],
 geld:['Ein Mann beklebt eine Wand mit Ein-Mark-Scheinen',BA('102-00104'),'50% 45%'],
 geldsack:['Männer mit Taschen warten in der Reichsbank auf Geld','Reichsbank in Berlin, Juli 1923. '+BA('102-00131'),'50% 60%'],
 tanz:['Tanzende Menschen beim Sechstagerennen in Berlin','Berlin, November 1927. '+BA('102-05044'),'50% 40%'],
 invalide:['Kriegsversehrter bittet auf der Straße um Geld','Berlin, 1923. '+BA('146-1972-062-01'),'50% 40%'],
 arm:['Menschen bei einer Armenspeisung in Berlin','Berlin, 1931. '+BA('183-T0706-501'),'50% 40%'],
 kabinett:['Hitler sitzt zwischen Göring und Papen, dahinter weitere Minister','30. Januar 1933. '+BA('183-H28422'),'50% 30%'],
 mauer:['Menschen stehen auf der Mauer vor dem Brandenburger Tor','Brandenburger Tor, November 1989. Foto: unbekannt, Reproduktion: Lear 21 / CC BY-SA 3.0, eingefärbt','50% 40%'],
 mauerbau:['Bauarbeiter setzen Betonblöcke für die Mauer','Berlin, August 1961. Foto: Bundesarchiv, Bild 173-1321 / Helmut J. Wolf / CC-BY-SA 3.0, eingefärbt','50% 50%'],
 bastille:['Die Festung Bastille wird gestürmt, Rauch steigt auf','Jean-Pierre Houël, 1789. Gemeinfrei, eingefärbt','50% 60%'],
 sarajevo:['Zeichnung: Ein Mann schießt auf Franz Ferdinand und Sophie im offenen Wagen','Zeichnung von Achille Beltrame, 12. Juli 1914, frei nachempfunden. Gemeinfrei, eingefärbt','50% 22%'],
 kuba:['Luftbild mit markierten Raketenstellungen','Sagua la Grande, 17. Oktober 1962. Foto: US Air Force, gemeinfrei, eingefärbt','50% 60%'],
 frauen:['Frauen mit Schildern, eines sagt: President Kennedy be careful','Friedensdemonstration in New York, 1962. Foto: Phil Stanziola, Library of Congress, gemeinfrei, eingefärbt','50% 20%'],
 brandt:['Porträt von Willy Brandt','Willy Brandt, Aufnahme von 1980. Foto: Bundesarchiv, B 145 Bild-F057884-0009 / Engelbert Reineke / CC-BY-SA 3.0, eingefärbt','50% 36%'],
 unrat:['Der leere Saal des Sicherheitsrats mit rundem Tisch','New York, 2014. Foto: Neptuul / CC BY-SA 3.0, eingefärbt','50% 55%'],
 nato:['Konferenzsaal mit Delegierten und Fahnen','Paris, Mai 1955: Die Bundesrepublik wird aufgenommen. Foto: Bundesarchiv, B 145 Bild-P098967 / CC BY-SA 3.0 DE, eingefärbt','50% 50%'],
 karlsruhe:['Rote Richterroben hängen an einem Garderobenständer','Roben am Bundesverfassungsgericht, 2008. Foto: Evilboy / CC BY-SA 3.0 DE, eingefärbt','50% 45%'],
 dday:['Soldaten waten aus einem Landungsboot durch das Wasser zum Strand','Omaha Beach, 6. Juni 1944. Foto: Robert F. Sargent, US-Küstenwache, gemeinfrei','50% 45%'],
 dresden:['Steinerne Figur blickt über eine völlig zerstörte Stadt','Dresden, Herbst 1945. Foto: Richard Peter, Deutsche Fotothek / CC BY-SA 3.0 DE','50% 30%'],
 jalta:['Churchill, Roosevelt und Stalin sitzen nebeneinander, dahinter Offiziere','Churchill, Roosevelt und Stalin in Jalta, Februar 1945. Foto: US-Regierung, gemeinfrei, eingefärbt','50% 55%'],
 juni17:['Sowjetischer Panzer auf einer Straße, dahinter Menschen mit Fahrrädern','Ost-Berlin, 17. Juni 1953. Foto: Bundesarchiv, B 145 Bild-F005191-0040 / CC BY-SA 3.0 DE, eingefärbt','35% 60%'],
 rabin:['Rabin und Arafat geben sich die Hand, Clinton steht mit ausgebreiteten Armen dahinter','Washington, 13. September 1993. Foto: Vince Musi, Weißes Haus, gemeinfrei','55% 30%'],
 mona:['Die Mona Lisa von Leonardo da Vinci','Leonardo da Vinci, um 1503 bis 1506, Louvre. Gemeinfrei','50% 22%'],
 reichstag:['Das Reichstagsgebäude in Berlin','Foto: Jürgen Matern / CC BY-SA 3.0, eingefärbt','50% 50%'] };
// Fotos, die noch nicht im Ordner img liegen; dann springt das gezeichnete Motiv ein
for (const b of ['tanz','arm','reichstag']) BILDER[b].fehlt = true;

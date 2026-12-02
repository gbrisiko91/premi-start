---
titolo: "Analogue 3D: firmware 1.7.0 ger överklockningen Unleashed+ och 32-bitarsfärg"
titolo_seo: "Analogue 3D firmware 1.7.0: överklockning och True Color"
sommario: "Analogue 3D uppdateras till firmware 3Dos 1.7.0: den experimentella överklockningen Unleashed+, True Color i 32 bitar och ett virtuellt Controller Pak."
slug: "analogue-3d-firmware-1-7-0-overklockning"
---

**Analogue** har släppt firmware 3Dos 1.7.0 till **Analogue 3D**, företagets FPGA-konsol som kör originalkassetter till Nintendo 64. Uppdateringen är daterad den 27 november och lägger till en ny överklockningsprofil, en omarbetad hantering av 32-bitarsfärg och ett virtuellt Controller Pak för sladdanslutna handkontroller.

Den kommer drygt en vecka efter version 1.6.0, som gav wifi och automatiska uppdateringar och som vi skrev om i vår [artikel om firmware 1.6.0 till Analogue 3D](/articoli/analogue-3d-firmware-wifi/).

## Unleashed+, den experimentella överklockningen i Analogue 3D

Den största nyheten heter Unleashed+. Enligt de officiella versionsanteckningarna är det en avancerad överklockningsprofil som ska ta bort flaskhalsarna i minne och bandbredd hos originalhårdvaran. Den påverkar flera delar av maskinen: processorn får större läs- och skrivbuffertar, RDP kan rita pixlar direkt i DDR-minnet, RSP och video arbetar med större DMA-block och RDRAM svarar med kortare latens.

Analogue markerar funktionen som experimentell och varnar för att vissa spel kan bete sig oväntat. Det är bäst att aktivera den ett spel i taget och se hur det fungerar.

## True Color och ingen mer dithering i 16 bitar

Den andra nyheten är True Color, en ny färgpipeline som behåller full 32-bitarsprecision i alfakanalen och tar bort de ditheringmönster som är typiska för 16-bitarsfärg. Den aktiveras automatiskt när man väljer alternativet för 32-bitarsfärg.

Samma uppdatering rättar också ett problem i den föregående versionen som gällde just 32-bitarsfärg och genomskinlighetseffekter.

## Virtuellt Controller Pak och färgtemperatur

Med sladdanslutna handkontroller kan man nu använda ett virtuellt Controller Pak, som aktiveras i menyn Configure eller i spelmenyn under Hardware. Det finns också ett alternativ, Color Temperature, som gör det möjligt att för varje spel ställa in kalibreringen på 9300K som är typisk för CRT-skärmar.

Bland de mindre rättelserna finns ett kontrollproblem i Bass Rush: ECOGEAR PowerWorm Championship och ett i den japanska versionen av Daikatana av John Romero. Firmwaren laddas ner från Analogues supportsida, som hänvisar till den officiella installationsguiden.

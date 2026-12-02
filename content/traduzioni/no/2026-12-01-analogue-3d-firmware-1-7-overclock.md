---
titolo: "Analogue 3D: fastvare 1.7.0 gir overklokkingen Unleashed+ og 32-bits farger"
titolo_seo: "Analogue 3D fastvare 1.7.0: overklokking og True Color"
sommario: "Analogue 3D oppdateres til fastvaren 3Dos 1.7.0: her kommer den eksperimentelle overklokkingen Unleashed+, 32-bits True Color og virtuell Controller Pak."
slug: "analogue-3d-fastvare-1-7-overklokking"
---

**Analogue** har sluppet fastvaren 3Dos 1.7.0 for **Analogue 3D**, FPGA-konsollen som kjører originale Nintendo 64-kassetter. Oppdateringen er datert 27. november og legger til en ny overklokkingsprofil, en omarbeidet håndtering av 32-bits farger og en virtuell Controller Pak for kablede kontrollere.

Den kommer litt over en uke etter versjon 1.6.0, den som ga Wi-Fi og automatiske oppdateringer, som vi skrev om i vår [artikkel om fastvare 1.6.0 for Analogue 3D](/articoli/analogue-3d-firmware-wifi/).

## Unleashed+, den eksperimentelle overklokkingen i Analogue 3D

Hovednyheten heter Unleashed+. Ifølge de offisielle merknadene er det en avansert overklokkingsprofil som skal fjerne flaskehalsene i minne og båndbredde i den originale maskinvaren. Den griper inn i flere deler av maskinen: CPU-en har større lese- og skrivebuffere, RDP kan tegne piksler direkte i DDR-minnet, RSP og video jobber med større DMA-blokker, og RDRAM svarer med lavere forsinkelse.

Analogue merker den som eksperimentell og advarer om at enkelte spill kan oppføre seg uventet. Det er lurt å aktivere den for ett spill om gangen og se hvordan det oppfører seg.

## True Color og slutt på 16-bits dithering

Den andre nyheten er True Color, en ny fargepipeline som beholder full 32-bits presisjon i alfakanalen og fjerner ditheringmønstrene som er typiske for 16-bits farger. Den aktiveres automatisk når man velger alternativet for 32-bits farger.

Den samme oppdateringen retter også et problem fra forrige versjon nettopp med 32-bits farger og gjennomsiktighetseffekter.

## Virtuell Controller Pak og fargetemperatur

Med kablede kontrollere kan man nå bruke en virtuell Controller Pak, som aktiveres fra Configure-menyen eller fra spillmenyen under Hardware. I tillegg finnes et Color Temperature-alternativ som lar deg stille inn, spill for spill, kalibreringen på 9300K som er typisk for CRT-skjermer.

Blant de mindre rettelsene er et kontrollproblem i Bass Rush: ECOGEAR PowerWorm Championship og et i den japanske versjonen av Daikatana fra John Romero. Fastvaren lastes ned fra Analogues støtteside, som viser til den offisielle installasjonsveiledningen.

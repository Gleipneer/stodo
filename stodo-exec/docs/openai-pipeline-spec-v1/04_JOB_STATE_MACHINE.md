# 04 Job State Machine

## Syfte

Pipelinekörningar ska vara spårbara, versionskopplade och avbrottssäkra.

## Jobbstatus
- queued
- running
- needs_clarification
- failed
- completed

## Tillåtna övergångar
- queued -> running
- running -> needs_clarification
- running -> failed
- running -> completed
- needs_clarification -> running
- needs_clarification -> failed

## Regler
- Ett pipelinejobb ska kopplas till producerade artefakter.
- Clarification-svar ska vara versionskopplade till projektet/jobbflödet.
- Om ett jobb är i needs_clarification får ingen final plan skrivas.
- Misslyckade jobb får inte förstöra tidigare giltiga final artifacts.
- Artifact versions ska kunna kopplas till vilket jobb som skapade dem.

## Nuvarande verklighet

State machine och artifact-versionering är nu definierade i kontrakt, docs och scaffold. Nästa steg är att fylla den med verklig runtime-logik.

# 07 Clarification Loop

## Varför clarification behövs

Systemet ska inte anta saker som påverkar:
- nätplan
- domännamn
- DNS-zoner
- implementationstaktik
- redovisningskrav
- centrala beroenden
- andra kritiska beslut

## När clarification ska triggas
- motstridiga uppgifter i källor
- flera möjliga tolkningar av centralt krav
- saknad information som blockerar plan
- bild/diagram motsäger text
- fri text från användaren krockar med dokumenten

## clarification_queue.json
Varje fråga bör innehålla:
- id
- question
- reason
- blocks
- severity
- suggestedAnswers när rimligt

## clarification_answers.json
Varje svar bör innehålla:
- questionId
- answer
- answeredAt när möjligt
- answeredBy om relevant

## Hård regel
Om high-severity-frågor är öppna:
- stanna pipelinen
- skriv inte final plan

## Frontendkrav
Frontend måste ha en tydlig yta för:
- öppna frågor
- användarsvar
- status för frågor
- återstart/regenerate efter svar

# Preuves G1A

- `test-pilot-final.log` : sortie standard du passage final avec PostgreSQL 16 réel, base jetable en mémoire, **363 tests / 34 fichiers réussis**, aucun ignoré. TypeScript et builds démo/pilote/serveur ont également réussi ; leurs sorties sont consignées dans le [rapport](../../NOVIA-LOT-G1A-REPORT.md).
- `test-pilot.log` : sortie standard **incomplète et non qualifiante** de la première tentative en environnement restreint. La connexion locale à PostgreSQL a été refusée (`EPERM 127.0.0.1:55491`) avant découverte des tests. La suite finale a ensuite tourné avec l'accès local autorisé ; la base temporaire a été arrêtée et son disque en mémoire retiré.
- Les [9 tests G1A](../../src/ghlFirst/simulator.test.ts) sont inclus dans la suite finale. Ils utilisent exclusivement des données synthétiques et ne contactent pas GHL.

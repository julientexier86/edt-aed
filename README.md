# EDT AED - Backoffice de vie scolaire

![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?logo=javascript&logoColor=black) ![Type](https://img.shields.io/badge/Type-site%20statique-0f766e?logo=html5&logoColor=white) ![Deploy](https://img.shields.io/badge/Deploy-GitHub%20Pages-222?logo=githubpages&logoColor=white) ![Local](https://img.shields.io/badge/Données-locales-2e7d32)

Application locale de création, de suivi et de pilotage RH des emplois du temps AED pour une vie scolaire.

Le projet est pensé comme un outil de terrain : rapide à ouvrir, modifiable directement depuis le navigateur, capable de produire des bilans annuels fiables et des documents imprimables sans dépendre d'un serveur.

https://julientexier86.github.io/edt-aed/edt-aed.html

## Ce que fait l'application

EDT AED permet de construire les plannings hebdomadaires des AED, de suivre leurs heures, leurs contrats, leurs absences, leurs remplacements et leurs bilans annuels.

L'application couvre aujourd'hui :

- la création d'une équipe AED avec quotité, type de contrat, dates de contrat, ancienneté AED, téléphone et mail ;
- la création des postes de service avec codes couleur ;
- la construction des emplois du temps par clic-glissé sur une grille de 5 minutes ;
- la modification fine d'un bloc par double-clic ;
- le déplacement d'un bloc entier par glisser-déposer ;
- la gestion des indisponibilités ;
- les semaines types A/B ou variantes ;
- l'alternance automatique A/B selon les semaines paires/impaires du calendrier ;
- la synthèse équipe et la couverture par créneau ;
- la vision des études avec effectifs élèves et besoins AED ;
- les besoins minimum par poste ;
- les absences datées avec décompte automatique hors week-ends, fériés et vacances ;
- le journal des heures positives/négatives ;
- le bilan annuel proratisé selon les contrats AED ;
- les alertes RH et planning ;
- la recherche immédiate d'un remplaçant disponible ;
- les exports JSON et Excel ;
- plusieurs formats PDF/impression, dont une fiche bilan individuelle ;
- une sauvegarde automatique vers fichier JSON lorsque le navigateur le permet ;
- la clôture d'année avec archive JSON horodatée.

## Lancer l'application

L'application principale est un fichier HTML autonome.

Ouvrir simplement :

```text
edt-aed.html
```

dans un navigateur moderne.

Recommandé :

- Chrome ou Edge pour la sauvegarde automatique vers fichier ;
- Firefox/Safari possibles pour l'usage courant, avec export JSON manuel.

Il n'y a pas d'installation obligatoire, pas de serveur obligatoire et pas de compte utilisateur.

## Fichiers du projet

```text
edt-aed.html        Application complète, autonome
vendor/             SheetJS 0.18.5 (export Excel), embarqué pour fonctionner hors ligne
effectifs-etude.xlsx Effectifs d'étude agrégés (sans nom) utilisés pendant la conception
AGENTS.md          Note d'intention du projet
README.md          Documentation du dépôt
```

## Organisation de l'interface

### Panneau gauche

Le panneau gauche rassemble :

- l'équipe AED ;
- les postes ;
- les alertes.

Chaque AED peut recevoir :

- un nom ;
- une quotité hebdomadaire ;
- un type de contrat `CDD` ou `CDI` ;
- une date de début de contrat ;
- une date de fin de contrat si CDD ;
- une date `1er AED`, utilisée pour surveiller la limite des 6 ans ;
- un téléphone ;
- un mail.

Pour un CDI, la date de fin est désactivée.

### Onglet Par AED

Cet onglet sert à construire le planning individuel.

Gestes principaux :

- cliquer-glisser sur une zone vide pour peindre un poste ;
- glisser un bloc existant pour le déplacer ;
- double-cliquer un bloc pour saisir/modifier précisément ses horaires ;
- cocher `absent` sur une journée de la semaine affichée ;
- utiliser la gomme pour effacer ;
- utiliser l'outil indisponibilité pour bloquer des créneaux.

Les blocs déplacés ne peuvent pas être déposés sur un autre bloc ou sur une indisponibilité.

### Onglet Synthèse équipe

Cet onglet donne une vision opérationnelle :

- qui est libre maintenant ;
- remplacements à prévoir ;
- heures hebdomadaires ;
- projection annuelle ;
- besoins minimum par poste ;
- équité entre postes ;
- présence par créneau.

La carte `Qui est libre maintenant ?` croise :

- la date et l'heure courante ;
- la semaine A/B applicable ;
- le planning ;
- les absences ;
- les indisponibilités ;
- les contrats ;
- les coordonnées AED.

### Onglet Vision étude

Cet onglet compare les effectifs élèves aux AED affectés au poste étude.

Il prend en compte :

- les périodes d'étude ;
- les effectifs élèves ;
- la capacité de la salle principale ;
- la capacité des salles annexes ;
- le poste désigné comme poste étude.

### Onglet Absences

Les absences sont datées et décomptées automatiquement.

Le calcul exclut :

- les week-ends ;
- les jours fériés ;
- les vacances scolaires configurées.

Chaque absence peut être marquée `à rattraper` ou non.

Par défaut :

- maladie, formation, grève et garde d'enfant ne créent pas de dette ;
- convenance personnelle et autre créent une dette.

Si l'alternance A/B est activée, le décompte utilise la bonne semaine type pour chaque date.

### Onglet Année

L'onglet Année contient :

- le journal des heures positives et négatives ;
- les journées administratives ;
- les récupérations ;
- le bilan annuel par AED.

Le bilan tient compte :

- de la quotité ;
- du contrat daté ;
- de la période réellement couverte par l'AED ;
- de l'alternance A/B ;
- des absences à rattraper ;
- du journal des heures.

Le dû annuel est proratisé automatiquement pour les arrivées ou départs en cours d'année.

### Onglet Réglages

Cet onglet permet de configurer :

- les dates de l'année scolaire ;
- l'alternance A/B ;
- les vacances ;
- la zone scolaire ;
- la sauvegarde ;
- la clôture d'année ;
- l'effacement des données de ce navigateur, à faire avant de quitter un poste partagé (double confirmation ; les fichiers JSON exportés ne sont pas touchés).

## Alternance A/B

L'application peut fonctionner en deux modes :

- `Semaine affichée` : le bilan et les absences utilisent la semaine actuellement sélectionnée ;
- `Automatique paires/impaires` : le calendrier décide quelle semaine type appliquer selon la semaine ISO.

En mode automatique, il faut choisir :

- la semaine type associée aux semaines paires ;
- la semaine type associée aux semaines impaires.

Ce mode fiabilise les bilans lorsque les semaines A et B n'ont pas le même volume horaire.

## Contrats et alertes RH

Chaque AED possède un type de contrat :

- `CDD` avec date de début et date de fin ;
- `CDI` avec date de début, sans date de fin attendue.

Les alertes détectent notamment :

- dépassement de quotité hebdomadaire ;
- journée de plus de 10h ;
- plus de 6h consécutives sans pause ;
- CDD sans date de fin si un début est renseigné ;
- fin de CDD proche ;
- contrat terminé ;
- limite des 6 ans proche ou dépassée ;
- rappel d'entretien annuel au mois de mars.

## Impressions et PDF

Le menu d'impression propose :

- un AED par page ;
- planning général ;
- grille superposée ;
- affichage journalier ;
- fiche bilan individuelle.

La fiche bilan individuelle contient :

- contrat ;
- quotité ;
- semaines dues ;
- dû annuel ;
- réalisé à date ;
- projection ;
- solde ;
- planning de référence ;
- absences ;
- journal des heures ;
- cartouches de signature AED et CPE.

## Sauvegarde

Deux niveaux existent.

### Sauvegarde navigateur

Les données sont enregistrées dans le `localStorage` du navigateur.

Avantage :

- automatique ;
- immédiat ;
- sans configuration.

Limite :

- fragile en cas de nettoyage du navigateur.

### Sauvegarde automatique vers fichier

Avec Chrome ou Edge, il est possible de lier un fichier JSON.

Une fois le fichier autorisé, chaque modification écrit automatiquement dans ce fichier.

Cette sauvegarde est recommandée pour un usage annuel réel.

### Export manuel JSON

Le bouton `JSON` télécharge une sauvegarde complète.

À conserver régulièrement, surtout avant une grosse modification.

## Clôture d'année

La clôture d'année :

1. télécharge une archive JSON complète et horodatée ;
2. prépare l'année suivante ;
3. conserve l'équipe, les contacts, les quotités, les postes, les semaines A/B et les réglages de structure ;
4. remet à zéro les plannings, les absences, les indisponibilités, les besoins, le journal et les effectifs étude ;
5. bascule les dates de contrat sur la nouvelle année, sauf pour les CDI qui restent sans date de fin.

Les vacances sont décalées automatiquement d'un an mais doivent être vérifiées.

## Export Excel

L'export Excel génère :

- une synthèse des heures ;
- un planning général ;
- une feuille par AED.

Le module Excel (SheetJS) est chargé à la première utilisation depuis le dossier `vendor/`, donc sans connexion. Si la page a été copiée seule, sans ce dossier, il est chargé depuis le CDN cdnjs.

## Données et confidentialité

Cet outil peut contenir des données RH sensibles :

- noms ;
- coordonnées ;
- contrats ;
- absences ;
- notes ;
- bilans horaires.

Conseils :

- utiliser un dépôt privé ;
- ne pas publier de sauvegarde JSON réelle ;
- ne pas committer de fichiers contenant des données nominatives réelles si le dépôt devient public ;
- privilégier une sauvegarde locale sécurisée pour les données annuelles.

## État technique

Le fichier `edt-aed.html` est autonome :

- HTML ;
- CSS ;
- JavaScript vanilla ;
- pas de build ;
- aucune ressource chargée en ligne (polices système, SheetJS local) ;
- politique de sécurité (CSP) : aucune connexion réseau, scripts limités à la page, à `vendor/` et au CDN de secours ;
- thème « La fabrique » du répertoire des projets à l'écran (fond lavande, encre `#161541`, bordures 2 px) ; les impressions gardent leur mise en page sobre ;
- affichage adapté au téléphone et à la tablette : la grille défile dans sa zone ;
- accessibilité vérifiée avec axe-core (critères RGAA/WCAG A et AA) : aucune anomalie sur les six onglets.

Le projet se lance donc très facilement, mais il faudra envisager une architecture plus robuste si l'outil devient un véritable backoffice partagé :

- base de données ;
- authentification ;
- rôles utilisateurs ;
- journal d'audit ;
- sauvegardes serveur ;
- chiffrement ou politique de rétention des données RH.

## Pistes d'évolution

Prochaines briques possibles :

- onglet `Dossiers AED` complet ;
- suivi des entretiens annuels avec date, compte-rendu et objectifs ;
- suivi des documents RH manquants ;
- historique des contrats et avenants ;
- suivi des formations ;
- vue mensuelle RH ;
- recherche globale ;
- exports mensuels direction/secrétariat ;
- audit des modifications ;
- migration vers une application avec backend.

## Licence

Projet interne de gestion de vie scolaire. Licence à préciser selon l'usage prévu.

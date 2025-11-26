# Operations Service

Service de gestion des opérations pour agence de renseignement fictive.

## 📋 Description

Le micro-service Operations gère le cœur de l'agence de renseignement :
- Le CRUD des missions
- Le CRUD des rapports de terrain

## 🏗️ Structure des entités

### Mission
- `id` (UUID) - Identifiant unique
- `title` (string) - Titre de la mission
- `status` (enum) - Statut de la mission (planned, in_progress, completed, cancelled)
- `agentReferent` (string) - Agent référent
- `startDate` (date) - Date de début
- `endDate` (date) - Date de fin
- `createdAt` (date) - Date de création
- `updatedAt` (date) - Date de modification

### MissionDetail
- `id` (UUID) - Identifiant unique
- `description` (text) - Description de la mission
- `status` (enum) - Statut du détail (planned, in_progress, completed, cancelled)
- `agentAssignee` (string) - Agent assigné
- `location` (string) - Localisation
- `startDate` (date) - Date de début
- `endDate` (date) - Date de fin
- `createdAt` (date) - Date de création
- `updatedAt` (date) - Date de modification
- `missionId` (UUID) - Mission associée

### MissionReport
- `id` (UUID) - Identifiant unique
- `details` (text) - Détails du rapport
- `agentWriter` (string) - Agent rédacteur
- `createdAt` (date) - Date de création
- `updatedAt` (date) - Date de modification

## 🚀 Installation et démarrage rapide

```bash
# 1. Installer les dépendances
npm install

# 2. Copier le fichier d'exemple d'environnement
cp env.example .env

# 3. Démarrer PostgreSQL avec Docker Compose
docker-compose up -d

# 4. Exécuter les migrations (créer les tables)
npm run migration:run

# 5. Générer des données fictives
npm run seed

# 6. Démarrer l'application
npm run start:dev
```

## 🗄️ Démarrage de la base de données

```bash
# Démarrer PostgreSQL avec Docker Compose
docker-compose up -d

# Vérifier que le conteneur est en cours d'exécution
docker-compose ps
```

## 🗄️ Configuration de la base de données

```bash
# Exécuter les migrations (créer les tables)
npm run migration:run

# Générer des données fictives
npm run seed
```

## 🏃 Démarrage de l'application

```bash
# Développement (avec hot-reload)
npm run start:dev

# Production
npm run build
npm run start:prod
```

L'application sera disponible sur `http://localhost:3000`

## 📁 Structure du projet

```
src/
├── entities/           # Entités TypeORM
│   ├── mission.entity.ts
│   ├── mission-detail.entity.ts
│   └── mission-report.entity.ts
├── modules/           # Modules NestJS
│   ├── missions/      # Module des missions
│   │   ├── dto/
│   │   ├── missions.controller.ts
│   │   ├── missions.service.ts
│   │   └── missions.module.ts
│   └── reports/       # Module des rapports
│       ├── dto/
│       ├── reports.controller.ts
│       ├── reports.service.ts
│       └── reports.module.ts
├── config/            # Configuration
│   ├── database.config.ts
│   └── typeorm.config.ts
├── migrations/        # Migrations TypeORM
└── main.ts           # Point d'entrée de l'application
```

## 🔌 Endpoints API

### Missions

#### Créer une mission
```http
POST /missions
Content-Type: application/json

{
  "title": "Mission Alpha",
  "status": "planned",
  "agentReferent": "Agent 007",
  "startDate": "2024-01-15",
  "endDate": "2024-01-20"
}
```

#### Lister toutes les missions
```http
GET /missions
```

#### Récupérer une mission par ID
```http
GET /missions/:id
```

#### Mettre à jour une mission
```http
PATCH /missions/:id
Content-Type: application/json

{
  "status": "in_progress",
  "endDate": "2024-01-25"
}
```

#### Supprimer une mission
```http
DELETE /missions/:id
```

### Rapports

#### Créer un rapport
```http
POST /reports
Content-Type: application/json

{
  "details": "Rapport de mission complété avec succès",
  "agentWriter": "Agent 007"
}
```

#### Lister tous les rapports
```http
GET /reports
```

#### Récupérer un rapport par ID
```http
GET /reports/:id
```

#### Mettre à jour un rapport
```http
PATCH /reports/:id
Content-Type: application/json

{
  "details": "Rapport mis à jour"
}
```

#### Supprimer un rapport
```http
DELETE /reports/:id
```

## 🗄️ Migrations

```bash
# Exécuter les migrations (créer les tables)
npm run migration:run

# Annuler la dernière migration
npm run migration:revert

# Générer une nouvelle migration (si les entités changent)
npm run migration:generate -- src/migrations/NomDeLaMigration
```

## 🌱 Seed (Données fictives)

```bash
# Générer des données fictives avec Faker.js
npm run seed
```

Le script de seed va :
- Créer 15 missions avec différents statuts
- Créer 1-4 détails de mission pour chaque mission
- Créer des rapports pour les missions complétées
- Utiliser des données réalistes générées par Faker.js

## 🔧 Configuration

Les variables d'environnement sont définies dans le fichier `.env` :

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=operations_user
DB_PASSWORD=operations_password
DB_DATABASE=operations_db
PORT=3000
NODE_ENV=development
```

## 📝 Technologies utilisées

- **NestJS** - Framework Node.js
- **TypeORM** - ORM pour TypeScript
- **PostgreSQL** - Base de données relationnelle
- **Docker** - Containerisation
- **class-validator** - Validation des données
- **class-transformer** - Transformation des données


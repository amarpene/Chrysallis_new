# 📡 API Routes - Chrysallis

## 🎯 Vue d'ensemble

L'API Chrysallis dispose maintenant de routes complètes pour gérer les **Missions**, **Reports** et **Steps** (étapes de mission).

---

## 🚀 Missions API

### Base URL: `/missions`

| Méthode | Endpoint | Description | Body |
|---------|----------|-------------|------|
| **GET** | `/missions` | Liste toutes les missions | - |
| **GET** | `/missions/:id` | Récupère une mission par ID | - |
| **POST** | `/missions` | Crée une nouvelle mission | `CreateMissionDto` |
| **PATCH** | `/missions/:id` | Met à jour une mission | `UpdateMissionDto` |
| **DELETE** | `/missions/:id` | Supprime une mission | - |

#### Exemple POST `/missions`
```json
{
  "title": "Mission Infiltration",
  "status": "planned",
  "agentReferent": "Agent 007",
  "startDate": "2025-12-20",
  "endDate": "2025-12-25"
}
```

---

## 📊 Reports API

### Routes globales: `/reports`

| Méthode | Endpoint | Description | Body |
|---------|----------|-------------|------|
| **GET** | `/reports` | Liste tous les rapports | - |
| **GET** | `/reports/:id` | Récupère un rapport par ID | - |
| **POST** | `/reports` | Crée un nouveau rapport | `CreateReportDto` |
| **PATCH** | `/reports/:id` | Met à jour un rapport | `UpdateReportDto` |
| **DELETE** | `/reports/:id` | Supprime un rapport | - |

### Routes nested: `/missions/:missionId/reports`

| Méthode | Endpoint | Description | Body |
|---------|----------|-------------|------|
| **GET** | `/missions/:missionId/reports` | Liste les rapports d'une mission | - |
| **POST** | `/missions/:missionId/reports` | Crée un rapport pour une mission | `CreateReportDto` |

#### Exemple POST `/missions/:missionId/reports`
```json
{
  "details": "Infiltration réussie. Objectif accompli sans incident.",
  "agentWriter": "Agent 007"
}
```

> **Note**: Le `missionId` est automatiquement récupéré depuis l'URL, pas besoin de le mettre dans le body.

---

## 📝 Steps API (Étapes de mission)

### Routes nested: `/missions/:missionId/steps`

| Méthode | Endpoint | Description | Body |
|---------|----------|-------------|------|
| **GET** | `/missions/:missionId/steps` | Liste les étapes d'une mission | - |
| **GET** | `/missions/:missionId/steps/:id` | Récupère une étape par ID | - |
| **POST** | `/missions/:missionId/steps` | Crée une étape pour une mission | `CreateStepDto` |
| **PATCH** | `/missions/:missionId/steps/:id` | Met à jour une étape | `UpdateStepDto` |
| **DELETE** | `/missions/:missionId/steps/:id` | Supprime une étape | - |

#### Exemple POST `/missions/:missionId/steps`
```json
{
  "title": "Reconnaissance du terrain",
  "description": "Cartographier la zone et identifier les points d'entrée",
  "status": "planned",
  "order": 1,
  "agentAssignee": "Agent 006",
  "location": "Bâtiment A - Entrée Nord",
  "startDate": "2025-12-20",
  "endDate": "2025-12-21"
}
```

#### Statuts disponibles pour Steps
- `planned` - Planifiée
- `in_progress` - En cours
- `completed` - Terminée
- `cancelled` - Annulée

---

## 🏥 Health Checks

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| **GET** | `/health` | Health check complet (DB, Memory, Disk) |
| **GET** | `/health/simple` | Health check basique (Uptime) |
| **GET** | `/health/database` | Health check database uniquement |

---

## 📋 Exemples d'utilisation

### 1. Créer une mission avec steps et reports

```powershell
# 1. Créer la mission
$mission = Invoke-RestMethod -Uri "http://localhost:3000/missions" -Method POST -Body (@{
  title = "Opération Nightfall"
  status = "planned"
  agentReferent = "Agent 007"
  startDate = "2025-12-20"
  endDate = "2025-12-25"
} | ConvertTo-Json) -ContentType "application/json"

$missionId = $mission.id

# 2. Ajouter des steps
Invoke-RestMethod -Uri "http://localhost:3000/missions/$missionId/steps" -Method POST -Body (@{
  title = "Reconnaissance"
  description = "Surveiller la cible"
  status = "planned"
  order = 1
  agentAssignee = "Agent 006"
} | ConvertTo-Json) -ContentType "application/json"

Invoke-RestMethod -Uri "http://localhost:3000/missions/$missionId/steps" -Method POST -Body (@{
  title = "Infiltration"
  description = "Pénétrer le bâtiment"
  status = "planned"
  order = 2
  agentAssignee = "Agent 007"
} | ConvertTo-Json) -ContentType "application/json"

# 3. Ajouter un rapport
Invoke-RestMethod -Uri "http://localhost:3000/missions/$missionId/reports" -Method POST -Body (@{
  details = "Mission préparée. Équipe en place."
  agentWriter = "Agent 007"
} | ConvertTo-Json) -ContentType "application/json"

# 4. Récupérer les steps de la mission
Invoke-RestMethod -Uri "http://localhost:3000/missions/$missionId/steps"

# 5. Récupérer les reports de la mission
Invoke-RestMethod -Uri "http://localhost:3000/missions/$missionId/reports"
```

### 2. Mettre à jour le statut d'un step

```powershell
# Passer un step en "in_progress"
Invoke-RestMethod -Uri "http://localhost:3000/missions/$missionId/steps/$stepId" -Method PATCH -Body (@{
  status = "in_progress"
} | ConvertTo-Json) -ContentType "application/json"
```

---

## 📊 Logs en temps réel

Tous les appels API sont maintenant loggés avec emojis pour une meilleure visibilité :

```
09:45:12 [HTTP]                   info: 🌐 ➡️  POST /missions/abc-123/steps | IP: ::1
09:45:12 [StepsController]        info: 📝 Ajout d'un step à la mission abc-123: Reconnaissance
09:45:12 [StepsService]           info: 📝 Création d'un step pour la mission abc-123: Reconnaissance
09:45:12 [StepsService]           info: ✅ Step créé avec succès - ID: xyz-789
09:45:12 [StepsController]        info: ✅ Step créé - ID: xyz-789
09:45:12 [HTTP]                   info: 🌐 ⬅️  POST /missions/abc-123/steps | Status: 201 | ⏱️  45ms
```

---

## 🔧 DTOs (Data Transfer Objects)

### CreateMissionDto
- `title` (string, required)
- `status` (enum, optional) - `planned` | `in_progress` | `completed` | `cancelled`
- `agentReferent` (string, required)
- `startDate` (date, optional)
- `endDate` (date, optional)

### CreateStepDto
- `title` (string, required)
- `description` (string, optional)
- `status` (enum, optional) - `planned` | `in_progress` | `completed` | `cancelled`
- `order` (number, optional) - Ordre d'exécution
- `agentAssignee` (string, optional)
- `location` (string, optional)
- `startDate` (date, optional)
- `endDate` (date, optional)

### CreateReportDto
- `details` (string, required) - Contenu du rapport
- `agentWriter` (string, required) - Agent qui rédige le rapport
- `missionId` (string, optional) - ID de la mission (auto-rempli pour routes nested)

---

## ✅ Nouvelles fonctionnalités

1. **✅ Module Steps complet** - Créer, lire, mettre à jour, supprimer des étapes de mission
2. **✅ Routes nested** - `/missions/:id/steps` et `/missions/:id/reports` pour lier automatiquement
3. **✅ Logs détaillés** - Tous les contrôleurs et services loggent avec Winston
4. **✅ Emojis dans les logs** - Meilleure visibilité dans le terminal
5. **✅ Validation** - DTOs avec class-validator pour vérifier les données
6. **✅ Relations DB** - Steps et Reports liés aux Missions via missionId

---

## 🧪 Tests recommandés

```powershell
# Test complet du workflow
cd "C:\Users\SCD UM\Chrysallis"

# 1. Vérifier que le backend tourne
Invoke-RestMethod -Uri "http://localhost:3000/health/simple"

# 2. Créer une mission de test
$mission = Invoke-RestMethod -Uri "http://localhost:3000/missions" -Method POST -Body (@{
  title = "Test Mission"
  agentReferent = "Test Agent"
} | ConvertTo-Json) -ContentType "application/json"

# 3. Ajouter un step
Invoke-RestMethod -Uri "http://localhost:3000/missions/$($mission.id)/steps" -Method POST -Body (@{
  title = "Test Step"
  order = 1
} | ConvertTo-Json) -ContentType "application/json"

# 4. Ajouter un report
Invoke-RestMethod -Uri "http://localhost:3000/missions/$($mission.id)/reports" -Method POST -Body (@{
  details = "Test report"
  agentWriter = "Test Agent"
} | ConvertTo-Json) -ContentType "application/json"

# 5. Vérifier dans les logs
Get-Content logs/combined.log -Tail 20
```

---

**Date de mise à jour : 17 décembre 2025**
**Version API : 1.0.0**

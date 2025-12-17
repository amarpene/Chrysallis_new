# Logging, Crons et Health Checks - Documentation

## 📋 Vue d'ensemble

Ce projet intègre désormais un système complet de **logging structuré**, des **tâches cron automatisées** et des **health checks avancés**.

---

## 🪵 Logging (Winston)

### Configuration

Le système utilise **Winston** pour un logging structuré avec plusieurs transports :

- **Console** : Logs colorés avec timestamps (développement)
- **Fichiers** :
  - `logs/error.log` : Erreurs uniquement
  - `logs/combined.log` : Tous les logs
  - Rotation automatique (max 5MB par fichier, 5 fichiers conservés)

### Logs automatiques

Toutes les requêtes HTTP sont loggées automatiquement via `LoggingInterceptor` :
- Requêtes entrantes avec méthode, URL, IP, User-Agent
- Réponses avec status code et durée d'exécution
- Erreurs avec stack trace complet

### Exemple de logs

```
2025-12-17 09:21:54 [HTTP] info: Incoming request: GET /missions - IP: ::1
2025-12-17 09:21:54 [HTTP] info: Response: GET /missions - Status: 200 - Duration: 45ms
```

### Fichiers concernés

- `src/common/logger.module.ts` - Configuration Winston
- `src/common/logging.interceptor.ts` - Intercepteur HTTP
- `src/main.ts` - Intégration globale

---

## ⏰ Tâches Cron (@nestjs/schedule)

### Tâches configurées

#### 1. **Nettoyage des anciennes missions** (Tous les jours à 2h00)
- Supprime les missions complétées de plus de 6 mois
- Cron : `0 2 * * *`
- Log : Nombre de missions supprimées

#### 2. **Mise à jour des statistiques** (Toutes les heures)
- Compte les missions par statut (planned, in_progress, completed, cancelled)
- Cron : `0 * * * *`
- Log : Statistiques complètes

#### 3. **Vérification des missions en retard** (Toutes les 5 minutes)
- Détecte les missions `in_progress` dont la date de fin est dépassée
- Cron : `*/5 * * * *`
- Log : Warning si missions en retard trouvées

### Fichiers concernés

- `src/modules/tasks/tasks.service.ts` - Définition des tâches
- `src/modules/tasks/tasks.module.ts` - Module des tâches
- `src/app.module.ts` - Intégration ScheduleModule

### Ajouter une nouvelle tâche cron

```typescript
@Cron(CronExpression.EVERY_30_MINUTES)
async myCustomTask() {
  this.logger.log('Running custom task...');
  // Votre logique ici
}
```

---

## 🏥 Health Checks (@nestjs/terminus)

### Endpoints disponibles

#### 1. **Health Check complet** - `GET /health`
Vérifie tous les indicateurs :
- ✅ Base de données (ping < 1500ms)
- ✅ Mémoire heap (< 300MB)
- ✅ Mémoire RSS (< 300MB)
- ✅ Espace disque (> 50% libre)

**Réponse exemple :**
```json
{
  "status": "ok",
  "info": {
    "database": { "status": "up" },
    "memory_heap": { "status": "up" },
    "memory_rss": { "status": "up" },
    "disk": { "status": "up" }
  },
  "error": {},
  "details": {
    "database": { "status": "up" },
    "memory_heap": { "status": "up" },
    "memory_rss": { "status": "up" },
    "disk": { "status": "up" }
  }
}
```

#### 2. **Health Check simple** - `GET /health/simple`
Vérifie uniquement l'uptime du serveur.

**Réponse exemple :**
```json
{
  "status": "ok",
  "timestamp": "2025-12-17T09:21:47.000Z",
  "uptime": 123.45
}
```

#### 3. **Health Check base de données** - `GET /health/database`
Vérifie uniquement la connexion PostgreSQL.

### Fichiers concernés

- `src/modules/health/health.controller.ts` - Endpoints health
- `src/modules/health/health.module.ts` - Module health
- `src/app.controller.ts` - Endpoint `/health` racine (legacy)

### Intégration avec monitoring

Ces endpoints peuvent être utilisés par :
- **Kubernetes** : Liveness & Readiness probes
- **Docker Compose** : Healthchecks
- **Uptime monitoring** : UptimeRobot, Pingdom, etc.
- **APM** : New Relic, DataDog, etc.

**Exemple Docker Compose healthcheck :**
```yaml
services:
  api:
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/health/simple"]
      interval: 30s
      timeout: 10s
      retries: 3
```

---

## 🚀 Démarrage et test

### Démarrer l'application

```bash
npm run start:dev
```

### Tester les fonctionnalités

```powershell
# Health check complet
curl http://localhost:3000/health

# Health check simple
curl http://localhost:3000/health/simple

# Health check base de données
curl http://localhost:3000/health/database

# Vérifier les logs
Get-Content logs/combined.log -Tail 20
Get-Content logs/error.log -Tail 10
```

### Logs en temps réel

Les logs apparaissent dans la console avec coloration et dans les fichiers `logs/`.

---

## 📊 Monitoring recommandé

### Métriques à surveiller
- Temps de réponse des requêtes (via logs)
- Statut des health checks
- Exécution des tâches cron
- Taux d'erreurs (logs/error.log)

### Alertes à configurer
- Health check `/health` en échec → alerte critique
- Missions en retard détectées → notification
- Mémoire > 250MB → warning
- Espace disque < 30% → warning

---

## 🔧 Configuration avancée

### Modifier les seuils de health checks

Éditez `src/modules/health/health.controller.ts` :

```typescript
// Mémoire heap (augmenter à 500MB)
() => this.memory.checkHeap('memory_heap', 500 * 1024 * 1024),

// Espace disque (réduire à 30%)
() => this.disk.checkStorage('disk', {
  path: '/',
  thresholdPercent: 0.3,
}),
```

### Modifier les horaires de cron

Éditez `src/modules/tasks/tasks.service.ts` :

```typescript
// Chaque jour à 3h00 au lieu de 2h00
@Cron('0 3 * * *')
async cleanupOldMissions() { ... }

// Toutes les 30 minutes au lieu de 5
@Cron('*/30 * * * *')
async checkOverdueMissions() { ... }
```

---

## ✅ Checklist de déploiement

- [ ] Vérifier que le dossier `logs/` est créé
- [ ] Configurer la rotation des logs en production (logrotate)
- [ ] Ajouter les health checks au load balancer
- [ ] Configurer les alertes sur les health checks
- [ ] Tester les tâches cron en environnement de test
- [ ] Vérifier que les logs sont persistants (volumes Docker)
- [ ] Configurer le niveau de log en production (info/error uniquement)

---

## 📚 Ressources

- [Winston documentation](https://github.com/winstonjs/winston)
- [NestJS Schedule](https://docs.nestjs.com/techniques/task-scheduling)
- [NestJS Terminus](https://docs.nestjs.com/recipes/terminus)
- [Cron expressions](https://crontab.guru/)

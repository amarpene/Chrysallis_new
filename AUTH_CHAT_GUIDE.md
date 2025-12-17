# Authentification et Chat WebSocket - Guide Complet

## 🎯 Fonctionnalités Implémentées

### 1. **Authentification JWT**
- Inscription des utilisateurs (/auth/register)
- Connexion avec username/password (/auth/login)
- Tokens JWT avec expiration 24h
- Stockage sécurisé des mots de passe (bcrypt)
- Entité User avec rôles (admin, agent, viewer)

### 2. **Chat en Temps Réel (Socket.IO)**
- Connexion WebSocket authentifiée
- Messages instantanés entre agents
- Liste des utilisateurs connectés en temps réel
- Historique des messages

### 3. **Notifications de Mission en Temps Réel**
- Mission créée ✨
- Mission modifiée 📝
- Mission terminée ✅
- Mission annulée ❌
- Mission supprimée 🗑️

## 📁 Structure Backend

```
src/
├── entities/
│   └── user.entity.ts              # Entité utilisateur (username, email, password, role)
├── modules/
│   ├── auth/
│   │   ├── auth.module.ts          # Module d'authentification
│   │   ├── auth.service.ts         # Logique métier (register, login, validate)
│   │   ├── auth.controller.ts      # Routes /auth/register et /auth/login
│   │   ├── jwt.strategy.ts         # Stratégie Passport JWT
│   │   ├── jwt-auth.guard.ts       # Guard pour protéger les routes
│   │   └── dto/
│   │       ├── register.dto.ts     # DTO inscription
│   │       └── login.dto.ts        # DTO connexion
│   ├── chat/
│   │   ├── chat.module.ts          # Module WebSocket
│   │   └── chat.gateway.ts         # Gateway Socket.IO (messages, notifications)
│   └── missions/
│       ├── missions.service.ts     # MODIFIÉ: Intégration notifications WebSocket
│       └── missions.module.ts      # MODIFIÉ: Import ChatModule
```

## 📁 Structure Frontend

```
src/app/
├── components/
│   ├── login/
│   │   └── login.ts                # Composant login/register avec formulaires
│   └── chat/
│       └── chat.ts                 # Widget chat flottant (3 onglets: chat, notifications, users)
├── services/
│   ├── auth.service.ts             # Service authentification Angular
│   └── websocket.service.ts        # Service Socket.IO (connexion, messages, notifications)
├── guards/
│   └── auth.guard.ts               # Guard Angular pour routes protégées
├── app.routes.ts                   # MODIFIÉ: Routes avec authGuard
└── app.ts                          # MODIFIÉ: Intégration ChatComponent
```

## 🚀 Démarrage

### Backend

```powershell
# 1. Créer fichier .env (copier env.example)
# Ajouter: JWT_SECRET=votre-secret-ici

# 2. Démarrer PostgreSQL (Docker)
docker-compose up -d

# 3. Lancer le serveur
npm run start:dev
```

### Frontend

```powershell
cd chrysallis
npm start
```

## 📝 API Endpoints

### Authentification

**POST /auth/register**
```json
{
  "username": "agent007",
  "email": "agent@example.com",
  "password": "secret123",
  "fullName": "James Bond"
}
```

**Réponse:**
```json
{
  "access_token": "eyJhbGc...",
  "user": {
    "id": "uuid",
    "username": "agent007",
    "email": "agent@example.com",
    "fullName": "James Bond",
    "role": "agent"
  }
}
```

**POST /auth/login**
```json
{
  "username": "agent007",
  "password": "secret123"
}
```

### Routes Protégées

Toutes les routes `/missions`, `/reports`, `/steps` nécessitent maintenant un header:
```
Authorization: Bearer <access_token>
```

## 🔌 WebSocket Events

### Événements Émis par le Client

**Connexion:**
```javascript
socket.connect({
  auth: { token: 'your-jwt-token' }
});
```

**Envoyer un message:**
```javascript
socket.emit('chat-message', {
  message: "Bonjour!",
  recipientId: "optional-user-id" // Pour message privé
});
```

### Événements Reçus par le Client

**Messages chat:**
```javascript
socket.on('chat-message', (data) => {
  // data = { senderId, senderUsername, message, timestamp }
});
```

**Notifications de mission:**
```javascript
socket.on('mission-notification', (data) => {
  // data = { event, mission, timestamp }
  // event: 'mission-created', 'mission-updated', 'mission-completed', 
  //        'mission-cancelled', 'mission-deleted'
});
```

**Utilisateurs connectés:**
```javascript
socket.on('user-connected', (data) => {
  // data = { userId, username, totalUsers }
});

socket.on('user-disconnected', (data) => {
  // data = { userId, username, totalUsers }
});

socket.on('connected-users', (users) => {
  // users = [{ socketId, userId, username, connectedAt }]
});
```

## 💡 Utilisation Frontend

### 1. Se Connecter

Accédez à http://localhost:4200/login

- Créez un compte avec "S'inscrire"
- OU connectez-vous si vous avez déjà un compte

### 2. Accéder aux Missions

Une fois connecté, vous êtes redirigé vers la liste des missions.

### 3. Utiliser le Chat

Un widget flottant apparaît en bas à droite avec 3 onglets:

**Chat:** 
- Envoyez des messages à tous les agents connectés
- Messages instantanés avec horodatage

**Missions (Notifications):**
- Recevez des notifications en temps réel
- Création, modification, suppression de missions
- Codage couleur par type d'événement

**Utilisateurs:**
- Voir qui est connecté
- Heure de connexion de chaque agent

### 4. Notifications en Direct

Ouvrez plusieurs onglets avec différents comptes:
- Créez une mission dans un onglet
- Tous les autres onglets reçoivent la notification instantanément
- Modifiez le statut d'une mission → notification en temps réel

## 🔐 Sécurité

- ✅ Mots de passe hashés avec bcrypt (rounds=10)
- ✅ Tokens JWT avec expiration (24h)
- ✅ WebSocket authentifié (token vérifié à la connexion)
- ✅ AuthGuard sur toutes les routes frontend sensibles
- ✅ JWT validation sur toutes les routes backend
- ✅ CORS configuré pour localhost:4200

## 🧪 Test Complet

1. **Backend:**
```powershell
npm run start:dev
# Vérifiez: "Application is running on: http://localhost:3000"
```

2. **Frontend:**
```powershell
cd chrysallis
npm start
# Vérifiez: "Local: http://localhost:4200/"
```

3. **Inscription:**
- Allez sur http://localhost:4200/login
- Cliquez "Pas de compte ? S'inscrire"
- Remplissez le formulaire
- Vous êtes redirigé vers les missions

4. **Chat:**
- Le widget chat s'affiche en bas à droite
- Vérifiez l'indicateur vert (connecté)

5. **Multi-utilisateurs:**
- Ouvrez un second onglet en navigation privée
- Inscrivez un second utilisateur
- Dans l'onglet "Utilisateurs", vous verrez les 2 agents connectés

6. **Notifications:**
- Dans le premier onglet, créez une nouvelle mission
- Dans le second onglet, vérifiez l'onglet "Missions"
- La notification "✨ Mission créée" apparaît instantanément

7. **Messages:**
- Tapez un message dans l'onglet "Chat"
- Il apparaît dans tous les onglets ouverts

## 🎨 Personnalisation

### Changer le secret JWT

Éditez `.env`:
```
JWT_SECRET=votre-secret-super-securise-ici
```

### Modifier la durée du token

Dans `auth.module.ts`:
```typescript
JwtModule.register({
  secret: process.env.JWT_SECRET,
  signOptions: { expiresIn: '7d' } // 7 jours au lieu de 24h
})
```

### Ajouter des rôles personnalisés

Dans `user.entity.ts`:
```typescript
export enum UserRole {
  ADMIN = 'admin',
  AGENT = 'agent',
  VIEWER = 'viewer',
  MANAGER = 'manager',  // Nouveau rôle
}
```

## 🐛 Dépannage

**❌ "WebSocket: Connexion refusée"**
- Vérifiez que le backend tourne (port 3000)
- Vérifiez que vous êtes connecté (/login)
- Vérifiez la console: token présent ?

**❌ "401 Unauthorized"**
- Token expiré → reconnectez-vous
- Token invalide → effacez localStorage et reconnectez

**❌ "Unable to connect to database"**
- Vérifiez Docker: `docker ps`
- Vérifiez les credentials dans .env
- Lancez: `docker-compose up -d`

**❌ "Notifications ne s'affichent pas"**
- Ouvrez la console navigateur
- Vérifiez: `✅ [WebSocket] Connecté au serveur`
- Si absent, reconnectez-vous

## 📊 Logs

### Backend

Logs Winston avec emojis:
```
10:35:55 [Bootstrap] ✅ CORS activé pour: http://localhost:4200
10:36:07 [HTTP] 🌐 ➡️ POST /auth/login | IP: ::1
10:36:07 [AuthService] ✅ Connexion réussie: agent007
10:36:11 [ChatGateway] ✅ WebSocket: agent007 connecté
10:36:21 [ChatGateway] 📢 Notification mission: mission-created
```

### Frontend

Console logs navigateur:
```
🔵 [Frontend] → POST /auth/login
✅ [Frontend] ← Connexion réussie: agent007
🔌 [WebSocket] Connexion au serveur...
✅ [WebSocket] Connecté au serveur - Socket ID: abc123
📢 [WebSocket] ← Notification mission: mission-created
```

## ✅ Checklist Finale

- [✓] Backend démarré (port 3000)
- [✓] Frontend démarré (port 4200)
- [✓] PostgreSQL actif (Docker)
- [✓] Table `users` créée automatiquement
- [✓] Inscription fonctionne
- [✓] Connexion fonctionne
- [✓] Routes protégées (redirection vers /login)
- [✓] WebSocket connecté (point vert)
- [✓] Messages chat fonctionnent
- [✓] Notifications mission en temps réel
- [✓] Liste utilisateurs connectés
- [✓] Déconnexion fonctionne

## 🎉 Résumé

Vous avez maintenant un système complet avec:
- ✨ Authentification sécurisée (JWT)
- 💬 Chat en temps réel multi-utilisateurs
- 📢 Notifications instantanées pour les missions
- 👥 Gestion des utilisateurs connectés
- 🔐 Routes protégées (frontend + backend)
- 🎨 Interface moderne avec Tailwind CSS

**Tous les agents connectés sont instantanément notifiés de toute action sur les missions !**

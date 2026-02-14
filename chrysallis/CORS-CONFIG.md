# Configuration CORS pour utiliser le Front-End Angular avec votre API

## 📍 Fichier d'environnement créé

Le fichier `src/environments/environment.ts` est configuré avec un proxy Angular :

```typescript
export const environment = {
  production: false,
  apiUrl: '/api'  // Utilise le proxy Angular
};
```

## 🔧 Configuration Proxy Angular

Un fichier `proxy.conf.json` a été créé pour éviter les problèmes CORS :

```json
{
  "/api/*": {
    "target": "http://localhost:3000",
    "secure": true,
    "changeOrigin": true,
    "logLevel": "debug",
    "pathRewrite": {
      "^/api": ""
    }
  }
}
```

Le serveur de développement Angular est maintenant lancé avec : `ng serve --proxy-config proxy.conf.json`

**⚠️ Modifiez le port** dans `proxy.conf.json` si votre API n'est pas sur le port 3000.

## 🔧 Configuration CORS obligatoire dans votre API Spring Boot

Pour que votre front Angular puisse communiquer avec votre API, vous **DEVEZ** ajouter cette configuration CORS dans votre projet Spring Boot :

### Option 1 : Classe de Configuration (RECOMMANDÉ)

Créez un fichier `CorsConfig.java` dans le package `config` de votre API :

```java
package com.votre.package.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class CorsConfig implements WebMvcConfigurer {
    
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins("http://localhost:4200") // URL du front Angular
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true)
                .maxAge(3600);
    }
}
```

### Option 2 : Annotation @CrossOrigin sur les contrôleurs

Ajoutez cette annotation sur chaque contrôleur :

```java
@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:4200")
public class VotreControleur {
    // vos endpoints...
}
```

## 🚀 Démarrage

1. **Démarrez votre API Spring Boot** (elle doit tourner sur le port configuré)

2. **Démarrez le front Angular** :
   ```bash
   npm start
   ```

3. **Ouvrez** `http://localhost:4200` dans votre navigateur

## ✅ Vérification

- Ouvrez la console développeur (F12)
- Onglet "Network"
- Vous devriez voir les requêtes vers votre API
- Si vous voyez des erreurs CORS, vérifiez la configuration dans votre API Spring Boot

## 🎯 Pour utiliser l'API au lieu des données mockées

Vous devrez également modifier le `mission.service.ts` pour utiliser HttpClient et faire des appels à votre API.
Voulez-vous que je fasse cette modification maintenant ?

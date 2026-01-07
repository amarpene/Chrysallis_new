import {
    WebSocketGateway,
    WebSocketServer,
    SubscribeMessage,
    MessageBody,
    ConnectedSocket,
    OnGatewayConnection,
    OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Inject, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';

interface ConnectedUser {
    socketId: string;
    userId: string;
    username: string;
    connectedAt: Date;
}

@WebSocketGateway({
    cors: {
        origin: ['http://localhost:4200', 'http://127.0.0.1:4200'],
        credentials: true,
    },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    private connectedUsers: Map<string, ConnectedUser> = new Map();

    constructor(
        private jwtService: JwtService,
        @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
    ) { }

    async handleConnection(client: Socket) {
        try {
            // Essayer d'extraire le token JWT
            const token = client.handshake.auth.token;

            let username: string;
            let userId: string;

            if (token) {
                // Mode authentifié
                try {
                    const payload = this.jwtService.verify(token);
                    username = payload.username;
                    userId = payload.sub;
                } catch (error) {
                    // Token invalide, utiliser mode anonyme
                    username = client.handshake.auth.username || `Guest_${client.id.substring(0, 6)}`;
                    userId = client.id;
                }
            } else {
                // Mode anonyme (pour test)
                username = client.handshake.auth.username || `Guest_${client.id.substring(0, 6)}`;
                userId = client.id;
            }

            const user: ConnectedUser = {
                socketId: client.id,
                userId: userId,
                username: username,
                connectedAt: new Date(),
            };

            this.connectedUsers.set(client.id, user);

            this.logger.log(
                `✅ WebSocket: ${user.username} connecté (Socket: ${client.id})`,
                'ChatGateway',
            );

            // Informer tous les clients qu'un nouvel utilisateur est connecté
            this.server.emit('user-connected', {
                userId: user.userId,
                username: user.username,
                totalUsers: this.connectedUsers.size,
                connectedAt: user.connectedAt,
            });

            // Envoyer la liste des utilisateurs connectés au nouveau client
            client.emit('connected-users', Array.from(this.connectedUsers.values()));
        } catch (error) {
            this.logger.error(`❌ WebSocket: Erreur de connexion`, 'ChatGateway');
            client.disconnect();
        }
    }

    handleDisconnect(client: Socket) {
        const user = this.connectedUsers.get(client.id);

        if (user) {
            this.logger.log(
                `🔌 WebSocket: ${user.username} déconnecté`,
                'ChatGateway',
            );

            this.connectedUsers.delete(client.id);

            // Informer tous les clients
            this.server.emit('user-disconnected', {
                userId: user.userId,
                username: user.username,
                totalUsers: this.connectedUsers.size,
            });
        }
    }

    @SubscribeMessage('chat-message')
    handleChatMessage(
        @MessageBody() data: { message: string; recipient?: string },
        @ConnectedSocket() client: Socket,
    ) {
        const sender = this.connectedUsers.get(client.id);

        if (!sender) {
            this.logger.warn(`⚠️  Message reçu d'un client non connecté`, 'ChatGateway');
            return;
        }

        this.logger.log(
            `💬 Message de ${sender.username}: ${data.message.substring(0, 50)}${data.message.length > 50 ? '...' : ''}`,
            'ChatGateway',
        );

        const messagePayload = {
            senderUsername: sender.username,
            message: data.message,
            timestamp: new Date(),
        };

        // Si un destinataire spécifique est ciblé
        if (data.recipient) {
            const recipient = Array.from(this.connectedUsers.values()).find(
                (u) => u.username === data.recipient,
            );

            if (recipient) {
                // Envoyer au destinataire
                this.server.to(recipient.socketId).emit('chat-message', messagePayload);
                // Confirmer à l'expéditeur
                client.emit('chat-message', messagePayload);
                this.logger.log(`📨 Message privé envoyé à ${recipient.username}`, 'ChatGateway');
            } else {
                this.logger.warn(`⚠️  Destinataire ${data.recipient} non trouvé`, 'ChatGateway');
            }
        } else {
            // Message broadcast à tous les clients connectés
            this.server.emit('chat-message', messagePayload);
        }
    }

    // Méthode pour envoyer des notifications de mission
    sendMissionNotification(event: string, missionData: any) {
        this.logger.log(
            `📢 Notification mission: ${event} - ${missionData.title}`,
            'ChatGateway',
        );

        this.server.emit('mission-notification', {
            event,
            mission: missionData,
            timestamp: new Date(),
        });
    }

    // Envoyer un événement à un utilisateur spécifique (par username)
    sendToUser(username: string, event: string, payload: any) {
        const user = Array.from(this.connectedUsers.values()).find(u => u.username === username);
        if (user) {
            this.logger.log(`📨 Envoi ciblé à ${username}: ${event}`, 'ChatGateway');
            this.server.to(user.socketId).emit(event, payload);
        } else {
            this.logger.warn(`⚠️ Utilisateur ${username} non connecté pour ${event}`, 'ChatGateway');
        }
    }
}

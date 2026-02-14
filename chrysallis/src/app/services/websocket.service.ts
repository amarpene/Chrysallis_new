import { Injectable, inject } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface ChatMessage {
    senderUsername: string;
    message: string;
    timestamp: Date;
}

export interface MissionNotification {
    event: string;
    mission: any;
    timestamp: Date;
}

export interface MissionAssignedPayload {
    id: string;
    title: string;
    status: string;
    agentReferent: string;
    oldStatus?: string;
}

export interface ConnectedUser {
    socketId: string;
    userId: string;
    username: string;
    connectedAt: Date;
}

@Injectable({
    providedIn: 'root'
})
export class WebsocketService {
    private socket: Socket | null = null;
    private serverUrl = 'http://localhost:3000';
    private authService = inject(AuthService);

    connect(): void {
        const token = this.authService.getToken();
        const user = this.authService.currentUser();

        console.log(`🔌 [WebSocket] Connexion au serveur...`);

        this.socket = io(this.serverUrl, {
            auth: {
                token: token,
                username: user?.username || 'Anonymous'
            },
            transports: ['websocket', 'polling']
        });

        this.socket.on('connect', () => {
            console.log('✅ [WebSocket] Connecté au serveur - Socket ID:', this.socket?.id);
        });

        this.socket.on('disconnect', () => {
            console.log('🔌 [WebSocket] Déconnecté du serveur');
        });

        this.socket.on('connect_error', (error) => {
            console.error('❌ [WebSocket] Erreur de connexion:', error);
        });
    }

    disconnect(): void {
        if (this.socket) {
            console.log('🔌 [WebSocket] Déconnexion manuelle');
            this.socket.disconnect();
            this.socket = null;
        }
    }

    sendMessage(message: string, recipient?: string): void {
        if (!this.socket) {
            console.error('❌ [WebSocket] Socket non connecté');
            return;
        }

        if (recipient) {
            console.log(`💬 [WebSocket] Envoi message privé à ${recipient}: ${message.substring(0, 50)}`);
        } else {
            console.log(`💬 [WebSocket] Envoi message broadcast: ${message.substring(0, 50)}`);
        }
        this.socket.emit('chat-message', { message, recipient });
    }

    onChatMessage(): Observable<ChatMessage> {
        return new Observable(observer => {
            if (!this.socket) {
                console.error('❌ [WebSocket] Socket non connecté');
                return;
            }

            this.socket.on('chat-message', (data: ChatMessage) => {
                console.log(`💬 [WebSocket] ← Message reçu de ${data.senderUsername}`);
                observer.next(data);
            });

            return () => {
                this.socket?.off('chat-message');
            };
        });
    }

    onMissionNotification(): Observable<MissionNotification> {
        return new Observable(observer => {
            if (!this.socket) {
                console.error('❌ [WebSocket] Socket non connecté');
                return;
            }

            this.socket.on('mission-notification', (data: MissionNotification) => {
                console.log(`📢 [WebSocket] ← Notification mission: ${data.event}`, data.mission);
                observer.next(data);
            });

            return () => {
                this.socket?.off('mission-notification');
            };
        });
    }

    onMissionAssigned(): Observable<MissionAssignedPayload> {
        return new Observable(observer => {
            if (!this.socket) return;
            this.socket.on('mission-assigned', (data: MissionAssignedPayload) => {
                console.log(`🎯 [WebSocket] ← Mission assignée pour vous: ${data.title}`);
                observer.next(data);
            });
            return () => this.socket?.off('mission-assigned');
        });
    }

    onUserConnected(): Observable<any> {
        return new Observable(observer => {
            if (!this.socket) return;

            this.socket.on('user-connected', (data) => {
                console.log(`👤 [WebSocket] Utilisateur connecté: ${data.username}`);
                observer.next(data);
            });

            return () => {
                this.socket?.off('user-connected');
            };
        });
    }

    onUserDisconnected(): Observable<any> {
        return new Observable(observer => {
            if (!this.socket) return;

            this.socket.on('user-disconnected', (data) => {
                console.log(`👤 [WebSocket] Utilisateur déconnecté: ${data.username}`);
                observer.next(data);
            });

            return () => {
                this.socket?.off('user-disconnected');
            };
        });
    }

    onConnectedUsers(): Observable<ConnectedUser[]> {
        return new Observable(observer => {
            if (!this.socket) return;

            this.socket.on('connected-users', (users: ConnectedUser[]) => {
                console.log(`👥 [WebSocket] ${users.length} utilisateur(s) connecté(s)`);
                observer.next(users);
            });

            return () => {
                this.socket?.off('connected-users');
            };
        });
    }

    isConnected(): boolean {
        return this.socket?.connected ?? false;
    }
}

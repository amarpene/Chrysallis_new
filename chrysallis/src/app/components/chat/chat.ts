import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { WebsocketService, ChatMessage, MissionNotification, ConnectedUser } from '../../services/websocket.service';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-chat',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    template: `
    <div class="fixed bottom-4 right-4 w-96 bg-gray-800 rounded-lg shadow-2xl border border-gray-700 flex flex-col max-h-[600px]">
      <!-- Header -->
      <div class="bg-indigo-600 px-4 py-3 rounded-t-lg flex justify-between items-center">
        <div class="flex items-center gap-2">
          <span class="text-white font-semibold">💬 Chat & Notifications</span>
          @if (wsService.isConnected()) {
            <span class="w-2 h-2 bg-green-400 rounded-full"></span>
          } @else {
            <span class="w-2 h-2 bg-red-400 rounded-full"></span>
          }
        </div>
        <button (click)="toggleChat()" class="text-white hover:text-gray-200">
          {{ isOpen() ? '−' : '+' }}
        </button>
      </div>

      @if (isOpen()) {
        <!-- Tabs -->
        <div class="flex border-b border-gray-700">
          <button 
            (click)="activeTab.set('chat')"
            [class.bg-gray-700]="activeTab() === 'chat'"
            [class.text-indigo-400]="activeTab() === 'chat'"
            class="flex-1 px-4 py-2 text-sm text-gray-400 hover:bg-gray-700"
          >
            Chat ({{ messages().length }})
          </button>
          <button 
            (click)="activeTab.set('notifications')"
            [class.bg-gray-700]="activeTab() === 'notifications'"
            [class.text-indigo-400]="activeTab() === 'notifications'"
            class="flex-1 px-4 py-2 text-sm text-gray-400 hover:bg-gray-700"
          >
            Missions ({{ notifications().length }})
          </button>
          <button 
            (click)="activeTab.set('users')"
            [class.bg-gray-700]="activeTab() === 'users'"
            [class.text-indigo-400]="activeTab() === 'users'"
            class="flex-1 px-4 py-2 text-sm text-gray-400 hover:bg-gray-700"
          >
            Utilisateurs ({{ connectedUsers().length }})
          </button>
        </div>

        <!-- Chat Tab -->
        @if (activeTab() === 'chat') {
          <!-- Destinataire sélectionné ou broadcast -->
          <div class="px-4 py-2 bg-gray-700 border-b border-gray-600 flex justify-between items-center">
            @if (selectedRecipient()) {
              <span class="text-sm text-gray-300">
                💬 Message privé à: <span class="text-indigo-400 font-semibold">{{ selectedRecipient() }}</span>
              </span>
              <button 
                (click)="selectRecipient(null)"
                class="text-gray-400 hover:text-white text-xs"
              >
                ❌ Annuler
              </button>
            } @else {
              <span class="text-sm text-gray-300">
                📢 Broadcast à tous les utilisateurs
              </span>
            }
          </div>
          
          <div class="flex-1 overflow-y-auto p-4 space-y-3 max-h-[400px]">
            @for (msg of messages(); track msg.timestamp) {
              <div class="bg-gray-700 p-3 rounded">
                <div class="flex justify-between items-start mb-1">
                  <span class="text-indigo-400 text-sm font-semibold">{{ msg.senderUsername }}</span>
                  <span class="text-gray-500 text-xs">{{ formatTime(msg.timestamp) }}</span>
                </div>
                <p class="text-gray-200 text-sm">{{ msg.message }}</p>
              </div>
            }
            @if (messages().length === 0) {
              <p class="text-gray-500 text-sm text-center py-8">Aucun message pour le moment</p>
            }
          </div>
          
          <form [formGroup]="messageForm" (ngSubmit)="sendMessage()" class="p-4 border-t border-gray-700">
            <div class="flex gap-2">
              <input 
                type="text"
                formControlName="message"
                [placeholder]="selectedRecipient() ? 'Message privé à ' + selectedRecipient() + '...' : 'Tapez votre message...'"
                class="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded text-gray-100 text-sm focus:ring-2 focus:ring-indigo-500"
              />
              <button 
                type="submit"
                [disabled]="messageForm.invalid"
                class="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-600 text-white px-4 py-2 rounded text-sm font-semibold"
              >
                Envoyer
              </button>
            </div>
          </form>
        }

        <!-- Notifications Tab -->
        @if (activeTab() === 'notifications') {
          <div class="flex-1 overflow-y-auto p-4 space-y-2 max-h-[450px]">
            @for (notif of notifications(); track notif.timestamp) {
              <div class="bg-gray-700 p-3 rounded border-l-4" 
                   [class.border-green-500]="notif.event === 'mission-created'"
                   [class.border-blue-500]="notif.event === 'mission-updated'"
                   [class.border-yellow-500]="notif.event === 'mission-completed'"
                   [class.border-red-500]="notif.event === 'mission-deleted' || notif.event === 'mission-cancelled'">
                <div class="flex justify-between items-start mb-1">
                  <span class="text-sm font-semibold" 
                        [class.text-green-400]="notif.event === 'mission-created'"
                        [class.text-blue-400]="notif.event === 'mission-updated'"
                        [class.text-yellow-400]="notif.event === 'mission-completed'"
                        [class.text-red-400]="notif.event === 'mission-deleted' || notif.event === 'mission-cancelled'">
                    {{ getNotificationLabel(notif.event) }}
                  </span>
                  <span class="text-gray-500 text-xs">{{ formatTime(notif.timestamp) }}</span>
                </div>
                <p class="text-gray-200 text-sm font-medium">{{ notif.mission.title }}</p>
                <p class="text-gray-400 text-xs mt-1">Status: {{ notif.mission.status }}</p>
              </div>
            }
            @if (notifications().length === 0) {
              <p class="text-gray-500 text-sm text-center py-8">Aucune notification</p>
            }
          </div>
        }

        <!-- Users Tab -->
        @if (activeTab() === 'users') {
          <div class="flex-1 overflow-y-auto p-4 space-y-2 max-h-[450px]">
            @for (user of connectedUsers(); track user.userId) {
              <div class="bg-gray-700 p-3 rounded flex items-center gap-3">
                <span class="w-2 h-2 bg-green-400 rounded-full"></span>
                <div class="flex-1">
                  <p class="text-gray-200 text-sm font-medium">{{ user.username }}</p>
                  <p class="text-gray-500 text-xs">Connecté depuis {{ formatTime(user.connectedAt) }}</p>
                </div>
                <button
                  (click)="selectRecipient(user.username)"
                  class="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1 rounded text-xs font-semibold transition-colors"
                  title="Envoyer un message privé"
                >
                  💬 Message
                </button>
              </div>
            }
            @if (connectedUsers().length === 0) {
              <p class="text-gray-500 text-sm text-center py-8">Aucun utilisateur connecté</p>
            }
          </div>
        }
      }
    </div>
  `
})
export class ChatComponent implements OnInit, OnDestroy {
    private fb = inject(FormBuilder);
    wsService = inject(WebsocketService);

    isOpen = signal(true);
    activeTab = signal<'chat' | 'notifications' | 'users'>('notifications');
    messages = signal<ChatMessage[]>([]);
    notifications = signal<MissionNotification[]>([]);
    connectedUsers = signal<ConnectedUser[]>([]);
    selectedRecipient = signal<string | null>(null);

    messageForm = this.fb.group({
        message: ['', Validators.required]
    });

    private subscriptions: Subscription[] = [];

    ngOnInit() {
        // Connexion WebSocket avec authentification
        this.wsService.connect();

        // Écouter les messages
        this.subscriptions.push(
            this.wsService.onChatMessage().subscribe(msg => {
                this.messages.update(msgs => [...msgs, msg]);
            })
        );

        // Écouter les notifications
        this.subscriptions.push(
            this.wsService.onMissionNotification().subscribe(notif => {
                this.notifications.update(notifs => [notif, ...notifs].slice(0, 50));
            })
        );

        // Écouter les utilisateurs connectés
        this.subscriptions.push(
            this.wsService.onConnectedUsers().subscribe(users => {
                this.connectedUsers.set(users);
            })
        );

        this.subscriptions.push(
            this.wsService.onUserConnected().subscribe(() => {
                // Refresh sera géré par connected-users
            })
        );

        this.subscriptions.push(
            this.wsService.onUserDisconnected().subscribe(() => {
                // Refresh sera géré par connected-users
            })
        );
    }

    ngOnDestroy() {
        this.subscriptions.forEach(sub => sub.unsubscribe());
        this.wsService.disconnect();
    }

    toggleChat() {
        this.isOpen.update(v => !v);
    }

    sendMessage() {
        if (this.messageForm.invalid) return;

        const message = this.messageForm.value.message!;
        const recipient = this.selectedRecipient();

        this.wsService.sendMessage(message, recipient || undefined);
        this.messageForm.reset();
    }

    selectRecipient(username: string | null) {
        this.selectedRecipient.set(username);
        // Basculer automatiquement vers l'onglet chat
        if (username) {
            this.activeTab.set('chat');
        }
    }

    formatTime(date: Date | string): string {
        const d = new Date(date);
        return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    }

    getNotificationLabel(event: string): string {
        const labels: Record<string, string> = {
            'mission-created': '✨ Mission créée',
            'mission-updated': '📝 Mission modifiée',
            'mission-completed': '✅ Mission terminée',
            'mission-cancelled': '❌ Mission annulée',
            'mission-deleted': '🗑️ Mission supprimée'
        };
        return labels[event] || event;
    }
}

import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { Mission } from '../models/mission.model';
import { MissionStep } from '../models/mission-step.model';
import { MissionReport } from '../models/mission-report.model';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class MissionService {
  private apiUrl = environment.apiUrl;
  private missions = signal<Mission[]>([]);
  private authService = inject(AuthService);

  // Signal public en lecture seule pour les composants
  readonly missionsSignal = this.missions.asReadonly();

  constructor(private http: HttpClient) {
    this.loadMissions();
  }

  // Charger toutes les missions depuis l'API
  private loadMissions() {
    const user = this.authService.currentUser();
    let url = `${this.apiUrl}/missions`;

    if (user?.role === 'agent') {
      url += `?assignedTo=${encodeURIComponent(user.username)}`;
    }

    this.http.get<Mission[]>(url).subscribe({
      next: (missions) => {
        this.missions.set(missions);
      },
      error: (error) => console.error('Erreur chargement missions:', error)
    });
  }

  // Récupérer toutes les missions
  getMissions(): Observable<Mission[]> {
    return this.http.get<Mission[]>(`${this.apiUrl}/missions`);
  }

  // Recharger les missions depuis l'API et mettre à jour le signal
  refreshMissions(): Observable<Mission[]> {
    const user = this.authService.currentUser();
    let url = `${this.apiUrl}/missions`;

    if (user?.role === 'agent') {
      url += `?assignedTo=${encodeURIComponent(user.username)}`;
    }

    return this.http.get<Mission[]>(url).pipe(
      tap(missions => this.missions.set(missions))
    );
  }

  // Créer une mission
  createMission(mission: Omit<Mission, 'id'>): Observable<Mission> {
    return this.http.post<Mission>(`${this.apiUrl}/missions`, mission).pipe(
      tap((createdMission) => {
        console.log('Mission créée dans le service:', createdMission);
        this.loadMissions();
      })
    );
  }

  // Récupérer une mission par ID, retourne null si 404
  getMissionById(id: string): Observable<Mission | null> {
    return this.http.get<Mission>(`${this.apiUrl}/missions/${id}`).pipe(
      catchError(err => {
        if (err.status === 404) {
          return of(null); // mission non trouvée
        }
        throw err;
      })
    );
  }

  // Récupérer les étapes d'une mission
  getStepsForMission(missionId: string): Observable<MissionStep[]> {
    return this.http.get<MissionStep[]>(`${this.apiUrl}/missions/${missionId}/steps`);
  }

  // Récupérer les rapports d'une mission
  getReportsForMission(missionId: string): Observable<MissionReport[]> {
    return this.http.get<MissionReport[]>(`${this.apiUrl}/missions/${missionId}/reports`);
  }

  // Mettre à jour une mission
  updateMission(id: string, updatedMission: Partial<Mission>): Observable<Mission> {
    return this.http.patch<Mission>(`${this.apiUrl}/missions/${id}`, updatedMission).pipe(
      tap(() => this.loadMissions())
    );
  }

  // Ajouter une étape à une mission
  addStep(missionId: string, step: Omit<MissionStep, 'id' | 'createdAt' | 'updatedAt'>): Observable<MissionStep> {
    return this.http.post<MissionStep>(`${this.apiUrl}/missions/${missionId}/steps`, step);
  }

  // Mettre à jour une étape
  updateStep(missionId: string, stepId: string, updatedStep: MissionStep): Observable<MissionStep> {
    return this.http.patch<MissionStep>(`${this.apiUrl}/missions/${missionId}/steps/${stepId}`, updatedStep);
  }

  // Supprimer une étape
  deleteStep(missionId: string, stepId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/missions/${missionId}/steps/${stepId}`);
  }

  // Ajouter un rapport à une mission
  addReport(missionId: string, report: Omit<MissionReport, 'id' | 'createdAt' | 'updatedAt'>): Observable<MissionReport> {
    return this.http.post<MissionReport>(`${this.apiUrl}/missions/${missionId}/reports`, report);
  }

  // Mettre à jour un rapport
  updateReport(missionId: string, reportId: string, updatedReport: MissionReport): Observable<MissionReport> {
    return this.http.patch<MissionReport>(`${this.apiUrl}/missions/${missionId}/reports/${reportId}`, updatedReport);
  }

  // Supprimer un rapport
  deleteReport(missionId: string, reportId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/missions/${missionId}/reports/${reportId}`);
  }

  // Supprimer une mission
  deleteMission(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/missions/${id}`).pipe(
      tap(() => this.loadMissions())
    );
  }

  // Annuler une mission
  cancelMission(id: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/missions/${id}/cancel`, {}).pipe(
      tap(() => this.loadMissions())
    );
  }

  // Compléter une mission
  completeMission(id: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/missions/${id}/complete`, {}).pipe(
      tap(() => this.loadMissions())
    );
  }
}

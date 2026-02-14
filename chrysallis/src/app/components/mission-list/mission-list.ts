import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Status } from '../../models/status.enum';
import { Mission } from '../../models/mission.model';
import { MissionService } from '../../services/mission.service';
import { AuthService } from '../../services/auth.service';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-mission-list',
  imports: [RouterModule, ReactiveFormsModule],
  templateUrl: './mission-list.html',
  styleUrls: ['./mission-list.scss'],
})
export class MissionList {
  private missionService = inject(MissionService);
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);

  showCreateForm = signal(false);
  statuses = Object.values(Status);
  currentUser = this.authService.currentUser;
  isAdmin = computed(() => this.currentUser()?.role === 'admin');

  createForm = this.fb.group({
    title: ['', Validators.required],
    agentReferent: ['', Validators.required],
    assignedAgent: ['', Validators.required],
    startDate: ['', Validators.required],
    endDate: ['', Validators.required],
    status: ['planned', Validators.required],
  });

  constructor() {
    this.missionService.refreshMissions().subscribe();

    // Pré-remplir agentReferent avec l'utilisateur actuel
    const user = this.currentUser();
    if (user) {
      this.createForm.patchValue({
        agentReferent: user.username
      });
    }
  }

  createMission() {
    if (this.createForm.valid) {
      const formValue = this.createForm.value;

      const mission = {
        title: formValue.title!,
        agentReferent: formValue.agentReferent!,
        assignedAgent: formValue.assignedAgent!,
        startDate: new Date(formValue.startDate!).toISOString(),
        endDate: new Date(formValue.endDate!).toISOString(),
        status: formValue.status!,
      };

      console.log('📤 Envoi de la mission:', mission);

      this.missionService.createMission(mission as any).subscribe({
        next: (response) => {
          console.log('✅ Mission créée:', response);
          this.createForm.reset({ status: 'planned' });
          this.showCreateForm.set(false);
          this.missionService.refreshMissions().subscribe();
        },
        error: (error) => {
          console.error('❌ Erreur création mission:', error);
          alert('Erreur: ' + (error.error?.message || error.message || 'Voir console'));
        }
      });
    } else {
      console.error('❌ Formulaire invalide:', this.createForm.value);
      alert('Veuillez remplir tous les champs obligatoires');
    }
  }

  allMissions = computed(() => this.missionService.missionsSignal());

  ongoingMissions = computed(() =>
    this.missionService.missionsSignal().filter((m: Mission) => m.status === Status.IN_PROGRESS)
  );

  getStatusClass(status: Status | string) {
    switch (status) {
      case Status.IN_PROGRESS:
      case 'in_progress':
        return 'bg-blue-500 text-blue-100';
      case Status.COMPLETED:
      case 'completed':
        return 'bg-green-500 text-green-100';
      case Status.PLANNED:
      case 'planned':
        return 'bg-yellow-500 text-yellow-100';
      case Status.CANCELLED:
      case 'cancelled':
        return 'bg-gray-500 text-gray-100';
      case Status.ABORTED:
      case 'aborted':
        return 'bg-red-500 text-red-100';
      default: return 'bg-gray-500 text-gray-100';
    }
  }
}

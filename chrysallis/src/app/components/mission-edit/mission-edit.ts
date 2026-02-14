import { Component, computed, effect, inject, signal } from '@angular/core';
import { MissionService } from '../../services/mission.service';
import { AuthService } from '../../services/auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Status } from '../../models/status.enum';
import { Mission } from '../../models/mission.model';
import { MissionStep } from '../../models/mission-step.model';
import { MissionReport } from '../../models/mission-report.model';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { map, switchMap } from 'rxjs/operators';

@Component({
  selector: 'app-mission-edit',
  imports: [ReactiveFormsModule],
  templateUrl: './mission-edit.html',
  styleUrls: ['./mission-edit.scss'],
})
export class MissionEdit {
  private missionService = inject(MissionService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private fb = inject(FormBuilder);

  currentUser = this.authService.currentUser;
  isAdmin = computed(() => this.currentUser()?.role === 'admin');
  isAgent = computed(() => this.currentUser()?.role === 'agent');

  id = toSignal(this.route.paramMap.pipe(
    map(params => params.get('id') ?? '')
  ), { requireSync: true });

  mission = toSignal(this.route.paramMap.pipe(
    map(params => params.get('id') ?? ''),
    switchMap(id => this.missionService.getMissionById(id))
  ));

  steps = toSignal(this.route.paramMap.pipe(
    map(params => params.get('id') ?? ''),
    switchMap(id => this.missionService.getStepsForMission(id))
  ), { initialValue: [] });

  reports = toSignal(this.route.paramMap.pipe(
    map(params => params.get('id') ?? ''),
    switchMap(id => this.missionService.getReportsForMission(id))
  ), { initialValue: [] });

  statuses = Object.values(Status);

  missionForm = this.fb.group({
    status: ['planned', [Validators.required]],
    startDate: ['', Validators.required],
    endDate: ['', Validators.required],
    agentReferent: ['', Validators.required],
    title: ['', Validators.required],
  });

  // UI state
  saving = signal(false);
  deleting = signal(false);
  infoMessage = signal('');
  errorMessage = signal('');

  showAddStepForm = signal(false);
  stepForm = this.fb.group({
    description: ['', Validators.required],
    agentAssigned: ['', Validators.required],
    location: ['', Validators.required],
    startDate: ['', Validators.required],
    endDate: ['', Validators.required],
    status: ['planned', [Validators.required]],
  });

  showAddReportForm = signal(false);
  reportForm = this.fb.group({
    details: ['', Validators.required],
    agentAuthor: ['', Validators.required],
  });

  constructor() {
    effect(() => {
      const currentMission = this.mission();
      if (currentMission) {
        this.missionForm.patchValue({
          title: currentMission.title,
          status: currentMission.status,
          startDate: this.formatDateForInput(currentMission.startDate),
          endDate: this.formatDateForInput(currentMission.endDate),
          agentReferent: currentMission.agentReferent,
        }, { emitEvent: false });

        // Si agent, désactiver tous les champs sauf le statut
        if (this.isAgent()) {
          this.missionForm.get('title')?.disable();
          this.missionForm.get('startDate')?.disable();
          this.missionForm.get('endDate')?.disable();
          this.missionForm.get('agentReferent')?.disable();
        }
      }
    });
  }

  private formatDateForInput(date: any): string {
    if (!date) return '';
    const d = new Date(date);
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${month}-${day}`;
  }

  addStep() {
    if (this.stepForm.valid) {
      const step = {
        ...this.stepForm.value,
      };

      this.missionService.addStep(this.id(), step as any).subscribe({
        next: () => {
          this.stepForm.reset({ status: Status.PLANNED });
          this.showAddStepForm.set(false);
          this.infoMessage.set('Step créé avec succès');
          // Envoyer notification à l'admin si c'est un agent qui crée
          if (this.isAgent()) {
            console.log('🔔 Agent a créé un step - notification admin');
          }
        },
        error: (err) => {
          console.error('Erreur ajout step:', err);
          this.errorMessage.set('Erreur lors de la création du step');
        }
      });
    }
  }

  deleteStep(stepId: string) {
    if (!this.isAdmin()) {
      this.errorMessage.set('Seul l\'admin peut supprimer des steps');
      return;
    }

    this.missionService.deleteStep(this.id(), stepId).subscribe({
      next: () => {
        this.infoMessage.set('Step supprimé avec succès');
      },
      error: (err) => {
        console.error('Erreur suppression step:', err);
        this.errorMessage.set('Erreur lors de la suppression du step');
      }
    });
  }

  addReport() {
    if (this.reportForm.valid) {
      const report = {
        ...this.reportForm.value,
      };

      this.missionService.addReport(this.id(), report as any).subscribe({
        next: () => {
          this.reportForm.reset();
          this.showAddReportForm.set(false);
          this.infoMessage.set('Rapport créé avec succès');
          // Envoyer notification à l'admin si c'est un agent qui crée
          if (this.isAgent()) {
            console.log('🔔 Agent a créé un rapport - notification admin');
          }
        },
        error: (err) => {
          console.error('Erreur ajout report:', err);
          this.errorMessage.set('Erreur lors de la création du rapport');
        }
      });
    }
  }

  deleteReport(reportId: string) {
    if (!this.isAdmin()) {
      this.errorMessage.set('Seul l\'admin peut supprimer des rapports');
      return;
    }

    this.missionService.deleteReport(this.id(), reportId).subscribe({
      next: () => {
        this.infoMessage.set('Rapport supprimé avec succès');
      },
      error: (err) => {
        console.error('Erreur suppression report:', err);
        this.errorMessage.set('Erreur lors de la suppression du rapport');
      }
    });
  }

  getStatusClass(status: Status | string) {
    switch (status) {
      case Status.IN_PROGRESS:
      case 'IN_PROGRESS':
      case 'in_progress':
        return 'bg-blue-500 text-blue-100';
      case Status.COMPLETED:
      case 'COMPLETED':
      case 'completed':
        return 'bg-green-500 text-green-100';
      case Status.PLANNED:
      case 'PLANNED':
      case 'planned':
        return 'bg-yellow-500 text-yellow-100';
      case Status.CANCELLED:
      case 'CANCELLED':
      case 'cancelled':
        return 'bg-orange-500 text-orange-100';
      case Status.ABORTED:
      case 'ABORTED':
      case 'aborted':
        return 'bg-red-500 text-red-100';
      default: return 'bg-gray-500 text-gray-100';
    }
  }

  goBack() {
    this.router.navigate(['/']);
  }

  saveMission() {
    const currentMission = this.mission();
    if (!currentMission) return;

    this.saving.set(true);
    this.infoMessage.set('');
    this.errorMessage.set('');

    let updateData: any;

    if (this.isAgent()) {
      // Agent ne modifie que le statut
      updateData = {
        status: this.missionForm.get('status')?.value
      };
    } else if (this.isAdmin()) {
      // Admin modifie uniquement les champs autorisés par le DTO
      const form = this.missionForm.value as any;
      updateData = {
        title: form.title,
        status: form.status,
        agentReferent: form.agentReferent,
        ...(form.startDate ? { startDate: form.startDate } : {}),
        ...(form.endDate ? { endDate: form.endDate } : {}),
      };
    }

    this.missionService.updateMission(currentMission.id, updateData as Mission).subscribe({
      next: () => {
        this.saving.set(false);
        this.infoMessage.set('Mission mise à jour avec succès');
        // Notification admin si c'est un agent qui modifie
        if (this.isAgent()) {
          console.log('🔔 Agent a modifié le statut - notification admin');
        }
      },
      error: (err) => {
        this.saving.set(false);
        this.errorMessage.set("Erreur lors de la mise à jour de la mission");
        console.error('Erreur save mission:', err);
      }
    });
  }

  deleteMission() {
    if (!this.isAdmin()) {
      this.errorMessage.set('Seul l\'admin peut supprimer des missions');
      return;
    }

    const currentMission = this.mission();
    if (!currentMission) return;
    if (!confirm('Supprimer cette mission ? Cette action est définitive.')) return;

    this.deleting.set(true);
    this.errorMessage.set('');

    this.missionService.deleteMission(currentMission.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.router.navigate(['/']);
      },
      error: (err) => {
        this.deleting.set(false);
        this.errorMessage.set('Erreur lors de la suppression de la mission');
        console.error('Erreur delete mission:', err);
      }
    });
  }

  cancelMission() {
    if (!this.isAdmin()) {
      this.errorMessage.set('Seul l\'admin peut annuler des missions');
      return;
    }

    const currentMission = this.mission();
    if (!currentMission) return;
    if (!confirm('Annuler cette mission ?')) return;

    const updatedMission = { ...currentMission, status: Status.CANCELLED };
    this.missionService.updateMission(currentMission.id, updatedMission).subscribe({
      next: () => {
        this.infoMessage.set('Mission annulée');
      },
      error: (err) => {
        this.errorMessage.set('Erreur lors de l\'annulation de la mission');
        console.error('Erreur cancel mission:', err);
      }
    });
  }

  completeMission() {
    if (!this.isAdmin() && !this.isAgent()) {
      this.errorMessage.set('Vous n\'avez pas les permissions pour compléter cette mission');
      return;
    }

    const currentMission = this.mission();
    if (!currentMission) return;
    if (!confirm('Marquer cette mission comme complétée ?')) return;

    const updatedMission = { ...currentMission, status: Status.COMPLETED };
    this.missionService.updateMission(currentMission.id, updatedMission).subscribe({
      next: () => {
        this.infoMessage.set('Mission marquée comme complétée');
      },
      error: (err) => {
        this.errorMessage.set('Erreur lors de la complétion de la mission');
        console.error('Erreur complete mission:', err);
      }
    });
  }
}

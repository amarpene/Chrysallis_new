
import { Routes } from '@angular/router';
import { MissionList } from './components/mission-list/mission-list';
import { MissionEdit } from './components/mission-edit/mission-edit';
import { LoginComponent } from './components/login/login';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    component: LoginComponent
  },
  {
    path: '',
    component: MissionList,
    canActivate: [authGuard]
  },
  {
    path: 'mission/:id',
    component: MissionEdit,
    canActivate: [authGuard]
  },
  {
    path: '**',
    redirectTo: ''
  }
];

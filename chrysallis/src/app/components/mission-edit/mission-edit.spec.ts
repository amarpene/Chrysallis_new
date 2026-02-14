import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MissionEdit } from './mission-edit';

describe('MissionEditComponent', () => {
  let component: MissionEdit;
  let fixture: ComponentFixture<MissionEdit>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MissionEdit]
    }).compileComponents();

    fixture = TestBed.createComponent(MissionEdit);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with empty form', () => {
    expect(component.missionForm).toBeDefined();
    expect(component.missionForm.valid).toBeFalsy();
  });

  it('should validate required fields', () => {
    const form = component.missionForm;
    expect(form.get('title')?.hasError('required')).toBeTruthy();
  });
});

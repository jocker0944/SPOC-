import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatDividerModule } from '@angular/material/divider';
import { HotToastService } from '@ngneat/hot-toast';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RoleService } from '../../../../core/services/role.service';
import { Role, Permission, PermissionCode } from '../../../../core/models/role.model';

@Component({
  selector: 'app-role-edit',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatCheckboxModule,
    MatSlideToggleModule,
    MatDividerModule,
    MatChipsModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './role-edit.component.html',
  styleUrls: ['./role-edit.component.scss']
})
export class RoleEditComponent implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private roleService = inject(RoleService);
  private toast = inject(HotToastService);

  // Signaux pour la réactivité
  isEditMode = signal<boolean>(false);
  loading = signal<boolean>(false);
  saving = signal<boolean>(false);
  currentRole = signal<Role | null>(null);

  // Formulaire
  roleForm!: FormGroup;
  
  // Permissions disponibles
  availablePermissions: { code: string; label: string; description: string; module: string }[] = [
    { code: 'dashboard.stats', label: 'Statistiques du tableau de bord', description: 'Accès aux statistiques du tableau de bord', module: 'dashboard' },
    { code: 'dashboard.tickets', label: 'Tickets du tableau de bord', description: 'Accès aux tickets depuis le tableau de bord', module: 'dashboard' },
    { code: 'tickets.view', label: 'Voir les tickets', description: 'Consulter la liste des tickets', module: 'tickets' },
    { code: 'tickets.manage', label: 'Gestion des tickets', description: 'Créer, modifier, supprimer des tickets', module: 'tickets' },
    { code: 'tickets.assign', label: 'Assigner des tickets', description: 'Assigner des tickets aux agents', module: 'tickets' },
    { code: 'admin.departments', label: 'Gestion des départements', description: 'Créer, modifier et supprimer des départements', module: 'admin' },
    { code: 'admin.labels', label: 'Gestion des étiquettes', description: 'Créer, modifier et supprimer des étiquettes', module: 'admin' },
    { code: 'admin.status', label: 'Gestion des statuts', description: 'Créer, modifier et supprimer des statuts', module: 'admin' },
    { code: 'admin.priorities', label: 'Gestion des priorités', description: 'Créer, modifier et supprimer des priorités', module: 'admin' },
    { code: 'admin.user_roles', label: 'Gestion des utilisateurs', description: 'Créer, modifier et supprimer des utilisateurs', module: 'admin' },
    { code: 'admin.roles', label: 'Gestion des rôles', description: 'Créer, modifier et supprimer des rôles et permissions', module: 'admin' },
    { code: 'admin.settings', label: 'Gestion des paramètres', description: 'Modifier les paramètres système', module: 'admin' },
    { code: 'quick.responses', label: 'Réponses rapides', description: 'Accès aux réponses rapides', module: 'quick' }
  ];

  // Groupes de permissions pour l'organisation
  permissionGroups = [
    {
      name: 'Tableau de bord',
      permissions: ['dashboard.stats', 'dashboard.tickets']
    },
    {
      name: 'Tickets',
      permissions: ['tickets.view', 'tickets.manage', 'tickets.assign']
    },
    {
      name: 'Configuration',
      permissions: ['admin.departments', 'admin.labels', 'admin.status', 'admin.priorities']
    },
    {
      name: 'Administration',
      permissions: ['admin.user_roles', 'admin.roles', 'admin.settings']
    },
    {
      name: 'Outils',
      permissions: ['quick.responses']
    }
  ];

  ngOnInit(): void {
    this.initializeForm();
    this.checkEditMode();
  }

  /**
   * Initialise le formulaire
   */
  private initializeForm(): void {
    this.roleForm = this.fb.group({
      nom: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      description: ['', [Validators.minLength(5), Validators.maxLength(200)]], // Optionnel
      code: ['', [Validators.pattern(/^[a-z_]*$/)]], // Optionnel
      actif: [true],
      permissions: this.fb.group(
        this.availablePermissions.reduce((acc, perm) => {
          acc[perm.code] = [false];
          return acc;
        }, {} as any)
      )
    });
    
    console.log('🔧 Formulaire initialisé:', this.roleForm.value);
    console.log('🔍 Validité initiale:', this.roleForm.valid);
  }

  /**
   * Vérifie si on est en mode édition
   */
  private checkEditMode(): void {
    const roleId = this.route.snapshot.paramMap.get('id');
    if (roleId) {
      this.isEditMode.set(true);
      this.loadRole(parseInt(roleId));
    }
  }

  /**
   * Charge un rôle pour modification
   */
  private loadRole(roleId: number): void {
    this.loading.set(true);
    this.roleService.getRoleById(roleId).subscribe({
      next: (role) => {
        if (role) {
          this.currentRole.set(role);
          this.populateForm(role);
        } else {
          this.toast.error('Rôle non trouvé');
          this.router.navigate(['/admin/roles']);
        }
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Erreur lors du chargement du rôle:', error);
        this.toast.error('Erreur lors du chargement du rôle');
        this.loading.set(false);
      }
    });
  }

  /**
   * Remplit le formulaire avec les données du rôle
   */
  private populateForm(role: Role): void {
    this.roleForm.patchValue({
      nom: role.nom,
      description: role.description,
      code: role.code,
      actif: role.actif
    });

    // Cocher les permissions actives
    const permissionsGroup = this.roleForm.get('permissions') as FormGroup;
    role.permissions.forEach(permission => {
      if (permissionsGroup.get(permission.code)) {
        permissionsGroup.get(permission.code)?.setValue(permission.actif);
      }
    });

    // Désactiver le code en mode édition pour les rôles système
    if (['admin', 'agent', 'client'].includes(role.code)) {
      this.roleForm.get('code')?.disable();
    }
  }

  /**
   * Sauvegarde le rôle
   */
  onSubmit(): void {
    console.log('📝 Soumission du formulaire...');
    console.log('🔍 État du formulaire:', {
      valid: this.roleForm.valid,
      invalid: this.roleForm.invalid,
      errors: this.roleForm.errors,
      value: this.roleForm.value
    });
    
    // Vérifier seulement les champs requis essentiels
    const nomControl = this.roleForm.get('nom');
    const isNomValid = nomControl && nomControl.valid && nomControl.value.trim().length >= 2;
    
    if (isNomValid) {
      this.saving.set(true);
      
      const formValue = this.roleForm.value;
      const permissionsData = formValue.permissions;
      
      // Construire les permissions
      const permissions: Permission[] = this.availablePermissions.map(perm => ({
        id: 0, // Sera défini par le service
        code: perm.code,
        nom: perm.label,
        description: perm.description,
        module: perm.module,
        actif: permissionsData[perm.code] || false
      }));

      const roleData = {
        nom: (formValue.nom as string).trim(),
        description: formValue.description ? (formValue.description as string).trim() : 'Rôle créé sans description',
        code: formValue.code ? (formValue.code as string).trim() : this.generateRoleCode(formValue.nom),
        actif: formValue.actif as boolean,
        permissions: permissions
      };
      
      console.log('📋 Données du rôle à sauvegarder:', roleData);

      const operation = this.isEditMode() 
        ? this.roleService.updateRole(this.currentRole()!.id, roleData)
        : this.roleService.createRole(roleData);

      operation.subscribe({
        next: (role) => {
          const message = this.isEditMode() 
            ? 'Rôle modifié avec succès' 
            : 'Rôle créé avec succès';
          
          this.toast.success(message);
          
          // Forcer l'actualisation de la liste des rôles
          this.roleService.refreshRoles();
          
          // Navigation avec rechargement forcé
          this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
            this.router.navigate(['/admin/roles']);
          });
        },
        error: (error) => {
          console.error('Erreur lors de la sauvegarde:', error);
          this.toast.error('Erreur lors de la sauvegarde: ' + error.message);
          this.saving.set(false);
        }
      });
    } else {
      console.log('❌ Formulaire invalide - Erreurs de validation:');
      Object.keys(this.roleForm.controls).forEach(key => {
        const control = this.roleForm.get(key);
        if (control && control.errors) {
          console.log(`- ${key}:`, control.errors);
        }
      });
      this.markFormGroupTouched();
      
      // Afficher un message d'erreur à l'utilisateur
      this.toast.error('Veuillez corriger les erreurs dans le formulaire');
    }
  }

  /**
   * Marque tous les champs comme touchés pour afficher les erreurs
   */
  private markFormGroupTouched(): void {
    Object.keys(this.roleForm.controls).forEach(key => {
      const control = this.roleForm.get(key);
      control?.markAsTouched();
      
      if (control instanceof FormGroup) {
        Object.keys(control.controls).forEach(subKey => {
          control.get(subKey)?.markAsTouched();
        });
      }
    });
  }

  /**
   * Annule et retourne à la liste
   */
  onCancel(): void {
    this.router.navigate(['/admin/roles']);
  }

  /**
   * Sélectionne/désélectionne toutes les permissions d'un groupe
   */
  toggleGroupPermissions(groupPermissions: string[], checked: boolean): void {
    const permissionsGroup = this.roleForm.get('permissions') as FormGroup;
    groupPermissions.forEach(permCode => {
      const control = permissionsGroup.get(permCode);
      if (control) {
        control.setValue(checked);
      }
    });
  }

  /**
   * Vérifie si toutes les permissions d'un groupe sont sélectionnées
   */
  isGroupFullySelected(groupPermissions: string[]): boolean {
    const permissionsGroup = this.roleForm.get('permissions') as FormGroup;
    return groupPermissions.every(permCode => {
      const control = permissionsGroup.get(permCode);
      return control ? control.value : false;
    });
  }

  /**
   * Vérifie si certaines permissions d'un groupe sont sélectionnées
   */
  isGroupPartiallySelected(groupPermissions: string[]): boolean {
    const permissionsGroup = this.roleForm.get('permissions') as FormGroup;
    const selectedCount = groupPermissions.filter(permCode => {
      const control = permissionsGroup.get(permCode);
      return control ? control.value : false;
    }).length;
    
    return selectedCount > 0 && selectedCount < groupPermissions.length;
  }

  /**
   * Retourne le nombre de permissions sélectionnées
   */
  getSelectedPermissionsCount(): number {
    const permissionsGroup = this.roleForm.get('permissions') as FormGroup;
    return Object.keys(permissionsGroup.controls).filter(key => 
      permissionsGroup.get(key)?.value
    ).length;
  }

  /**
   * Vérifie si le formulaire a des erreurs
   */
  hasFormErrors(): boolean {
    return this.roleForm.invalid && this.roleForm.touched;
  }

  /**
   * Retourne les erreurs d'un champ
   */
  getFieldError(fieldName: string): string {
    const field = this.roleForm.get(fieldName);
    if (field && field.errors && field.touched) {
      if (field.errors['required']) return `${fieldName} est requis`;
      if (field.errors['minlength']) return `${fieldName} trop court`;
      if (field.errors['maxlength']) return `${fieldName} trop long`;
      if (field.errors['pattern']) return `${fieldName} invalide (utilisez uniquement des lettres minuscules et _)`;
    }
    return '';
  }

  /**
   * Annule la création/modification et retourne à la liste des rôles
   */
  cancel(): void {
    this.router.navigate(['/admin/roles']);
  }

  /**
   * Génère un code de rôle automatiquement à partir du nom
   */
  private generateRoleCode(nom: string): string {
    if (!nom) return 'nouveau_role';
    
    return nom
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s]/g, '') // Supprimer les caractères spéciaux
      .replace(/\s+/g, '_') // Remplacer les espaces par des underscores
      .substring(0, 30); // Limiter la longueur
  }
}

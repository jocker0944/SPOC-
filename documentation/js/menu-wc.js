'use strict';

customElements.define('compodoc-menu', class extends HTMLElement {
    constructor() {
        super();
        this.isNormalMode = this.getAttribute('mode') === 'normal';
    }

    connectedCallback() {
        this.render(this.isNormalMode);
    }

    render(isNormalMode) {
        let tp = lithtml.html(`
        <nav>
            <ul class="list">
                <li class="title">
                    <a href="index.html" data-type="index-link">helpdesk-spoc documentation</a>
                </li>

                <li class="divider"></li>
                ${ isNormalMode ? `<div id="book-search-input" role="search"><input type="text" placeholder="Type to search"></div>` : '' }
                <li class="chapter">
                    <a data-type="chapter-link" href="index.html"><span class="icon ion-ios-home"></span>Getting started</a>
                    <ul class="links">
                        <li class="link">
                            <a href="overview.html" data-type="chapter-link">
                                <span class="icon ion-ios-keypad"></span>Overview
                            </a>
                        </li>
                        <li class="link">
                            <a href="index.html" data-type="chapter-link">
                                <span class="icon ion-ios-paper"></span>README
                            </a>
                        </li>
                                <li class="link">
                                    <a href="dependencies.html" data-type="chapter-link">
                                        <span class="icon ion-ios-list"></span>Dependencies
                                    </a>
                                </li>
                                <li class="link">
                                    <a href="properties.html" data-type="chapter-link">
                                        <span class="icon ion-ios-apps"></span>Properties
                                    </a>
                                </li>
                    </ul>
                </li>
                    <li class="chapter modules">
                        <a data-type="chapter-link" href="modules.html">
                            <div class="menu-toggler linked" data-bs-toggle="collapse" ${ isNormalMode ?
                                'data-bs-target="#modules-links"' : 'data-bs-target="#xs-modules-links"' }>
                                <span class="icon ion-ios-archive"></span>
                                <span class="link-name">Modules</span>
                                <span class="icon ion-ios-arrow-down"></span>
                            </div>
                        </a>
                        <ul class="links collapse " ${ isNormalMode ? 'id="modules-links"' : 'id="xs-modules-links"' }>
                            <li class="link">
                                <a href="modules/AgentTicketsRoutingModule.html" data-type="entity-link" >AgentTicketsRoutingModule</a>
                            </li>
                </ul>
                </li>
                    <li class="chapter">
                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#components-links"' :
                            'data-bs-target="#xs-components-links"' }>
                            <span class="icon ion-md-cog"></span>
                            <span>Components</span>
                            <span class="icon ion-ios-arrow-down"></span>
                        </div>
                        <ul class="links collapse " ${ isNormalMode ? 'id="components-links"' : 'id="xs-components-links"' }>
                            <li class="link">
                                <a href="components/AdminLayoutComponent.html" data-type="entity-link" >AdminLayoutComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/AgentAccountSettingsComponent.html" data-type="entity-link" >AgentAccountSettingsComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/AgentDashboardComponent.html" data-type="entity-link" >AgentDashboardComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/AgentLayoutComponent.html" data-type="entity-link" >AgentLayoutComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/AgentTicketsComponent.html" data-type="entity-link" >AgentTicketsComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/AppComponent.html" data-type="entity-link" >AppComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/AutoHideSpinnerComponent.html" data-type="entity-link" >AutoHideSpinnerComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/BaseLayoutComponent.html" data-type="entity-link" >BaseLayoutComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ClientAccountSettingsComponent.html" data-type="entity-link" >ClientAccountSettingsComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ClientDashboardComponent.html" data-type="entity-link" >ClientDashboardComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ClientLayoutComponent.html" data-type="entity-link" >ClientLayoutComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ClientTicketsComponent.html" data-type="entity-link" >ClientTicketsComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ConfirmationDialogComponent.html" data-type="entity-link" >ConfirmationDialogComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ConfirmDialogComponent.html" data-type="entity-link" >ConfirmDialogComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ConfirmDialogComponent-1.html" data-type="entity-link" >ConfirmDialogComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/CreateTicketComponent.html" data-type="entity-link" >CreateTicketComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/CreateTicketDialogComponent.html" data-type="entity-link" >CreateTicketDialogComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/DashboardComponent.html" data-type="entity-link" >DashboardComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/DepartementFormComponent.html" data-type="entity-link" >DepartementFormComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/DepartementsComponent.html" data-type="entity-link" >DepartementsComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/EditTicketComponent.html" data-type="entity-link" >EditTicketComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/EtiquetteFormComponent.html" data-type="entity-link" >EtiquetteFormComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/EtiquettesComponent.html" data-type="entity-link" >EtiquettesComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/LoaderComponent.html" data-type="entity-link" >LoaderComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/LoginComponent.html" data-type="entity-link" >LoginComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/PrioriteEditComponent.html" data-type="entity-link" >PrioriteEditComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/PrioritesComponent.html" data-type="entity-link" >PrioritesComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/PriorityBadgeComponent.html" data-type="entity-link" >PriorityBadgeComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/RegisterComponent.html" data-type="entity-link" >RegisterComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ReglagesComponent.html" data-type="entity-link" >ReglagesComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/RoleEditComponent.html" data-type="entity-link" >RoleEditComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/RolesComponent.html" data-type="entity-link" >RolesComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/StatusBadgeComponent.html" data-type="entity-link" >StatusBadgeComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/StatutFormComponent.html" data-type="entity-link" >StatutFormComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/StatutListComponent.html" data-type="entity-link" >StatutListComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/StatutsComponent.html" data-type="entity-link" >StatutsComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/SyncManagerComponent.html" data-type="entity-link" >SyncManagerComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/TicketDetailComponent.html" data-type="entity-link" >TicketDetailComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/TicketDetailsComponent.html" data-type="entity-link" >TicketDetailsComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/TicketFormComponent.html" data-type="entity-link" >TicketFormComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/TicketsComponent.html" data-type="entity-link" >TicketsComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/UtilisateurFormComponent.html" data-type="entity-link" >UtilisateurFormComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/UtilisateursComponent.html" data-type="entity-link" >UtilisateursComponent</a>
                            </li>
                        </ul>
                    </li>
                        <li class="chapter">
                            <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#directives-links"' :
                                'data-bs-target="#xs-directives-links"' }>
                                <span class="icon ion-md-code-working"></span>
                                <span>Directives</span>
                                <span class="icon ion-ios-arrow-down"></span>
                            </div>
                            <ul class="links collapse " ${ isNormalMode ? 'id="directives-links"' : 'id="xs-directives-links"' }>
                                <li class="link">
                                    <a href="directives/QuillEditorDirective.html" data-type="entity-link" >QuillEditorDirective</a>
                                </li>
                                <li class="link">
                                    <a href="directives/TrackByPropertyDirective.html" data-type="entity-link" >TrackByPropertyDirective</a>
                                </li>
                            </ul>
                        </li>
                        <li class="chapter">
                            <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#injectables-links"' :
                                'data-bs-target="#xs-injectables-links"' }>
                                <span class="icon ion-md-arrow-round-down"></span>
                                <span>Injectables</span>
                                <span class="icon ion-ios-arrow-down"></span>
                            </div>
                            <ul class="links collapse " ${ isNormalMode ? 'id="injectables-links"' : 'id="xs-injectables-links"' }>
                                <li class="link">
                                    <a href="injectables/AuthService.html" data-type="entity-link" >AuthService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/CacheService.html" data-type="entity-link" >CacheService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/CommentService.html" data-type="entity-link" >CommentService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/DepartementService.html" data-type="entity-link" >DepartementService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/EtiquetteService.html" data-type="entity-link" >EtiquetteService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/InitLoaderService.html" data-type="entity-link" >InitLoaderService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/LoadingService.html" data-type="entity-link" >LoadingService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/LoggerService.html" data-type="entity-link" >LoggerService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/NotificationService.html" data-type="entity-link" >NotificationService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/OptimizedPreloadingStrategy.html" data-type="entity-link" >OptimizedPreloadingStrategy</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/PrioriteService.html" data-type="entity-link" >PrioriteService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/RealTimeService.html" data-type="entity-link" >RealTimeService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/RoleService.html" data-type="entity-link" >RoleService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/SecureNavigationService.html" data-type="entity-link" >SecureNavigationService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/StatutService.html" data-type="entity-link" >StatutService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/TicketPrioriteService.html" data-type="entity-link" >TicketPrioriteService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/TicketService.html" data-type="entity-link" >TicketService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/TicketsRefreshService.html" data-type="entity-link" >TicketsRefreshService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/TicketStatutService.html" data-type="entity-link" >TicketStatutService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/UserService.html" data-type="entity-link" >UserService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/UtilsService.html" data-type="entity-link" >UtilsService</a>
                                </li>
                            </ul>
                        </li>
                    <li class="chapter">
                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#interceptors-links"' :
                            'data-bs-target="#xs-interceptors-links"' }>
                            <span class="icon ion-ios-swap"></span>
                            <span>Interceptors</span>
                            <span class="icon ion-ios-arrow-down"></span>
                        </div>
                        <ul class="links collapse " ${ isNormalMode ? 'id="interceptors-links"' : 'id="xs-interceptors-links"' }>
                            <li class="link">
                                <a href="interceptors/CacheInterceptor.html" data-type="entity-link" >CacheInterceptor</a>
                            </li>
                        </ul>
                    </li>
                    <li class="chapter">
                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#interfaces-links"' :
                            'data-bs-target="#xs-interfaces-links"' }>
                            <span class="icon ion-md-information-circle-outline"></span>
                            <span>Interfaces</span>
                            <span class="icon ion-ios-arrow-down"></span>
                        </div>
                        <ul class="links collapse " ${ isNormalMode ? ' id="interfaces-links"' : 'id="xs-interfaces-links"' }>
                            <li class="link">
                                <a href="interfaces/Agent.html" data-type="entity-link" >Agent</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Agent-1.html" data-type="entity-link" >Agent</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/CacheContent.html" data-type="entity-link" >CacheContent</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Commentaire.html" data-type="entity-link" >Commentaire</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/ConfirmationDialogData.html" data-type="entity-link" >ConfirmationDialogData</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/ConfirmDialogData.html" data-type="entity-link" >ConfirmDialogData</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Departement.html" data-type="entity-link" >Departement</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Departement-1.html" data-type="entity-link" >Departement</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Etiquette.html" data-type="entity-link" >Etiquette</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Etiquette-1.html" data-type="entity-link" >Etiquette</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/MenuItem.html" data-type="entity-link" >MenuItem</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/MenuSection.html" data-type="entity-link" >MenuSection</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Message.html" data-type="entity-link" >Message</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/ModeleReponse.html" data-type="entity-link" >ModeleReponse</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Permission.html" data-type="entity-link" >Permission</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Permission-1.html" data-type="entity-link" >Permission</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/PieceJointe.html" data-type="entity-link" >PieceJointe</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Priorite.html" data-type="entity-link" >Priorite</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Priorite-1.html" data-type="entity-link" >Priorite</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Priorite-2.html" data-type="entity-link" >Priorite</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/RealtimeEvent.html" data-type="entity-link" >RealtimeEvent</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Role.html" data-type="entity-link" >Role</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Role-1.html" data-type="entity-link" >Role</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/RoleCreateUpdate.html" data-type="entity-link" >RoleCreateUpdate</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/RolePermission.html" data-type="entity-link" >RolePermission</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Statut.html" data-type="entity-link" >Statut</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Statut-1.html" data-type="entity-link" >Statut</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Statut-2.html" data-type="entity-link" >Statut</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Statut-3.html" data-type="entity-link" >Statut</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Ticket.html" data-type="entity-link" >Ticket</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Ticket-1.html" data-type="entity-link" >Ticket</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Ticket-2.html" data-type="entity-link" >Ticket</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Ticket-3.html" data-type="entity-link" >Ticket</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/TicketStats.html" data-type="entity-link" >TicketStats</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/TicketStats-1.html" data-type="entity-link" >TicketStats</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/User.html" data-type="entity-link" >User</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/UserCreateUpdate.html" data-type="entity-link" >UserCreateUpdate</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/UtilisateurAdmin.html" data-type="entity-link" >UtilisateurAdmin</a>
                            </li>
                        </ul>
                    </li>
                    <li class="chapter">
                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#miscellaneous-links"'
                            : 'data-bs-target="#xs-miscellaneous-links"' }>
                            <span class="icon ion-ios-cube"></span>
                            <span>Miscellaneous</span>
                            <span class="icon ion-ios-arrow-down"></span>
                        </div>
                        <ul class="links collapse " ${ isNormalMode ? 'id="miscellaneous-links"' : 'id="xs-miscellaneous-links"' }>
                            <li class="link">
                                <a href="miscellaneous/enumerations.html" data-type="entity-link">Enums</a>
                            </li>
                            <li class="link">
                                <a href="miscellaneous/functions.html" data-type="entity-link">Functions</a>
                            </li>
                            <li class="link">
                                <a href="miscellaneous/typealiases.html" data-type="entity-link">Type aliases</a>
                            </li>
                            <li class="link">
                                <a href="miscellaneous/variables.html" data-type="entity-link">Variables</a>
                            </li>
                        </ul>
                    </li>
                    <li class="chapter">
                        <a data-type="chapter-link" href="coverage.html"><span class="icon ion-ios-stats"></span>Documentation coverage</a>
                    </li>
                    <li class="divider"></li>
                    <li class="copyright">
                        Documentation generated using <a href="https://compodoc.app/" target="_blank" rel="noopener noreferrer">
                            <img data-src="images/compodoc-vectorise.png" class="img-responsive" data-type="compodoc-logo">
                        </a>
                    </li>
            </ul>
        </nav>
        `);
        this.innerHTML = tp.strings;
    }
});
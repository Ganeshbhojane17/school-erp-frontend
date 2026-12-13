import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () => 
            import('./components/dashboard/dashboard')
             .then(m => m.Dashboard)  
    },

    {
        path: 'ai-assistant',
        loadComponent: () => 
            import('./features/chatbot/chatbot')
             .then(m => m.Chatbot)  
    },
    
    {
    path: '**',
    redirectTo: ''
  }
];

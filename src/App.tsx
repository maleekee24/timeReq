import { useState, useEffect } from 'react';
import Home from './components/Home';
import RequestForm from './components/RequestForm';
import AdminStudents from './components/AdminStudents';
import AdminRequests from './components/AdminRequests';
import AdminAdmins from './components/AdminAdmins';
import AdminSettings from './components/AdminSettings';
import EditRequest from './components/EditRequest';
import AdminDashboard from './components/AdminDashboard';
import { subscribeStudents, subscribeRequests, subscribeAdmins, subscribeSettings } from './services/db';
import { Student, Request, Admin, SystemSettings } from './types';
import { Toaster } from 'sonner';
import { ErrorBoundary } from './components/ErrorBoundary';

export type Page = 'home' | 'form' | 'adminStudents' | 'adminRequests' | 'adminAdmins' | 'adminSettings' | 'editRequest' | 'adminDashboard';

const DEFAULT_SETTINGS: SystemSettings = {
  schoolName: 'โรงเรียนเฉลิมพระเกียรติสมเด็จพระศรีนครินทร์ ยะลา',
  logoUrl: 'https://img2.imgbiz.com/imgbiz/logo-design.png',
  primaryColor: '#16a34a',
  requireRefDoc: true,
  requireLocation: true
};

function AppContent() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [formType, setFormType] = useState<'internal' | 'external'>('internal');
  const [loggedInAdmin, setLoggedInAdmin] = useState<string | null>(null);
  const [editingRequestId, setEditingRequestId] = useState<string | null>(null);

  const [students, setStudents] = useState<Student[]>([]);
  const [requests, setRequests] = useState<Request[]>([]);
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [asyncError, setAsyncError] = useState<Error | null>(null);

  useEffect(() => {
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      if (event.reason instanceof Error) {
        setAsyncError(event.reason);
      } else if (typeof event.reason === 'string') {
        setAsyncError(new Error(event.reason));
      }
    };

    const handleError = (event: ErrorEvent) => {
      setAsyncError(event.error);
    };

    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    window.addEventListener('error', handleError);

    return () => {
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
      window.removeEventListener('error', handleError);
    };
  }, []);

  useEffect(() => {
    if (asyncError) {
      throw asyncError;
    }
  }, [asyncError]);

  useEffect(() => {
    const unsubStudents = subscribeStudents(setStudents);
    const unsubRequests = subscribeRequests(setRequests);
    const unsubAdmins = subscribeAdmins(setAdmins);
    const unsubSettings = subscribeSettings(setSettings);

    return () => {
      unsubStudents();
      unsubRequests();
      unsubAdmins();
      unsubSettings();
    };
  }, []);

  const currentSettings = settings || DEFAULT_SETTINGS;

  useEffect(() => {
    document.documentElement.style.setProperty('--primary-color', currentSettings.primaryColor);
    
    if (currentSettings.fontFamily) {
      document.documentElement.style.setProperty('--font-sans', `"${currentSettings.fontFamily}", ui-sans-serif, system-ui, sans-serif`);
      
      // Load font from Google Fonts if it's not Prompt (which is already loaded in index.html)
      if (currentSettings.fontFamily !== 'Prompt') {
        const link = document.createElement('link');
        link.href = `https://fonts.googleapis.com/css2?family=${currentSettings.fontFamily.replace(/ /g, '+')}:wght@300;400;500;600;700&display=swap`;
        link.rel = 'stylesheet';
        document.head.appendChild(link);
      }
    }
  }, [currentSettings.primaryColor, currentSettings.fontFamily]);

  const navigate = (page: Page, extra?: any) => {
    if (page === 'form' && extra) {
      setFormType(extra);
    }
    if (page === 'editRequest' && extra) {
      setEditingRequestId(extra);
    }
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  return (
    <div className="main-bg w-full h-full overflow-auto text-gray-800">
      <Toaster position="top-center" richColors />
      
      {currentPage === 'home' && (
        <Home 
          navigate={navigate} 
          requests={requests} 
          admins={admins}
          loggedInAdmin={loggedInAdmin}
          setLoggedInAdmin={setLoggedInAdmin}
          students={students}
          settings={currentSettings}
        />
      )}
      
      {currentPage === 'form' && (
        <RequestForm 
          navigate={navigate} 
          formType={formType} 
          students={students} 
          settings={currentSettings}
        />
      )}
      
      {currentPage === 'adminStudents' && (
        <AdminStudents 
          navigate={navigate} 
          students={students} 
        />
      )}
      
      {currentPage === 'adminRequests' && (
        <AdminRequests 
          navigate={navigate} 
          requests={requests} 
          settings={currentSettings}
        />
      )}
      
      {currentPage === 'adminAdmins' && (
        <AdminAdmins 
          navigate={navigate} 
          admins={admins} 
        />
      )}

      {currentPage === 'adminSettings' && (
        <AdminSettings 
          navigate={navigate} 
          settings={currentSettings} 
        />
      )}

      {currentPage === 'adminDashboard' && (
        <AdminDashboard 
          navigate={navigate} 
          requests={requests} 
          settings={currentSettings}
        />
      )}
      
      {currentPage === 'editRequest' && editingRequestId && (
        <EditRequest 
          navigate={navigate} 
          request={requests.find(r => r.id === editingRequestId)} 
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}


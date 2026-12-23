import { Route, Routes } from 'react-router';
import Layout from './components/Layout';
import AddExistingPage from './pages/AddExistingPage';
import DashboardPage from './pages/DashboardPage';
import MasterlistPage from './pages/MasterlistPage';
import ManageUsersPage from './pages/ManageUsersPage';
import AuthPage from './pages/AuthPage';
import CreateDocumentPage from './pages/CreateDocumentPage';
import RevisionPage from './pages/RevisionPage';
import RequireRole from './components/RequireRole';
import ResubmitPage from './pages/ResubmitPage';
import { ACCESS } from './auth/permissions';



function App() {
  return (
    <Routes>
      <Route path='login' element={<AuthPage />}/>

      <Route element={<Layout />}>
        <Route 
          index 
          element={
          <RequireRole roles={ACCESS.dashboard}>
            <DashboardPage />
          </RequireRole>
        }
        />

        <Route 
          path='masterlist' 
          element={
            <RequireRole roles={ACCESS.masterlist}>
              <MasterlistPage />
            </RequireRole>
          }
          />

        <Route 
          path='create-document' 
          element={
            <RequireRole roles={ACCESS.createDocument}>
              <CreateDocumentPage />
            </RequireRole>
          }
          />

        <Route 
          path='revision' 
          element={
            <RequireRole roles={ACCESS.revision}>
              <RevisionPage />
            </RequireRole>
          }
          />

        <Route 
          path='revision/:id/resubmit' 
          element={
            <RequireRole roles={ACCESS.createDocument}>
              <ResubmitPage />
            </RequireRole>
          }
          />     

        <Route 
        path='add-existing' 
        element={
          <RequireRole roles={ACCESS.addExisting}>
            <AddExistingPage />
          </RequireRole>
        }
        />

        <Route 
        path='manage-users' 
        element={
          <RequireRole roles={ACCESS.manageUsers}>
            <ManageUsersPage />
          </RequireRole>
        }
        />
      </Route>
    </Routes>
  );
}

export default App;

import { Route, Routes } from 'react-router';
import Layout from './components/Layout';
import AddExistingPage from './pages/AddExistingPage';
import DashboardPage from './pages/DashboardPage';
import MasterlistPage from './pages/MasterlistPage';
import ComingSoonPage from './pages/ComingSoonPage';
import ManageUsersPage from './pages/ManageUsersPage';
import LoginPage from './pages/LoginPage';
import RequireRole from './components/RequireRole';
import { ACCESS } from './auth/permissions';



function App() {
  return (
    <Routes>
      <Route path='login' element={<LoginPage />}/>

      <Route element={<Layout />}>
        <Route index element={<RequireRole roles={ACCESS.dashboard}><DashboardPage /></RequireRole>}/>
        <Route path='masterlist' element={<RequireRole roles={ACCESS.masterlist}><MasterlistPage /></RequireRole>}/>
        <Route path='create-document' element={<RequireRole roles={ACCESS.createDocument}><ComingSoonPage title="Create Document" /></RequireRole>}/>
        <Route path='revision' element={<RequireRole roles={ACCESS.revision}><ComingSoonPage title="Revision" /></RequireRole>}/>        
        <Route path='add-existing' element={<RequireRole roles={ACCESS.addExisting}><AddExistingPage /></RequireRole>}/>
        <Route path='manage-users' element={<RequireRole roles={ACCESS.manageUsers}><ManageUsersPage /></RequireRole>}/>
        {/* <Route path="*" element={<NotFoundPage />}/> */}
      </Route>
    </Routes>
  );
}

export default App;

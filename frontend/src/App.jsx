import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Credit from './pages/Credit';
import Debit from './pages/Debit';
import History from './pages/History';
import Deposit from './pages/Deposit';
import ResetPassword from './pages/ResetPassword';

const getToken = () => localStorage.getItem('goodbank_token');

const Protected = ({ children }) => {
  return getToken() ? children : <Navigate to="/login" replace />;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route
          path="/dashboard"
          element={<Protected><Dashboard /></Protected>}
        />
        <Route
          path="/credit"
          element={<Protected><Credit /></Protected>}
        />
        <Route
          path="/debit"
          element={<Protected><Debit /></Protected>}
        />
        <Route
          path="/history"
          element={<Protected><History /></Protected>}
        />
        <Route
          path="/deposit"
          element={<Protected><Deposit /></Protected>}
        />
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/** Logs out and opens the login page. Without the second part, a public page would just stay open. */
const useLogout = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  return () => {
    logout();
    navigate('/login');
  };
};

export default useLogout;

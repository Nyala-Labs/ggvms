import { createContext, useContext, useEffect, useState } from 'react';
import { portalApi, PORTAL_TOKEN_KEY } from '../api/client.js';

const PortalAuthContext = createContext(null);

export function PortalAuthProvider({ children }) {
  const [volunteer, setVolunteer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem(PORTAL_TOKEN_KEY);
    if (!token) {
      setLoading(false);
      return;
    }
    portalApi
      .get('/portal')
      .then(({ data }) => setVolunteer(data.volunteer))
      .catch(() => localStorage.removeItem(PORTAL_TOKEN_KEY))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const { data } = await portalApi.post('/volunteer-auth/login', { email, password });
    localStorage.setItem(PORTAL_TOKEN_KEY, data.token);
    setVolunteer(data.volunteer);
    return data.volunteer;
  };

  const logout = () => {
    localStorage.removeItem(PORTAL_TOKEN_KEY);
    setVolunteer(null);
  };

  return (
    <PortalAuthContext.Provider value={{ volunteer, loading, login, logout }}>
      {children}
    </PortalAuthContext.Provider>
  );
}

export const usePortalAuth = () => useContext(PortalAuthContext);

import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Logo } from '../../components/Logo';
import { BRANDING } from '../../config/branding';

export function SplashScreen() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading) {
      const timer = setTimeout(() => {
        if (isAuthenticated) {
          navigate('/app/dashboard');
        } else {
          navigate('/auth/welcome');
        }
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated, isLoading, navigate]);

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center">
      <div className="animate-pulse flex flex-col items-center">
        <Logo className="w-24 h-24 text-white mb-6" />
        <h1 className="text-4xl font-bold text-white tracking-wider uppercase">{BRANDING.appName}</h1>
        <p className="text-slate-400 mt-3 text-lg">{BRANDING.tagline}</p>
      </div>
    </div>
  );
}

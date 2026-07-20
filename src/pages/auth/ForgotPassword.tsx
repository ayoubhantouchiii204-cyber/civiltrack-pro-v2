import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Logo } from '../../components/Logo';
import { useAuth } from '../../contexts/AuthContext';

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const { resetPassword } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await resetPassword(email);
    setSubmitted(true);
  };

  return (
    <>
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Logo className="w-16 h-16 mx-auto mb-4 text-blue-600" />
        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-dark-text-primary uppercase tracking-wider">
          Mot de passe oublié
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-dark-text-disabled font-medium">
          Entrez votre email pour réinitialiser votre mot de passe
        </p>
      </div>
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white dark:bg-dark-surface py-8 px-4 shadow sm:rounded-lg sm:px-10 border-[1.5px] border-slate-200 dark:border-dark-border">
          {submitted ? (
            <div className="text-center">
              <div className="mb-4 p-4 text-sm text-green-700 bg-green-50 rounded-md">
                Un email contenant les instructions pour réinitialiser votre mot de passe a été envoyé.
              </div>
              <Link to="/auth/login" className="font-medium text-blue-600 hover:text-blue-500">
                Retour à la connexion
              </Link>
            </div>
          ) : (
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary">
                  Adresse email
                </label>
                <div className="mt-1">
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="appearance-none block w-full px-3 py-2 border border-slate-300 dark:border-dark-border-input rounded-md placeholder-slate-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm dark:bg-dark-bg dark:text-dark-text-primary"
                  />
                </div>
              </div>
              <div>
                <button
                  type="submit"
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md text-sm font-medium text-white dark:text-dark-text-primary bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 shadow-sm"
                >
                  Réinitialiser
                </button>
              </div>
            </form>
          )}
          
          {!submitted && (
            <div className="mt-6 text-center">
              <Link to="/auth/login" className="font-medium text-blue-600 hover:text-blue-500 text-sm">
                Retour à la connexion
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

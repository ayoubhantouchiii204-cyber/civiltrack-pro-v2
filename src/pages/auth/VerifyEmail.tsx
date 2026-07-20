import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Logo } from '../../components/Logo';
import { useAuth } from '../../contexts/AuthContext';
import { Mail, CheckCircle2, AlertCircle } from 'lucide-react';

export function VerifyEmail() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, verifyEmailByToken, resendVerificationEmail } = useAuth();
  const [error, setError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);

  const token = searchParams.get('token');

  useEffect(() => {
    if (user?.isVerified) {
      navigate('/auth/workspace-selection');
    }
  }, [user, navigate]);

  useEffect(() => {
    if (token && !isVerifying) {
      setIsVerifying(true);
      verifyEmailByToken(token)
        .then(() => {
          setTimeout(() => {
            navigate('/auth/workspace-selection');
          }, 2000);
        })
        .catch(() => {
          setError('Le lien de vérification est invalide ou expiré.');
          setIsVerifying(false);
        });
    }
  }, [token, verifyEmailByToken, navigate]);

  const handleResend = async () => {
    setIsResending(true);
    setError('');
    setResendSuccess(false);
    try {
      await resendVerificationEmail();
      setResendSuccess(true);
    } catch (err) {
      setError("We couldn't send your email. You can resend it later.");
    } finally {
      setIsResending(false);
    }
  };

  if (token && !error) {
    return (
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center py-12">
        <CheckCircle2 className="w-16 h-16 mx-auto mb-4 text-emerald-500 animate-in zoom-in" />
        <h2 className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary">
          Email vérifié avec succès !
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-dark-text-disabled">
          Redirection en cours...
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
          <Mail className="w-8 h-8 text-blue-600 dark:text-blue-500" />
        </div>
        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-dark-text-primary uppercase tracking-wider">
          Vérifiez votre email
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-dark-text-disabled font-medium px-4">
          Nous avons envoyé un lien de vérification à<br/>
          <span className="text-slate-900 dark:text-dark-text-primary font-bold">{user?.email}</span>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white dark:bg-dark-surface py-8 px-4 shadow sm:rounded-lg sm:px-10 border-[1.5px] border-slate-200 dark:border-dark-border text-center">
          
          {error && (
            <div className="mb-6 flex flex-col items-center gap-2 p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-lg text-sm">
              <AlertCircle className="w-5 h-5" />
              <p>{error}</p>
            </div>
          )}

          {resendSuccess && (
            <div className="mb-6 flex flex-col items-center gap-2 p-4 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 rounded-lg text-sm">
              <CheckCircle2 className="w-5 h-5" />
              <p>Un nouvel email a été envoyé. Veuillez vérifier votre boîte de réception.</p>
            </div>
          )}

          <p className="text-sm text-slate-600 dark:text-dark-text-secondary mb-6">
            Veuillez cliquer sur le lien dans l'email pour activer votre compte. Le lien expirera dans 24 heures.
          </p>

          <button
            onClick={handleResend}
            disabled={isResending}
            className="w-full flex justify-center py-2 px-4 border border-slate-300 dark:border-dark-border-input rounded-md text-sm font-medium text-slate-700 dark:text-dark-text-secondary bg-white dark:bg-dark-surface hover:bg-slate-50 dark:hover:bg-dark-bg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 shadow-sm transition-colors disabled:opacity-50"
          >
            {isResending ? 'Envoi en cours...' : 'Renvoyer l\'email'}
          </button>
        </div>
      </div>
    </>
  );
}

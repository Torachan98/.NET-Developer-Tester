import { useEffect, useState } from 'react';
import AuthCard from '../../components/organisms/AuthCard';
import LoginForm from '../../components/molecules/LoginForm';
import ForgotPasswordForm from '../../components/molecules/ForgotPasswordForm';
import OtpForm from '../../components/molecules/OtpForm';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { useNavigate } from 'react-router-dom';
import SignupForm from '../../components/molecules/SignupForm';
import { signUp } from '../../store/auth/auth.thunk';
import { setStepAction } from '../../store/auth/auth.slice';

export default function AuthPage() {
  const [email, setEmail] = useState('');
  const navigate = useNavigate();
  const { token, roles, step } = useAppSelector((s) => s.auth);
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!token) return;

    if (roles.includes('Guest')) {
      navigate('/products');
    } else if (roles.includes('Administrator')) {
      navigate('/orders');
    }
  }, [token, roles, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <AuthCard>
        {step === 'login' && (
          <LoginForm
            onForgot={async () => await dispatch(setStepAction('forgot'))}
            onSignup={async () => await dispatch(setStepAction('signup'))}
          />
        )}

        {step === 'forgot' && (
          <ForgotPasswordForm
            email={email}
            onChangeEmail={setEmail}
            onNext={async () => await dispatch(setStepAction('otp'))}
            onBack={async () => await dispatch(setStepAction('login'))}
          />
        )}

        {step === 'signup' && (
          <SignupForm
            onSubmit={async (payload) => {
              await dispatch(signUp(payload));
              await dispatch(setStepAction('otp'));
            }}
            onBack={async () => await dispatch(setStepAction('login'))}
          />
        )}

        {step === 'otp' && (
          <OtpForm
            email={email}
            onBack={async () => await dispatch(setStepAction('login'))}
          />
        )}
      </AuthCard>
    </div>
  );
}

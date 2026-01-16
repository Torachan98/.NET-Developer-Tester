import Input from '../atoms/Input';
import Button from '../atoms/Button';
import { useAppDispatch } from '../../store/hook';
import { signIn } from '../../store/auth/auth.thunk';
import { useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import { useNavigate } from 'react-router-dom';
import { setRole, setStepAction } from '../../store/auth/auth.slice';
import { IconInput } from '../atoms/IconInput';
import { faUser, faLock } from '@fortawesome/free-solid-svg-icons';

export default function LoginForm({
  onForgot,
  onSignup,
}: {
  onForgot: () => void;
  onSignup: () => void;
}) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [userName, setUserName] = useState<string>('');
  const [password, setPassword] = useState<string>('');

  return (
    <>
      <h1 className="mb-6 text-center text-2xl font-bold">Sign in</h1>

      <div className="space-y-4">
        <IconInput
          icon={faUser}
          placeholder="Email"
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
        />

        <IconInput
          icon={faLock}
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <Button
          onClick={async () => {
            const res = await dispatch(
              signIn({ userName: userName, password: password }),
            ).unwrap();

            if (res.accessToken != null) {
              const role = jwtDecode<{ roles: string }>(res.accessToken).roles;
              await dispatch(setRole(JSON.parse(role) ?? []));

              if (role.includes('Guest')) navigate('/products');
              if (role.includes('Administrator')) navigate('/orders');

              return;
            }

            await dispatch(setStepAction('otp'));
            navigate('/');
          }}
        >
          Login
        </Button>
      </div>
      <p className="mt-2 text-center text-sm text-gray-500">
        Don’t have an account?{' '}
        <button
          onClick={onSignup}
          className="font-medium text-blue-600 hover:underline"
        >
          Sign up
        </button>
      </p>

      <button
        onClick={onForgot}
        className="mt-4 w-full text-center text-sm text-blue-600 hover:underline"
      >
        Forgot password?
      </button>
    </>
  );
}

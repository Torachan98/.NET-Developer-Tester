import { useEffect } from 'react';
import { renewToken } from '../../store/auth/auth.thunk';
import { useAppDispatch, useAppSelector } from '../../store/hook';

export default function AppBootstrap({
  children,
}: {
  children: React.ReactNode;
}) {
  const dispatch = useAppDispatch();
  const { loading } = useAppSelector((s) => s.auth);

  useEffect(() => {
    dispatch(renewToken());
  }, [dispatch]);

  if (loading) {
    return <div>Loading...</div>;
  }

  return <>{children}</>;
}

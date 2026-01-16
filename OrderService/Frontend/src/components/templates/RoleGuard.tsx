import { Navigate, Outlet } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { renewToken } from '../../store/auth/auth.thunk';
import { renewTokenApi } from '../../api/auth.api';
import { useEffect } from 'react';

type Role = 'Guest' | 'Administrator';

type Props = {
  allow: Role[];
};

export default function RoleGuard({ allow }: Props) {
  const { token, roles } = useAppSelector((s) => s.auth);

  if (!token) return <Navigate to="/" replace />;

  const isAllowed = roles.some((r) => allow.includes(r as Role));

  if (!isAllowed) return <Navigate to="/403" replace />;

  return <Outlet />;
}

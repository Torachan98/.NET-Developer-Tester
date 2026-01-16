import { createAsyncThunk } from '@reduxjs/toolkit';
import {
  Login,
  RegisterPayload,
  UserResponse,
  User,
  AuthenticationResponse,
} from './auth.types';
import {
  confirmInApi,
  renewTokenApi,
  signInApi,
  signOutApi,
  signUpApi,
} from '../../api/auth.api';

export const signIn = createAsyncThunk<AuthenticationResponse, Login>(
  'auth/login',
  async (login: Login) => {
    return await signInApi(login.userName, login.password);
  },
);

export const signOut = createAsyncThunk<boolean>('auth/signout', async () => {
  return await signOutApi();
});

export const signUp = createAsyncThunk<UserResponse, RegisterPayload>(
  'auth/register',
  async (payload: RegisterPayload) => {
    return await signUpApi(payload);
  },
);

export const renewToken = createAsyncThunk<string>(
  'auth/renew-token',
  async () => {
    return await renewTokenApi();
  },
);

export const confirmOTP = createAsyncThunk<boolean, string>(
  'auth/confirm-otp',
  async (otpCode: string) => {
    return await confirmInApi(otpCode);
  },
);

import { createAsyncThunk } from '@reduxjs/toolkit';
import { http } from './http';
import {
  AuthenticationResponse,
  RegisterPayload,
  UserResponse,
} from '../store/auth/auth.types';

export const signInApi = async (
  userName: string,
  password: string,
): Promise<AuthenticationResponse> => {
  const res = await http.post(`/auth/signin`, {
    userName: userName,
    password: password,
  });
  return res.data.data.item;
};

export const signUpApi = async (
  payload: RegisterPayload,
): Promise<UserResponse> => {
  const res = await http.post(`/auth/registration`, payload);
  return res.data.data;
};

export const confirmInApi = async (otpCode: string): Promise<boolean> => {
  const res = await http.post(`/auth/confirm-otp`, { otpCode: otpCode });
  if (res.data.code === '400') {
    return false;
  }

  return res.data.data;
};

export const signOutApi = async (): Promise<boolean> => {
  const res = await http.post(`/auth/signout`);
  return res.data;
};

export const renewTokenApi = async (): Promise<string> => {
  const res = await http.post(`/auth/renew-token`);
  return res.data.data;
};

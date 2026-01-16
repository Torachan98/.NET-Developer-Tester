export interface User {
  id: string;
  name: string;
  email: string;
  role: 'guest' | 'admininstrator';
}

export type Step = 'login' | 'signup' | 'forgot' | 'otp';

export interface AuthState {
  user: UserResponse;
  roles: string[];
  token: string;
  step: Step;
  isConfirm: boolean | null;
  loading: boolean;
  error: string | null;
}

export interface Login {
  userName: string;
  password: string;
}

export interface AuthenticationResponse {
  accessToken: string;
  step: number;
}

export interface RegisterPayload {
  userName: string;
  password: string;
  firstName: string;
  middleName: string;
  lastName: string;
  email: string;
  phone: string;
  phoneCode: string;
  region: string;
}

export type UserResponse = Omit<RegisterPayload, 'password'>;

export enum Role {
  Guest = 0,
  admininstrator = 999,
}

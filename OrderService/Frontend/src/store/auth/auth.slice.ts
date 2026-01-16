import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AuthState, Step, UserResponse } from './auth.types';
import { confirmOTP, renewToken, signIn, signOut, signUp } from './auth.thunk';
import { jwtDecode } from 'jwt-decode';

const initialState: AuthState = {
  user: {
    userName: '',
    firstName: '',
    middleName: '',
    lastName: '',
    email: '',
    phone: '',
    phoneCode: '',
    region: '',
  },
  token: '',
  step: 'login',
  isConfirm: null,
  roles: [],
  loading: true,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<UserResponse>) {
      state.user = action.payload;
    },
    setStepAction(state, action: PayloadAction<Step>) {
      state.step = action.payload;
    },
    logout(state) {
      state.user = {
        userName: '',
        firstName: '',
        middleName: '',
        lastName: '',
        email: '',
        phone: '',
        phoneCode: '',
        region: '',
      };
      state.token = '';
      state.step = 'login';
      state.isConfirm = null;
    },
    setRole(state, action: PayloadAction<string[]>) {
      state.roles = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(signIn.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signIn.fulfilled, (state, action) => {
        state.loading = false;

        if (action.payload.accessToken) {
          state.token = action.payload.accessToken;
          const user = jwtDecode<{
            firstName: string;
            lastName: string;
            roles: string;
          }>(action.payload.accessToken);

          state.user.firstName = user.firstName;
          state.user.lastName = user.lastName;
          state.roles = JSON.parse(user.roles) ?? [];
        }
      })
      .addCase(signIn.rejected, (state) => {
        state.loading = false;
        state.error = 'Login failed';
      })

      .addCase(signUp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signUp.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(signUp.rejected, (state) => {
        state.loading = false;
        state.error = 'Register failed';
      })

      .addCase(renewToken.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(renewToken.fulfilled, (state, action) => {
        if (action.payload) {
          const token = jwtDecode<{
            roles: string;
            firstName: string;
            lastName: string;
          }>(action.payload);

          state.token = action.payload;
          state.roles = JSON.parse(token.roles) ?? [];

          state.user.firstName = token.firstName;
          state.user.lastName = token.lastName;
        }

        state.loading = false;
      })
      .addCase(renewToken.rejected, (state) => {
        state.loading = false;
        state.error = 'Renew failed';
      })

      .addCase(signOut.pending, (state) => {
        state.error = null;
        state.loading = true;
      })
      .addCase(signOut.fulfilled, (state, action) => {
        if (action.payload) {
          state.token = '';
          state.step = 'login';
          state.roles = [];
          state.user = {
            userName: '',
            firstName: '',
            middleName: '',
            lastName: '',
            email: '',
            phone: '',
            phoneCode: '',
            region: '',
          };
        }

        state.loading = false;
      })
      .addCase(signOut.rejected, (state) => {
        state.loading = false;
        state.error = 'Cannot signout';
      })

      .addCase(confirmOTP.pending, (state) => {
        state.error = null;
        state.loading = true;
      })
      .addCase(confirmOTP.fulfilled, (state, action) => {
        state.isConfirm = action.payload;
        state.loading = false;
        state.error = null;
      })
      .addCase(confirmOTP.rejected, (state) => {
        state.isConfirm = false;
        state.error = 'User not active';
        state.loading = false;
      });
  },
});

export const { setUser, logout, setRole, setStepAction } = authSlice.actions;
export default authSlice.reducer;

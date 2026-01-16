import { useState } from 'react';
import { confirmOTP } from '../../store/auth/auth.thunk';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import Button from '../atoms/Button';
import OtpInput from '../atoms/OTPInput';
import { setStepAction } from '../../store/auth/auth.slice';

export default function OtpForm({
  email,
  onBack,
}: {
  email: string;
  onBack: () => void;
}) {
  const [otpCode, setOtpCode] = useState('');
  const dispatch = useAppDispatch();
  const { isConfirm } = useAppSelector((state) => state.auth);

  return (
    <>
      <h1 className="mb-2 text-xl font-bold">Verify code</h1>

      <p className="mb-6 text-sm text-gray-500">
        Code sent to <b>{email}</b>
      </p>

      <OtpInput onComplete={(code) => setOtpCode(code)} />

      <div className="mt-6 space-y-3">
        <Button
          onClick={async () => {
            dispatch(confirmOTP(otpCode)).then(async (s) => {
              if (!s.payload) {
                await dispatch(setStepAction('otp'));
              } else {
                await dispatch(setStepAction('login'));
              }
            });
          }}
        >
          Confirm
        </Button>

        {isConfirm !== null && !isConfirm && (
          <p className="text-red-500 text-center text-size-[5px]">
            {'Otp has been timeout. An new one has been generated'}
          </p>
        )}

        <button
          onClick={onBack}
          className="w-full text-sm text-gray-500 hover:underline"
        >
          Back to login
        </button>
      </div>
    </>
  );
}

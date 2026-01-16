import Input from '../atoms/Input';
import Button from '../atoms/Button';

export default function ForgotPasswordForm({
  email,
  onChangeEmail,
  onNext,
  onBack,
}: {
  email: string;
  onChangeEmail: (v: string) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  return (
    <>
      <h1 className="mb-2 text-xl font-bold">Reset password</h1>
      <p className="mb-6 text-sm text-gray-500">
        Enter your email to receive OTP
      </p>

      <Input
        placeholder="Email"
        value={email}
        onChange={(e) => onChangeEmail(e.target.value)}
      />

      <div className="mt-4 space-y-3">
        <Button onClick={onNext}>Send OTP</Button>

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

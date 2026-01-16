import { useState } from 'react';
import { RegisterPayload } from '../../store/auth/auth.types';
import { IconInput } from '../atoms/IconInput';
import {
  faUser,
  faEnvelope,
  faPhone,
  faLock,
  faGlobe,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import ReactFlagsSelect from 'react-flags-select';

type Props = {
  onSubmit: (data: RegisterPayload) => void;
  onBack: () => void;
};

export default function SignupForm({ onSubmit, onBack }: Props) {
  const [form, setForm] = useState({
    userName: '',
    password: '',
    confirm: '',
    firstName: '',
    middleName: '',
    lastName: '',
    email: '',
    phone: '',
    phoneCode: '+84',
    region: 'VN',
  });

  const [error, setError] = useState('');

  const submit = () => {
    if (
      !form.userName ||
      !form.password ||
      !form.firstName ||
      !form.lastName ||
      !form.email ||
      !form.phone
    ) {
      return setError('Please fill all required fields');
    }

    if (form.password !== form.confirm) {
      return setError('Passwords do not match');
    }

    onSubmit({
      userName: form.userName,
      password: form.password,
      firstName: form.firstName,
      middleName: form.middleName || '',
      lastName: form.lastName,
      email: form.email,
      phone: form.phone,
      phoneCode: form.phoneCode,
      region: form.region,
    });
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-center">Create an account</h2>

      <IconInput
        icon={faUser}
        placeholder="Username *"
        value={form.userName}
        onChange={(e) => setForm({ ...form, userName: e.target.value })}
      />

      <div className="grid grid-cols-3 gap-2">
        <IconInput
          icon={faUser}
          placeholder="First name *"
          value={form.firstName}
          onChange={(e) => setForm({ ...form, firstName: e.target.value })}
        />

        <IconInput
          icon={faUser}
          placeholder="Middle"
          value={form.middleName}
          onChange={(e) => setForm({ ...form, middleName: e.target.value })}
        />

        <IconInput
          icon={faUser}
          placeholder="Last name *"
          value={form.lastName}
          onChange={(e) => setForm({ ...form, lastName: e.target.value })}
        />
      </div>

      <IconInput
        icon={faEnvelope}
        placeholder="Email *"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
      />

      <div className="flex gap-2">
        <div className="relative w-20">
          <FontAwesomeIcon
            icon={faGlobe}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            className="input w-full pl-10"
            value={form.phoneCode}
            onChange={(e) => setForm({ ...form, phoneCode: e.target.value })}
          />
        </div>

        <IconInput
          icon={faPhone}
          placeholder="Phone number *"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
      </div>

      <ReactFlagsSelect
        selected={form.region}
        onSelect={(e) => setForm({ ...form, region: e })}
        searchable
      />

      <IconInput
        icon={faLock}
        type="password"
        placeholder="Password *"
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
      />

      <IconInput
        icon={faLock}
        type="password"
        placeholder="Confirm password *"
        value={form.confirm}
        onChange={(e) => setForm({ ...form, confirm: e.target.value })}
      />

      {error && <p className="text-sm text-red-500">{error}</p>}

      <button
        onClick={submit}
        className="w-full rounded-lg bg-blue-600 py-2 font-semibold text-white hover:bg-blue-700"
      >
        Sign Up
      </button>

      <button
        onClick={onBack}
        className="w-full text-sm text-gray-500 hover:underline"
      >
        Back to login
      </button>
    </div>
  );
}

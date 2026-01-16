import { CheckIcon } from '../atoms/CheckIcon';

type Props = {
  title: string;
  subtitle: string;
};

export const SuccessMessage = ({ title, subtitle }: Props) => (
  <div className="flex flex-col items-center gap-4 text-center">
    <CheckIcon />
    <h2 className="text-2xl font-bold">{title}</h2>
    <p className="text-gray-600">{subtitle}</p>
  </div>
);

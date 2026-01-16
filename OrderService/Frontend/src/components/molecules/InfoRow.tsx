type Props = {
  label: string;
  value: string;
};

export const InfoRow = ({ label, value }: Props) => (
  <div className="flex justify-between text-sm">
    <span className="text-gray-500">{label}</span>
    <span className="font-medium">{value}</span>
  </div>
);

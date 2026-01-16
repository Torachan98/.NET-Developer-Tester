import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

export function IconInput({
  icon,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  icon: any;
}) {
  return (
    <div className="relative">
      <FontAwesomeIcon
        icon={icon}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
      />
      <input {...props} className="input w-full pl-10" />
    </div>
  );
}

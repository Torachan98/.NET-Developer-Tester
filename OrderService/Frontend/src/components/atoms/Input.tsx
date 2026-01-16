interface Props extends React.InputHTMLAttributes<HTMLInputElement> {}

export default function Input(props: Props) {
  return (
    <input
      {...props}
      className={`w-full rounded-lg border px-3 py-2 text-sm
        focus:border-blue-500 focus:outline-none ${props.className}`}
    />
  );
}

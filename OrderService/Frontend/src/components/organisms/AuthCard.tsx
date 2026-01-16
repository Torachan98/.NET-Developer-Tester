export default function AuthCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full max-w-md rounded-xl bg-white p-8 shadow">
      {children}
    </div>
  );
}

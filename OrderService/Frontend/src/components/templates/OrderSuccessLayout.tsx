type Props = {
  children: React.ReactNode;
};

export const OrderSuccessLayout = ({ children }: Props) => (
  <div className="mx-auto grid max-w-5xl gap-6 p-6 md:grid-cols-2">
    {children}
  </div>
);

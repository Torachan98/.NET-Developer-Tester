import { Navigate, replace, useNavigate } from 'react-router-dom';
import Button from '../atoms/Button';
import { SuccessMessage } from '../molecules/SuccessMessage';

export const OrderSuccessPanel = () => {
  const navigate = useNavigate();

  return (
    <div className="success-panel">
      <div className="pb-5">
        <SuccessMessage
          title="Order successful"
          subtitle="Thanks for your order, we’ll prepare your meal"
        />
      </div>

      <div className="flex flex-col gap-4">
        <Button onClick={() => {}}>Print</Button>

        <Button onClick={() => {}}>Share to email</Button>

        <Button onClick={() => navigate('/products', { replace: true })}>
          Making an new Order
        </Button>
      </div>
    </div>
  );
};

type Props = {
  value: number;
  bold?: boolean;
};

export const Price = ({ value, bold }: Props) => (
  <span className={bold ? 'font-bold' : ''}>${value.toFixed(2)}</span>
);

import { SidebarItem } from '../molecules/SidebarItem';
import { UserGreeting } from '../molecules/UserGreeting';
import { Icon } from '../atoms/Icon';
import { replace, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { signOut } from '../../store/auth/auth.thunk';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

type Props = {
  firstName: string;
  lastName: string;
  collapsed: boolean;
  onToggle: () => void;
};

export function Sidebar({ firstName, lastName, collapsed, onToggle }: Props) {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const isActive = (path: string) => location.pathname.startsWith(path);
  const { roles } = useAppSelector((state) => state.auth);

  return (
    <aside
      className={`h-screen border-r bg-white transition-all duration-300
      ${collapsed ? 'w-16' : 'w-64'}`}
    >
      <div className="flex justify-end px-3 py-2">
        <button onClick={onToggle} className="rounded-md p-1 hover:bg-gray-100">
          ☰
        </button>
      </div>

      <UserGreeting
        firstName={firstName}
        lastName={lastName}
        collapsed={collapsed}
      />

      <nav className="space-y-1 px-2">
        {roles.includes('Guest') && (
          <>
            <SidebarItem
              icon={
                <Icon>
                  <FontAwesomeIcon icon={'utensils'} />
                </Icon>
              }
              label="Menu"
              collapsed={collapsed}
              active={isActive('/products')}
              onClick={() => {
                navigate('/products', { replace: true });
              }}
            />

            <SidebarItem
              icon={
                <Icon>
                  <FontAwesomeIcon icon={'clock-rotate-left'} />
                </Icon>
              }
              label="Order History"
              collapsed={collapsed}
              active={isActive('/orders-history')}
              onClick={() => {
                navigate('/orders-history', { replace: true });
              }}
            />
          </>
        )}

        {roles.includes('Admininstrator') && <></>}

        <SidebarItem
          icon={
            <Icon>
              <FontAwesomeIcon icon="arrow-right-from-bracket" />
            </Icon>
          }
          label="Sign out"
          collapsed={collapsed}
          active={false}
          onClick={async () => {
            await dispatch(signOut());
            navigate('/', { replace: true });
          }}
        />
      </nav>
    </aside>
  );
}

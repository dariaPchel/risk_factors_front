import { Outlet } from 'react-router-dom';
import { Header } from './Risk_Factors_Header';
import { BottomNav } from './Risk_Factors_BottomNav';

export const Layout = () => (
  <>
    <Header />
    <main>
      <Outlet />
    </main>
    <BottomNav />
  </>
);

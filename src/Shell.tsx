import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from './store';
import './med.css';

const Icon = ({ src, hover }: { src: string; hover: string }) => (
  <>
    <img className="normal" src={src} alt="" />
    <img className="hover" src={hover} alt="" />
  </>
);

export const Shell = ({ children }: { children: ReactNode }) => {
  const navigate = useNavigate();
  const first = useSelector((s: RootState) => s.riskFactors.items[0]);

  return (
    <div className="med">
      <header><img src="/medci.png" alt="Логотип" /></header>
      <main>{children}</main>
      <nav>
        <button disabled={!first} onClick={() => navigate(`/detail/${first?.id}`)}><Icon src="/feed.jpg" hover="/hover-feed.jpg" />Лента</button>
        <button disabled><Icon src="/add.jpg" hover="/hover-add.jpg" />Добавить</button>
        <button onClick={() => navigate('/list')}><Icon src="/grid.jpg" hover="/hover-grid.jpg" />Плитка</button>
        <button disabled><Icon src="/key_in.png" hover="/key_in-hover.png" />Вход</button>
      </nav>
    </div>
  );
};
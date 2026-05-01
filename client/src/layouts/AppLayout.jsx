import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';

export default function AppLayout() {
  return (
    <div>
      <Navbar />
      <div className="info-banner">
        <p>💡 Arrange payments offline with the seller.</p>
      </div>
      <main className="container page-shell">
        <Outlet />
      </main>
    </div>
  );
}

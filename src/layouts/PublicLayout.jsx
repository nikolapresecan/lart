import { Outlet } from 'react-router';
import Header from '../components/Header';
import Footer from '../components/Footer';

function PublicLayout() {
  return (
    <div className="lart-site">
      <Header />

      <main className="lart-main">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}

export default PublicLayout;
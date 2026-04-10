import Footer from "./Footer";
import Navbar from "./Navbar";

const AppLayout = ({ children }) => (
  <div className="min-h-screen">
    <Navbar />
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">{children}</main>
    <Footer />
  </div>
);

export default AppLayout;

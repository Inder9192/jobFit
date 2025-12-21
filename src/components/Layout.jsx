import Navbar from "./Navbar";
import Footer from "./Footer";

export default function Layout({ children }) {
  return (
    <div className="app-layout">
      <Navbar />
      <div className="main-content">{children}</div>
      <Footer />
    </div>
  );
}

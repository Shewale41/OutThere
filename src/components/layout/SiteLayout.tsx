import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export function SiteLayout() {
  const { user, signOut } = useAuth();
  return (
    <div className="app-shell">
      <header className="site-header">
        <Link to="/" className="brand" aria-label="Out There home">
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
          <span>out<span>there</span><small>FIND YOUR NEXT GOOD NIGHT</small></span>
        </Link>
        <nav className="site-nav" aria-label="Main navigation">
          <NavLink to="/" end>Discover</NavLink>
          {user && <NavLink to="/bookings">My bookings</NavLink>}
          {user?.role === "ADMIN" && <NavLink to="/admin">Manage events</NavLink>}
        </nav>
        <div className="header-actions">
          {user ? <>
            <span className="user-greeting">Hey, {user.name.split(" ")[0]}</span>
            <button className="logout-link" onClick={signOut}>Log out</button>
          </> : <>
            <Link className="login-link" to="/login">Log in</Link>
            <Link className="button button--primary header-join" to="/register">Join the list <span aria-hidden="true">↗</span></Link>
          </>}
        </div>
      </header>
      <main><Outlet /></main>
      <footer className="site-footer">
        <Link to="/" className="brand brand--footer"><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span><span>out<span>there</span></span></Link>
        <p>Good plans happen out there. © {new Date().getFullYear()} Out There.</p>
        <a href="#top" className="back-top">Back to top ↑</a>
      </footer>
    </div>
  );
}

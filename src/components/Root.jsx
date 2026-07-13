import { NavLink, Outlet } from "react-router-dom";

const Root = () => {
    const activeStyle = {
        color: 'red',
        textDecoration: 'underline'
    };

    return (
        <div style={{ display: "flex" }}>
            <aside style={{ width: "200px", borderRight: "1px solid #ccc", padding: "1rem", height: "100vh" }}>
                <h2>Menyu</h2>
                <nav style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                    <NavLink to="/" style={({ isActive }) => isActive ? activeStyle : undefined} end>Home</NavLink>
                    <NavLink to="/users" style={({ isActive }) => isActive ? activeStyle : undefined}>Users</NavLink>
                    <NavLink to="/products" style={({ isActive }) => isActive ? activeStyle : undefined}>Products</NavLink>
                    <NavLink to="/posts" style={({ isActive }) => isActive ? activeStyle : undefined}>Posts</NavLink>
                    <NavLink to="/comments" style={({ isActive }) => isActive ? activeStyle : undefined}>Comments</NavLink>
                    <NavLink to="/retsepe" style={({ isActive }) => isActive ? activeStyle : undefined}>Retsepts</NavLink>
                </nav>
            </aside>
            <main style={{ flex: 1, padding: "1rem" }}>
                <header style={{ borderBottom: "1px solid #ccc", paddingBottom: "1rem", marginBottom: "1rem" }}>
                    <h1>Header qismi</h1>
                </header>
                <div className="content">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default Root;
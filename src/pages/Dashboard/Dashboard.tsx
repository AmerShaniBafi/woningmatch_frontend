import { useAuth } from "../../authorization/userAuth";

function Dashboard() {
    const { user } = useAuth();

    return (
        <main style={{ padding: "40px" }}>
            <h1>Welkom, {user?.name}!</h1>
            <p>E-mailadres: {user?.email}</p>
            <p>Rol: {user?.role}</p>
        </main>
    );
}

export default Dashboard;
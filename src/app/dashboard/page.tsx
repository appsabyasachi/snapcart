"use client";

import { useSession } from "next-auth/react";

const Dashboard = () => {
    const session = useSession();
    console.log('Session:', session);
    return (
        <div>
            <h1>Dashboard</h1>
            <p>Welcome to your dashboard!</p>
        </div>
    );
};

export default Dashboard;
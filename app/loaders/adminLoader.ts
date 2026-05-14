import { redirect } from "react-router";
import SERVER from "../config";

export async function adminLoader() {
    const res = await fetch(`${SERVER}/api/me`, {
        method: "GET",
        credentials: "include"
    });

    // not logged in
    if (!res.ok) {
        return redirect("/login");
    }

    const data = await res.json();

    // wrong role → send away
    if (data.role !== "admin") {
        return redirect("/user");
    }

    return data;
}
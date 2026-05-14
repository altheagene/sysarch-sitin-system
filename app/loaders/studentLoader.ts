import { redirect } from "react-router";
import SERVER from "../config";

export async function studentLoader() {
    const res = await fetch(`${SERVER}/api/me`, {
        method: "GET",
        credentials: "include"
    });

    // not logged in
    if (!res.ok) {
        return redirect("/login");
    }

    const data = await res.json();

    // wrong role → send to admin or block
    if (data.role !== "student") {
        return redirect("/admin");
    }

    return data;
}
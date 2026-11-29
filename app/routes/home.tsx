import type { Route } from "./+types/home";
import Landing from "./landing";
import { Welcome } from "../welcome/welcome";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "CCS Sit-In Monitoring System | University of Cebu" },
    { name: "description", content: "Reserve a seat in the CCS computer laboratories, check workstation availability and track your sit-in sessions." },
  ];
}

export default function Home() {
  return (
      <Landing />
  )
}

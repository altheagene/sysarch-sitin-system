// Navbar.jsx
import NavListItem from './navListItem';

interface NavbarProps {
  chosen: string;
}
export default function AdminNavbar({ chosen } : NavbarProps) {
  const spanStyle = 'text-[0.72rem] opacity-55 text-white';

  return (
    <nav className="w-[350px] bg-[#2D1B69] flex flex-col text-white">
      <div className="h-[15%] flex items-center justify-center font-bold text-lg">
          <img src="/images/ccs_logo.png" alt="CCS logo" className="absolute h-[60px] w-auto top-[1.5rem] left-[1rem]"/>

        Admin
      </div>

      <div className="h-[70%] flex flex-col gap-[0.8rem] px-[1rem]">
        <div>
          <span className={spanStyle}>MAIN</span>
          <ul className="mt-2 flex flex-col gap-[0.5rem]">
            <NavListItem iconClass="bi bi-grid" label="Home" name="home" chosen={chosen} link='/admin'/>
            <NavListItem iconClass="bi bi-search" label="Search" name="search" chosen={chosen} link='/admin' />
            <NavListItem iconClass="bi bi-calendar" label="Students" name="students" chosen={chosen} link='/students' />
            <NavListItem iconClass="bi bi-clock" label="Current Sit-In" name="sit-in" chosen={chosen} link='/sitin' />
            <NavListItem iconClass="bi bi-megaphone" label="Reservations" name="reservations" chosen={chosen} link='/admin' />
          </ul>
        </div>

        <div>
          <span className={spanStyle}>RECORDS</span>
          <ul className="mt-2 flex flex-col gap-[0.5rem]">
            <NavListItem iconClass="bi bi-archive" label="Sit-In Records" name="records" chosen={chosen} link='/admin'/>
            <NavListItem iconClass="bi bi-bar-chart" label="Sit-In Reports" name="reports" chosen={chosen} link='/admin'/>
          </ul>
        </div>

        <div>
          <span className={spanStyle}>ACCOUNT</span>
          <ul className="mt-2 flex flex-col gap-[0.5rem]">
            <NavListItem iconClass="bi bi-person" label="My Profile" name="my-profile" chosen={chosen} link='/admin'/>
            <NavListItem iconClass="bi bi-gear" label="Settings" name="settings" chosen={chosen} link='/admin'/>
          </ul>
        </div>
      </div>

      <div className="h-[15%] flex items-center justify-center">
        <div></div>
        <div>
            <p>Juan Dela Cruz</p>
        </div>
      </div>
    </nav>
  );
}
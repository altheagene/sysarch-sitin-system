// NavListItem.jsx
import { Link } from "react-router";

interface NavListItemProps {
  iconClass: string;
  label: string;
  name: string;
  chosen: string;
  link:string;
}

export default function NavListItem({ iconClass, label, name, chosen, link } : NavListItemProps) {
  const isActive = chosen === name;

  const baseStyle =
    'h-[40px] flex gap-[0.6rem] items-center opacity-60 text-white px-[0.5rem] rounded-[10px] cursor-pointer';

  const activeStyle = 'bg-[#F5C518]/15 opacity-100 text-black';

  return (
    <Link to={link} className={`${baseStyle} ${isActive ? activeStyle : ' hover:bg-white/10 hover:opacity-100'} relative `}>
      <span className={`${iconClass} ${isActive ? 'text-[#F5C518]' : ''}`}></span>
      {label}
    </Link>
  );
}
import { useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { NavLink } from "react-router";
import { set as setRole } from "../features/role-slice";

function SideBarOption({ name, url }) {
  return (
    <NavLink
      to={url}
      className="w-full text-xl text-left p-3 hover:scale-105 hover:bg-white border-b-1 hover:border-b-0 hover:text-black transition-all hover:font-semibold hover:rounded-xl"
    >
      {name}
    </NavLink>
  );
}

function SideBar() {
  const role = useSelector((state) => state.role.value);
  const dispatch = useDispatch();
  const [isOpen, setIsOpen] = useState(true);

  const elemRef = useRef(null);

  const toggleOpen = () => {
    if (elemRef.current) {
      if (isOpen) elemRef.current.style["transform"] = "translateX(-100%)";
      else elemRef.current.style["transform"] = "translateX(0%)";

      setIsOpen(!isOpen);
    }
  };

  return (
    <div
      ref={elemRef}
      className={`w-screen md:w-[15vw] h-screen z-[1000] fixed left-0 transition-all top-0 bg-black/80 text-gray-200 p-4 flex flex-col justify-between shadow-xl shadow-black`}
    >
      <div className="flex flex-col">
        <SideBarOption name="Dashboard" url="/" />
        <SideBarOption name="Transactions" url="/transactions" />
        <SideBarOption name="Insights" url="/" />
      </div>

      <button
        onClick={() => toggleOpen()}
        className="w-8 h-8 hover:scale-105 transition-all absolute bg-black right-0 top-0 translate-x-[50%] translate-y-[50vh] rotate-[45deg] p-2"
      >
        <div
          className={`w-full h-full ${isOpen ? "border-l-2 border-b-2" : "border-r-2 border-t-2"}`}
        ></div>
      </button>

      <div className="flex">
        <p>View as:</p>
        <select
          default="user"
          value={role}
          onChange={(e) => dispatch(setRole(e.target.value))}
        >
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>
      </div>
    </div>
  );
}

export default SideBar;

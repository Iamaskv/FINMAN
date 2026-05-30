import transactions_data from "./assets/transactions.json";
import {
  setSort,
  set as setTransaction,
} from "./features/transactions-slice.js";
import { set as setRole } from "./features/role-slice";

import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import Dashboard from "./pages/dashboard.jsx";

function Header() {
  const role = useSelector((state) => state.role.value);
  const sort = useSelector((state) => state.transactions.sort);
  const dispatch = useDispatch();

  const changeSort = (e) => {
    dispatch(setSort(e.target.value));
  };

  return (
    <div className="w-screen fixed shadow-xl h-[7vh] bg-gray-900 top-0 left-0 flex px-[20%] justify-between z-[2000]">
      <div className="flex text-white items-center">
        <p>View as:</p>
        <select
          default="user"
          value={role}
          onChange={(e) => dispatch(setRole(e.target.value))}
        >
          <option value="user" className="text-black">
            User
          </option>
          <option value="admin" className="text-black">
            Admin
          </option>
        </select>
      </div>

      <div className="flex text-white items-center">
        <label htmlFor="sort">Sort by:</label>
        <select id="sort" value={sort} onChange={changeSort}>
          <option value="date" className="text-black">
            Date (Newest-first)
          </option>
          <option value="date-rev" className="text-black">
            Date (Oldest-first)
          </option>
          <option value="name-a-z" className="text-black">
            Name (A-Z)
          </option>
          <option value="name-z-a" className="text-black">
            Name (Z-A)
          </option>
          <option value="amount-asc" className="text-black">
            Amount (Ascending)
          </option>
          <option value="amount-dsc" className="text-black">
            Amount (Descending)
          </option>
        </select>
      </div>
    </div>
  );
}

export default function Index() {
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(setTransaction(transactions_data));
  }, [dispatch]);

  return (
    <div className="w-screen relaive flex justify-center">
      <Header />

      <div className="w-[99%] mt-[7vh] md:w-[60%] h-full bg-zinc-100">
        <Dashboard />
      </div>
    </div>
  );
}

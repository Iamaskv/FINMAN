import { configureStore } from "@reduxjs/toolkit";
import transactionReducer from "./features/transactions-slice";
import roleReducer from "./features/role-slice";

export default configureStore({
  reducer: { transactions: transactionReducer, role: roleReducer },
});

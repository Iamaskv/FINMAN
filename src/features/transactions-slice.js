import { createSlice } from "@reduxjs/toolkit";

const defaultSort = (transactions) => {
  return [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
};

export const transactionSlice = createSlice({
  name: "transactions",
  initialState: {
    value: [],
    sort: "date",
  },
  reducers: {
    add: (state, action) => {
      state.value = defaultSort([...state.value, action.payload]);
    },
    replace: (state, action) => {
      state.value = defaultSort(
        state.value.map((t, index) =>
          index === action.payload.index ? action.payload.value : t,
        ),
      );
    },
    set: (state, action) => {
      state.value = defaultSort(action.payload);
    },
    remove: (state, action) => {
      state.value = state.value.filter((_, i) => i !== action.payload);
    },
    setSort: (state, action) => {
      state.sort = action.payload;
    },
  },
});

export const { add, replace, set, remove, setSort } = transactionSlice.actions;

export default transactionSlice.reducer;

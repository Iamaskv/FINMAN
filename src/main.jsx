import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  ArcElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Provider } from "react-redux";
import store from "./store.js";
import Index from "./index.jsx";

ChartJS.register(
  CategoryScale,
  LinearScale,
  ArcElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <Index />
    </Provider>
  </StrictMode>,
);

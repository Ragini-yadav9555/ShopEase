import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import App from "./App";
import { store } from "./redux/store";
import { ThemeProvider } from "./context/ThemeContext";
import "./index.css";

/**
 * Provider order (outermost → innermost):
 *   ThemeProvider  — reads localStorage once; applies "dark" class to <html>
 *   BrowserRouter  — router context for all <Link>, useNavigate, etc.
 *   Redux Provider — global state
 *
 * ThemeProvider must sit OUTSIDE BrowserRouter so theme is initialised
 * before any route component renders, preventing a flash of wrong theme
 * and ensuring React Router <Link> components always have a router context.
 */
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider>
      <Provider store={store}>
        <BrowserRouter>
          <App />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: {
                borderRadius: "10px",
                fontSize: "14px",
                fontWeight: "500",
              },
              success: {
                style: {
                  background: "#f0fdf4",
                  color: "#166534",
                  border: "1px solid #bbf7d0",
                },
              },
              error: {
                style: {
                  background: "#fef2f2",
                  color: "#991b1b",
                  border: "1px solid #fecaca",
                },
              },
            }}
          />
        </BrowserRouter>
      </Provider>
    </ThemeProvider>
  </React.StrictMode>
);

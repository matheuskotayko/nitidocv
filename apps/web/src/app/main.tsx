import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { I18nProvider } from "@/i18n/I18n";
import App from "./App";
import "@fontsource-variable/hanken-grotesk/wght.css";
import "./styles/globals.css";

const page = document.getElementById("root")!;

createRoot(page).render(
  <StrictMode>
    <I18nProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </I18nProvider>
  </StrictMode>,
);

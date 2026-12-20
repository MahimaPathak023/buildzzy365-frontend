import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router";
import { Provider } from "react-redux";

import App from "./App";
import { store } from "./app/store";
import { ErrorBoundary } from "./components/common/ErrorBoundary";
import { NotificationProvider } from "./components/common/NotificationProvider";
import "./index.css";

async function enableDevMocksIfConfigured(): Promise<void> {
  // Strictly dev-only: Vite statically removes this entire branch from production builds.
  if (
    import.meta.env.DEV &&
    (import.meta.env.VITE_MOCK_AUTH === "true" ||
      import.meta.env.VITE_MOCK_COMMERCE === "true" ||
      import.meta.env.VITE_MOCK_SUPPLIER === "true")
  ) {
    const { createBrowserWorker } = await import("./mocks/browser");
    const devWorker = createBrowserWorker({
      includeAuth: import.meta.env.VITE_MOCK_AUTH === "true",
      includeCommerce: import.meta.env.VITE_MOCK_COMMERCE === "true",
      includeSupplier: import.meta.env.VITE_MOCK_SUPPLIER === "true",
    });
    await devWorker.start({
      onUnhandledFrame: "bypass",
      quiet: true,
    });
  }
}

void enableDevMocksIfConfigured().then(() => {
  ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
      <ErrorBoundary>
        <Provider store={store}>
          <NotificationProvider>
            <BrowserRouter>
              <App />
            </BrowserRouter>
          </NotificationProvider>
        </Provider>
      </ErrorBoundary>
    </React.StrictMode>,
  );
});

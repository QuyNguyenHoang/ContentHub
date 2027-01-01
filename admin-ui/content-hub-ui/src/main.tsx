import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import "./index.css";
import App from "./App";
import CrashPage from "./pages/ErrorPage/CrashPage";
import { startAppearance } from "./features/appearance/appearanceStore";
import { startPwa } from "./services/pwa";
import { keepSession } from "./services/session";
import store from "./components/layouts/store/store";
import "bootstrap/dist/css/bootstrap.min.css";
import { Auth0Provider } from "@auth0/auth0-react";

// App tự khai báo các trang bằng useRoutes. Bọc trong data router để trang con
// dùng được useBlocker (hỏi lại khi rời trang mà chưa lưu).
keepSession();
startAppearance();
startPwa();

const router = createBrowserRouter([
  { path: "*", element: <App />, errorElement: <CrashPage /> },
]);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Provider store={store}>
      <Auth0Provider
        domain="contenthub-dev.us.auth0.com"
        clientId="kneeEsmitBAiCnuL3r8brDJdm68b0lUf"
        authorizationParams={{
          redirect_uri: window.location.origin,
          audience: "ContentHub.Api",
          scope: "openid profile email",
        }}
        cacheLocation="localstorage"
      >
        <RouterProvider router={router} />
      </Auth0Provider>
    </Provider>
  </React.StrictMode>,
);

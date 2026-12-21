import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import {Provider} from "react-redux";
import {store} from "./store/store.ts";
import {BrowserRouter} from "react-router";
import {AuthModalProvider} from "./context/AuthModalProvider.tsx";
import {ProfileMenuProvider} from "./context/ProfileMenuProvider.tsx";
import {CatalogMenuProvider} from "./context/CatalogMenuProvider.tsx"
import {GoogleOAuthProvider} from "@react-oauth/google";
import APP_ENV from "./env";
import "./i18n";;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
      <BrowserRouter>
          <GoogleOAuthProvider clientId={APP_ENV.GOOGLE_CLIENT_ID}>
              <AuthModalProvider>
                  <ProfileMenuProvider>
                      <CatalogMenuProvider>
                          <Provider store={store}>
                              <App />
                          </Provider>
                      </CatalogMenuProvider>
                  </ProfileMenuProvider>
              </AuthModalProvider>
          </GoogleOAuthProvider>
      </BrowserRouter>
  </StrictMode>,
)

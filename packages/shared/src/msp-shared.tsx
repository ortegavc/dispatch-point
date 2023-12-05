import "./global.css";
import React, { Fragment, StrictMode } from 'react';
import {
  Routes,
  Route,
  BrowserRouter
} from "react-router-dom";
import { AuthClientTokens } from '@react-keycloak/core/lib/types';
import { Main, onEvent, onTokens, RequireAuth } from "layout";
import Keycloak from "keycloak-js";
import { ReactKeycloakProvider } from "@react-keycloak/web";
import { ApolloProvider, from } from '@apollo/client';
import { client } from '@codegen/client'
import * as graphql from "@graphql/__generated__/graphql-types";

interface IlayoutProps {
  children: JSX.Element;
}

const Layout = ({ children }: IlayoutProps) => {
  const dataEnv:any =process;
  //Configuramos keycloak
  const keycloak = new Keycloak({
    url: dataEnv.URLKEYCLOACK,
    realm: dataEnv.REALMKEYCLOACK,
    clientId: dataEnv.CLIENTCLOACK,
  });


  return (
    <Fragment>
      <StrictMode>
        <ReactKeycloakProvider
          initOptions={{ onLoad: 'login-required', checkLoginIframe: false, silentCheckSsoRedirectUri: `${window.location.origin}/silent` }} authClient={keycloak}
          onTokens={(token: AuthClientTokens) => { onTokens(token, keycloak); }} onEvent={(event: any) => onEvent(event)}
        >
          <ApolloProvider client={client}>
            <BrowserRouter>
              <Routes>
                <Route element={<Main />}>
                  <Route
                    path="/*"
                    element={
                      <RequireAuth>
                        {children}
                      </RequireAuth>
                    }
                  />
                </Route>
              </Routes>
            </BrowserRouter>
          </ApolloProvider>
        </ReactKeycloakProvider>
      </StrictMode>
    </Fragment>
  )

};


export default Layout;
export { graphql }
export * as sharedService from '@services/sharedServices';
export { useEventDispatcher } from "@eventDispatcher/EventDispatcherContext";
export * from './components';
export * from './widgets';
// export {Datatable} from '@components/datatable/DataTable';

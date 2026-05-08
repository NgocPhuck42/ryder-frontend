import { AuthConfig } from 'angular-oauth2-oidc';
import { environment } from '../../../environments/environment';

export const authCodeFlowConfig: AuthConfig = {
  issuer: environment.authIssuer,
  redirectUri: window.location.origin + '/auth/callback',
  postLogoutRedirectUri: window.location.origin + '/login',
  clientId: 'ryder-spa',
  responseType: 'code',
  scope: 'openid profile email offline_access api',
  showDebugInformation: !environment.production,
  useSilentRefresh: true,
  silentRefreshTimeout: 5000,
  timeoutFactor: 0.75,
  sessionChecksEnabled: true,
  clearHashAfterLogin: true,
  oidc: true,
  requireHttps: false,
};

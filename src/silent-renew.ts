import { UserManager } from "oidc-client-ts";
import { oidcConfig } from "./auth/oidc-config";

new UserManager(oidcConfig).signinSilentCallback().catch(console.error);

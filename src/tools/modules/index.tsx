import type { ModuleId, ModuleViewProps } from "../types";
import { AuthModule } from "./auth";
import { CryptoModule } from "./crypto";
import { DashboardModule } from "./dashboard";
import { EncodeModule } from "./encode";
import { GeneratorModule } from "./generator";
import { HashModule } from "./hash";
import { JavaModule } from "./java";
import { LauncherModule } from "./launcher";
import { NetworkModule } from "./network";
import { PentestModule } from "./pentest";
import { ReconModule } from "./recon";
import { RedteamModule } from "./redteam";
import { TextModule } from "./text";
import { UtilityModule } from "./utility";
import { WikiModule } from "./wiki";

export function renderModuleView(moduleId: ModuleId, props: ModuleViewProps = {}) {
  switch (moduleId) {
    case "encode": return <EncodeModule {...props} />;
    case "hash": return <HashModule {...props} />;
    case "crypto": return <CryptoModule {...props} />;
    case "auth": return <AuthModule {...props} />;
    case "generator": return <GeneratorModule {...props} />;
    case "network": return <NetworkModule {...props} />;
    case "text": return <TextModule {...props} />;
    case "pentest": return <PentestModule {...props} />;
    case "recon": return <ReconModule {...props} />;
    case "redteam": return <RedteamModule {...props} />;
    case "java": return <JavaModule {...props} />;
    case "wiki": return <WikiModule {...props} />;
    case "launcher": return <LauncherModule {...props} />;
    case "dashboard": return <DashboardModule {...props} />;
    case "utility": return <UtilityModule {...props} />;
    default: return null;
  }
}

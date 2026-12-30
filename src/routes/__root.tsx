import { createRootRoute, Outlet, useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { Toaster } from "sonner";
import { RootLayout } from "@/components/layout/RootLayout";
import { LayoutProvider } from "@/context/LayoutContext";
import { LinkRsnModal } from "@/components/layout/LinkRsnModal";
import { ReferralModal } from "@/components/layout/ReferralModal";
import { AuthProvider } from "@/context/AuthContext";
import { PermissionsProvider } from "@/context/PermissionsContext";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import { ViewAsProvider } from "@/context/ViewAsContext";
import { MusicProvider, useMusic } from "@/context/MusicContext";
import { MiniPlayer } from "@/components/music/MiniPlayer";
import { MusicPanel } from "@/components/music/MusicPanel";
import { queryClient } from "@/lib/queryClient";

function ThemedToaster() {
  const { theme } = useTheme();
  return <Toaster position="bottom-right" richColors theme={theme} />;
}

/** An old `?cp=<pageId>` link on any page goes to that page of the Control Panel. */
export function ControlPanelDeepLink(): null {
  const { cp } = useSearch({ strict: false }) as { cp?: string };
  const navigate = useNavigate();
  useEffect(() => {
    if (cp) void navigate({ to: "/control-panel/$pageId", params: { pageId: cp }, search: {}, replace: true });
  }, [cp, navigate]);
  return null;
}

function GlobalMusicPanel() {
  const { open, pageId, closePanel } = useMusic();
  return (
    <MusicPanel
      open={open}
      initialPageId={pageId}
      onOpenChange={(next) => {
        if (!next) closePanel();
      }}
    />
  );
}

function Root() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ViewAsProvider>
          <AuthProvider>
            <PermissionsProvider>
              <MusicProvider>
                <ThemedToaster />
                <LayoutProvider>
                  <RootLayout>
                    <Outlet />
                  </RootLayout>
                </LayoutProvider>
                <LinkRsnModal />
                <ReferralModal />
                <ControlPanelDeepLink />
                <GlobalMusicPanel />
                <MiniPlayer />
                <ReactQueryDevtools initialIsOpen={false} />
              </MusicProvider>
            </PermissionsProvider>
          </AuthProvider>
        </ViewAsProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export const rootRoute = createRootRoute({ component: Root });

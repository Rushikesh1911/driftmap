import Link from "next/link";

type ProviderButtonProps = {
  label: string;
  href: string;
  isEnabled: boolean;
  icon: React.ReactNode;
};

const ProviderButton = ({ label, href, isEnabled, icon }: ProviderButtonProps) => {
  const baseStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    width: "100%",
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid rgba(255,255,255,0.12)",
    background: "rgba(10,11,16,0.75)",
    color: "#EDE9DE",
    textDecoration: "none",
    fontFamily: "'DM Mono', monospace",
    fontSize: "11px",
    letterSpacing: "0.06em",
    textTransform: "uppercase",
  };

  if (!isEnabled) {
    return (
      <div
        style={{
          ...baseStyle,
          opacity: 0.55,
          cursor: "not-allowed",
        }}
        aria-disabled
        title={`${label} is not configured yet`}
      >
        {icon}
        <span>{label}</span>
      </div>
    );
  }

  return (
    <Link href={href} style={baseStyle}>
      {icon}
      <span>{label}</span>
    </Link>
  );
};

const GoogleLogo = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden>
    <path
      fill="#EA4335"
      d="M12 10.2v3.9h5.4c-.2 1.2-1.4 3.6-5.4 3.6-3.3 0-5.9-2.7-5.9-6s2.6-6 5.9-6c1.9 0 3.2.8 4 1.5l2.7-2.6C17 3.2 14.8 2.3 12 2.3 6.6 2.3 2.3 6.6 2.3 12S6.6 21.7 12 21.7c6.9 0 9.2-4.8 9.2-7.3 0-.5 0-.8-.1-1.2H12Z"
    />
    <path
      fill="#34A853"
      d="M2.3 7.7l3.2 2.3C6.4 8 9 6 12 6c1.9 0 3.2.8 4 1.5l2.7-2.6C17 3.2 14.8 2.3 12 2.3 8.1 2.3 4.8 4.5 2.3 7.7Z"
    />
    <path
      fill="#FBBC05"
      d="M12 21.7c2.8 0 5.2-.9 6.9-2.5l-3.2-2.6c-.9.7-2.1 1.2-3.7 1.2-3.1 0-5.7-2-6.6-4.8l-3.2 2.5c2.4 3.3 5.9 6.2 9.8 6.2Z"
    />
    <path
      fill="#4285F4"
      d="M21.2 12.9c.1-.4.1-.8.1-1.2s0-.8-.1-1.2H12v3.9h5.4c-.3 1.2-1.1 2.1-2 2.7l3.2 2.6c1.9-1.7 2.6-4.2 2.6-6.8Z"
    />
  </svg>
);

const GitHubLogo = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
    <path
      fill="#EDE9DE"
      d="M12 2C6.5 2 2 6.6 2 12.2c0 4.5 2.9 8.3 7 9.7.5.1.7-.2.7-.5v-1.9c-2.8.6-3.4-1.2-3.4-1.2-.4-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.6 1.1 1.6 1.1.9 1.5 2.4 1.1 3 .9.1-.7.4-1.1.7-1.4-2.2-.2-4.5-1.1-4.5-5 0-1.1.4-2 .9-2.7-.1-.2-.4-1.3.1-2.7 0 0 .8-.3 2.8 1 .8-.2 1.7-.3 2.5-.3.8 0 1.7.1 2.5.3 1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.5.1 2.7.6.7.9 1.6.9 2.7 0 3.9-2.3 4.7-4.5 5 .4.3.7 1 .7 2v2.9c0 .3.2.6.7.5 4.1-1.4 7-5.2 7-9.7C22 6.6 17.5 2 12 2Z"
    />
  </svg>
);

export default function SocialAuthButtons() {
  const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";
  const googleAuthUrl =
    process.env.NEXT_PUBLIC_GOOGLE_AUTH_URL ?? `${apiBase}/auth/oauth/google`;
  const githubAuthUrl =
    process.env.NEXT_PUBLIC_GITHUB_AUTH_URL ?? `${apiBase}/auth/oauth/github`;

  return (
    <div style={{ display: "grid", gap: "10px", marginBottom: "16px" }}>
      <ProviderButton
        label="Continue with Google"
        href={googleAuthUrl}
        isEnabled={Boolean(googleAuthUrl)}
        icon={<GoogleLogo />}
      />
      <ProviderButton
        label="Continue with GitHub"
        href={githubAuthUrl}
        isEnabled={Boolean(githubAuthUrl)}
        icon={<GitHubLogo />}
      />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          margin: "2px 0 4px",
        }}
      >
        <div style={{ flex: 1, height: "1px", background: "rgba(255,255,255,0.12)" }} />
        <span
          style={{
            color: "#778194",
            fontSize: "10px",
            fontFamily: "'DM Mono', monospace",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          or continue with email
        </span>
        <div style={{ flex: 1, height: "1px", background: "rgba(255,255,255,0.12)" }} />
      </div>
    </div>
  );
}

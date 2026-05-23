import { Icon } from "@/components/app/Icon";
import { Topbar } from "@/components/app/Topbar";
import { ConnectionRow } from "@/components/connections/ConnectionRow";

type ConnectionStatus = "connected" | "disconnected";

type Connection = {
  name: string;
  status: ConnectionStatus;
  iconWrapClass: string;
  iconContent: React.ReactNode;
};

const connections: Connection[] = [
  {
    name: "LinkedIn",
    status: "connected",
    iconWrapClass: "bg-[#0077B5]/10 text-[#0077B5]",
    iconContent: (
      <svg
        aria-hidden="true"
        className="w-6 h-6"
        fill="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          clipRule="evenodd"
          d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"
          fillRule="evenodd"
        />
      </svg>
    ),
  },
  {
    name: "Instagram",
    status: "disconnected",
    iconWrapClass:
      "bg-gradient-to-tr from-[#f09433] via-[#e6683c] to-[#bc1888] text-white opacity-90",
    iconContent: (
      <svg
        aria-hidden="true"
        className="w-6 h-6"
        fill="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          clipRule="evenodd"
          d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z"
          fillRule="evenodd"
        />
      </svg>
    ),
  },
  {
    name: "X",
    status: "connected",
    iconWrapClass: "bg-white/10 text-white",
    iconContent: (
      <svg
        aria-hidden="true"
        className="w-5 h-5"
        fill="currentColor"
        viewBox="0 0 24 24"
      >
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    name: "TikTok",
    status: "connected",
    iconWrapClass: "bg-black border border-border-subtle text-white",
    iconContent: (
      <svg
        aria-hidden="true"
        className="w-6 h-6"
        fill="currentColor"
        viewBox="0 0 24 24"
      >
        <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 2.22-1.15 4.39-2.92 5.74-1.74 1.33-4.04 1.83-6.19 1.43-2.12-.39-4.02-1.57-5.24-3.32-1.21-1.74-1.61-4.01-1.12-6.07.48-2.02 1.77-3.79 3.56-4.81 1.77-1.02 3.86-1.33 5.85-1.03v4.19c-1.14-.38-2.44-.22-3.46.42-.99.62-1.65 1.63-1.82 2.76-.17 1.13.16 2.31.9 3.19.74.88 1.89 1.34 3.03 1.25 1.13-.08 2.18-.68 2.85-1.61.64-.89.94-2 .92-3.1.03-4.85.01-9.7.02-14.56z" />
      </svg>
    ),
  },
  {
    name: "YouTube",
    status: "connected",
    iconWrapClass: "bg-[#FF0000]/10 text-[#FF0000]",
    iconContent: (
      <svg
        aria-hidden="true"
        className="w-6 h-6"
        fill="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          clipRule="evenodd"
          d="M19.812 5.418c.861.23 1.538.907 1.768 1.768C21.998 8.746 22 12 22 12s0 3.255-.418 4.814a2.504 2.504 0 0 1-1.768 1.768c-1.56.419-7.814.419-7.814.419s-6.255 0-7.814-.419a2.505 2.505 0 0 1-1.768-1.768C2 15.255 2 12 2 12s0-3.255.417-4.814a2.507 2.507 0 0 1 1.768-1.768C5.744 5 11.998 5 11.998 5s6.255 0 7.814.418ZM15.194 12 10 15V9l5.194 3Z"
          fillRule="evenodd"
        />
      </svg>
    ),
  },
  {
    name: "Meta Ads",
    status: "disconnected",
    iconWrapClass: "bg-[#0668E1]/10 text-[#0668E1]",
    iconContent: <Icon name="campaign" className="text-[28px]" />,
  },
  {
    name: "Google Ads",
    status: "connected",
    iconWrapClass: "bg-white/10",
    iconContent: (
      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
        <path
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          fill="#4285F4"
        />
        <path
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          fill="#34A853"
        />
        <path
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          fill="#FBBC05"
        />
        <path
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          fill="#EA4335"
        />
      </svg>
    ),
  },
  {
    name: "Spotify",
    status: "connected",
    iconWrapClass: "bg-[#1DB954]/10 text-[#1DB954]",
    iconContent: <Icon name="graphic_eq" className="text-[28px]" />,
  },
  {
    name: "Apple Podcasts",
    status: "connected",
    iconWrapClass: "bg-[#872EC4]/10 text-[#872EC4]",
    iconContent: <Icon name="podcasts" className="text-[28px]" />,
  },
];

export default function ConnectionsPage() {
  return (
    <>
      <Topbar />

      <main className="flex-1 flex flex-col overflow-y-auto">
        <div className="flex-1 p-6 max-w-[1440px] mx-auto w-full pb-32">
          <div className="mb-12">
            <h2 className="text-3xl font-semibold tracking-tight text-text-primary mb-2">
              Connections
            </h2>
            <p className="text-base text-text-secondary max-w-2xl">
              Manage your connected social accounts and advertising platforms to
              enable seamless AI content distribution.
            </p>
          </div>

          <div className="flex flex-col gap-4">
            {connections.map((conn) => (
              <ConnectionRow
                key={conn.name}
                name={conn.name}
                initialStatus={conn.status}
                iconWrapClass={conn.iconWrapClass}
                iconContent={conn.iconContent}
              />
            ))}
          </div>
        </div>
      </main>
    </>
  );
}

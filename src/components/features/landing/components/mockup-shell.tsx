import { FrameMarker } from "./frame-marker";

export function MockupShell({
  title,
  caption,
  children,
}: {
  title: string;
  caption: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-[28rem] items-center justify-center border border-[#224a2d]/15 bg-[#e7ecdf] p-4 sm:p-8">
      <FrameMarker className="-left-1.5 -top-1.5" />
      <FrameMarker className="-right-1.5 -top-1.5" />
      <div className="w-full max-w-sm rounded-[2rem] border border-[#142016]/20 bg-[#142016] p-3 shadow-[0_30px_90px_rgba(20,32,22,0.22)]">
        <div className="overflow-hidden rounded-[1.45rem] bg-[#f7f7f7] text-[#0d0d0c]">
          <div className="border-b border-[#e5e7eb] px-5 py-5">
            <p className="text-xs text-[#6b6b65]">{caption}</p>
            <h3 className="font-heading text-3xl font-semibold tracking-tight">
              {title}
            </h3>
          </div>
          <div className="flex flex-col gap-3 p-4">{children}</div>
        </div>
      </div>
    </div>
  );
}

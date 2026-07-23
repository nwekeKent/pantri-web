import { MockItem } from "../../components";

export function HeroMockup() {
  return (
    <div className="relative mx-auto w-full max-w-2xl">
      <div className="landing-float absolute -left-6 top-8 hidden w-44 border border-[#224a2d]/15 bg-[#f7f4ea] p-4 shadow-[0_24px_80px_rgba(34,74,45,0.12)] sm:block">
        <p className="text-xs uppercase tracking-[0.2em] text-[#6b7b6f]">
          Low stock
        </p>
        <p className="mt-3 font-heading text-3xl font-semibold">7 items</p>
      </div>
      <div className="landing-float-delayed absolute -right-4 bottom-10 hidden w-52 border border-[#224a2d]/15 bg-[#f7f4ea] p-4 shadow-[0_24px_80px_rgba(34,74,45,0.12)] md:block">
        <p className="text-xs uppercase tracking-[0.2em] text-[#6b7b6f]">
          Next shop
        </p>
        <p className="mt-3 font-heading text-xl font-semibold">Restock list</p>
        <div className="mt-4 flex flex-col gap-2 text-sm text-[#4d5e50]">
          <span>Rice</span>
          <span>Olive oil</span>
          <span>Coconut milk</span>
        </div>
      </div>
      <div className="landing-page-reveal landing-page-reveal-delay-1 mx-auto max-w-sm rounded-[2rem] border border-[#142016]/20 bg-[#142016] p-3 shadow-[0_40px_120px_rgba(20,32,22,0.28)]">
        <div className="overflow-hidden rounded-[1.45rem] bg-[#f7f7f7] text-[#0d0d0c]">
          <div className="border-b border-[#e5e7eb] px-5 py-5">
            <p className="text-xs text-[#6b6b65]">Good evening</p>
            <h3 className="font-heading text-3xl font-semibold tracking-tight">
              Pantry
            </h3>
          </div>
          <div className="flex flex-col gap-3 p-4">
            <MockItem name="Basmati rice" meta="3 kg · min 2 kg" status="Good" />
            <MockItem name="Tomatoes" meta="2 cans · min 4" status="Low" low />
            <MockItem name="Olive oil" meta="1 bottle · min 1" status="Good" />
            <MockItem
              name="Black beans"
              meta="0 cans · min 2"
              status="Empty"
              empty
            />
          </div>
        </div>
      </div>
    </div>
  );
}

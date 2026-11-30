import Link from "next/link";
import { Button } from "@/components/ui/button";

export function FinalCta() {
  return (
    <section className="w-full bg-background pb-14 md:pb-[72px]">
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 md:px-12 lg:px-20">
        <div className="flex flex-col items-start justify-between gap-8 rounded-3xl bg-primary px-5 py-8 sm:px-14 sm:py-12 lg:flex-row lg:items-center">
          <div className="flex flex-1 flex-col gap-2.5">
            <h2 className="font-heading text-2xl font-semibold leading-tight text-primary-foreground sm:text-[34px]">
              Ready to Orchestrate Your Wedding Timeline?
            </h2>
            <p className="text-[16px] font-normal leading-normal text-secondary">
              Start with your Muhurat, generate your invite poster, and
              coordinate every ceremony calmly.
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-4 shrink-0">
            <Button
              render={<Link href="/workspace/ceremonies" />}
              nativeButton={false}
              className="h-auto w-full justify-center rounded-full bg-card px-6 py-3.5 text-[14px] font-semibold leading-none text-primary hover:bg-card/90 sm:w-auto"
            >
              Launch Prototype Workspace →
            </Button>
            <Button
              variant="outline"
              render={<Link href="#menus" />}
              nativeButton={false}
              className="h-auto w-full justify-center rounded-full border-secondary bg-primary px-6 py-3.5 text-[14px] font-semibold leading-none text-primary-foreground hover:bg-primary-muted sm:w-auto"
            >
              View Design Specs
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

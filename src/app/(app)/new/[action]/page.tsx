import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { LoadingState } from "@/components/shared/loading-state";
import {
  getQuickAction,
  PAGE_ACTION_IDS,
} from "@/features/quick-actions/config/quick-actions";
import { NewActionPageClient } from "@/features/quick-actions/components/NewActionPageClient";

interface NewActionPageProps {
  params: Promise<{ action: string }>;
}

export function generateStaticParams() {
  return PAGE_ACTION_IDS.map((action) => ({ action }));
}

export async function generateMetadata({
  params,
}: NewActionPageProps): Promise<Metadata> {
  const { action } = await params;
  const def = getQuickAction(action);
  return { title: def ? `New ${def.title.toLowerCase()}` : "New entry" };
}

async function NewActionResolver({
  params,
}: {
  params: NewActionPageProps["params"];
}) {
  const { action } = await params;
  const def = getQuickAction(action);

  if (!def) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Quick action"
        title={def.title}
        description={def.description}
        backHref={def.destination}
        backLabel="Back"
      />
      <div className="rounded-lg border border-border bg-surface p-5 sm:p-6">
        <NewActionPageClient actionId={def.id} destination={def.destination} />
      </div>
    </div>
  );
}

export default function NewActionPage({ params }: NewActionPageProps) {
  return (
    <Suspense
      fallback={<LoadingState variant="page" rows={2} label="Loading form" />}
    >
      <NewActionResolver params={params} />
    </Suspense>
  );
}

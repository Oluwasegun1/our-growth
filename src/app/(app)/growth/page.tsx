import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  BookMarked,
  BookOpen,
  GraduationCap,
  HandHeart,
  Plus,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { SectionHeader } from "@/components/shared/section-header";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { VisibilityControl } from "@/components/shared/visibility-control";
import { AppButton } from "@/components/ui/app-button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { getWorkspaceSessionContext } from "@/features/auth/queries";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { VisibilityScope } from "@/types/domain";

export const metadata: Metadata = {
  title: "Growth",
};

async function GrowthLiveContent() {
  const ctx = await getWorkspaceSessionContext();
  if (!ctx.workspace || !ctx.userId) {
    return (
      <EmptyState
        icon={<BookOpen />}
        title="No active workspace yet"
        description="Complete setup to start capturing reading notes, Scripture plans, prayer times, and academic applications."
        action={
          <AppButton asChild variant="outline">
            <Link href="/setup">Complete setup</Link>
          </AppButton>
        }
      />
    );
  }

  const supabase = await createServerSupabaseClient();
  const workspaceId = ctx.workspace.id;
  const memberById = new Map(ctx.members.map((m) => [m.userId, m]));

  const [readingRes, scriptureRes, prayerRes, academicRes] = await Promise.all([
    supabase
      .from("reading_notes")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("note_date", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase
      .from("scripture_readings")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("reading_date", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase
      .from("prayer_sessions")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("session_date", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase
      .from("academic_applications")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("deadline", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: false }),
  ]);

  const readingNotes = readingRes.data ?? [];
  const scriptures = scriptureRes.data ?? [];
  const prayers = prayerRes.data ?? [];
  const academics = academicRes.data ?? [];

  const totalCount =
    readingNotes.length + scriptures.length + prayers.length + academics.length;

  if (totalCount === 0) {
    return (
      <EmptyState
        icon={<BookOpen />}
        title="No growth entries recorded yet"
        description="Use the Add button to capture a book highlight, discussion topic, Scripture reading, prayer session, or academic application. Private reflections never appear to anyone else."
        action={
          <AppButton asChild variant="outline" leftIcon={<Plus />}>
            <Link href="/new/academic">Track academic application</Link>
          </AppButton>
        }
      />
    );
  }

  function authorLabel(createdBy: string, isShared: boolean): string {
    if (isShared && ctx.partner) {
      return `Shared · You & ${ctx.partner.displayName}`;
    }
    if (createdBy === ctx.userId) return "Just you";
    return memberById.get(createdBy)?.displayName ?? "Partner";
  }

  return (
    <div className="space-y-8">
      {/* Books & Conversation topics */}
      <section aria-labelledby="reading-heading" className="space-y-4">
        <SectionHeader
          id="reading-heading"
          title="Books & conversation topics"
          description="Reading highlights, book notes, and questions to explore together."
          badge={<Badge variant="outline">{readingNotes.length}</Badge>}
        />
        {readingNotes.length === 0 ? (
          <EmptyState
            size="sm"
            icon={<BookOpen />}
            title="No book notes or discussion topics yet"
            description="Open Quick Actions (Add) and choose Book or conversation note."
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {readingNotes.map((note) => {
              const isShared = note.visibility === "shared";
              const headline =
                note.title ||
                note.book_title ||
                "Reading note";
              return (
                <Card key={note.id}>
                  <CardContent className="space-y-2.5 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <Badge variant={isShared ? "primary" : "outline"}>
                          {isShared ? "Shared" : "Personal"}
                        </Badge>
                        <Badge variant="accent" className="capitalize">
                          {note.kind.replaceAll("_", " ")}
                        </Badge>
                      </div>
                      <VisibilityControl
                        value={note.visibility as VisibilityScope}
                        readOnly
                      />
                    </div>
                    <h3 className="font-serif text-base font-medium text-text-primary">
                      {headline}
                    </h3>
                    {note.book_title ? (
                      <p className="text-xs text-text-secondary">
                        {note.book_title}
                        {note.author ? ` — ${note.author}` : ""}
                        {note.chapter_ref ? ` (${note.chapter_ref})` : ""}
                      </p>
                    ) : null}
                    {note.content || note.why_it_matters ? (
                      <p className="line-clamp-3 text-xs leading-relaxed text-text-secondary">
                        {note.content || note.why_it_matters}
                      </p>
                    ) : null}
                    <p className="type-caption text-text-muted">
                      {authorLabel(note.created_by, isShared)} · {note.note_date}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Scripture & Prayer */}
      <section aria-labelledby="spiritual-heading" className="space-y-4">
        <SectionHeader
          id="spiritual-heading"
          title="Scripture & prayer rhythm"
          description="Personal and shared Bible references and planned prayer times (never turned into a performance score)."
          badge={
            <Badge variant="outline">
              {scriptures.length + prayers.length}
            </Badge>
          }
        />
        {scriptures.length === 0 && prayers.length === 0 ? (
          <EmptyState
            size="sm"
            icon={<BookMarked />}
            title="No Scripture readings or prayer sessions yet"
            description="Record a passage reference or plan quiet prayer time via the Add menu."
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {scriptures.map((sc) => {
              const isShared =
                sc.ownership === "shared" || sc.visibility === "shared";
              return (
                <Card key={sc.id}>
                  <CardContent className="space-y-2 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant={isShared ? "primary" : "outline"}>
                        <BookMarked className="mr-1 size-3" aria-hidden="true" />
                        Scripture · {isShared ? "Shared" : "Personal"}
                      </Badge>
                      <VisibilityControl
                        value={sc.visibility as VisibilityScope}
                        readOnly
                      />
                    </div>
                    <h3 className="font-serif text-base font-medium text-text-primary">
                      {sc.bible_book} {sc.passage}
                    </h3>
                    <p className="text-xs text-text-secondary">{sc.title}</p>
                    {sc.plan_name ? (
                      <p className="type-caption text-text-muted">
                        Plan: {sc.plan_name}
                      </p>
                    ) : null}
                    <p className="type-caption text-text-muted">
                      {authorLabel(sc.created_by, isShared)} · {sc.reading_date}
                    </p>
                  </CardContent>
                </Card>
              );
            })}

            {prayers.map((pr) => {
              const isShared = pr.visibility === "shared";
              return (
                <Card key={pr.id}>
                  <CardContent className="space-y-2 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant={isShared ? "primary" : "outline"}>
                        <HandHeart className="mr-1 size-3" aria-hidden="true" />
                        Prayer · {isShared ? "Shared" : "Personal"}
                      </Badge>
                      <VisibilityControl
                        value={pr.visibility as VisibilityScope}
                        readOnly
                      />
                    </div>
                    <h3 className="font-serif text-base font-medium text-text-primary">
                      {pr.title}
                    </h3>
                    {pr.focus ? (
                      <p className="line-clamp-2 text-xs text-text-secondary">
                        {pr.focus}
                      </p>
                    ) : null}
                    <p className="type-caption text-text-muted">
                      {authorLabel(pr.created_by, isShared)} · {pr.session_date}{" "}
                      at {pr.start_time.slice(0, 5)} ({pr.duration_minutes} min)
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Academic Applications */}
      <section aria-labelledby="academics-heading" className="space-y-4">
        <SectionHeader
          id="academics-heading"
          title="Academic applications"
          description="Postgraduate programmes, deadlines, and funding opportunities."
          badge={<Badge variant="outline">{academics.length}</Badge>}
          action={
            <AppButton asChild size="sm" variant="outline" leftIcon={<Plus />}>
              <Link href="/new/academic">Add application</Link>
            </AppButton>
          }
        />
        {academics.length === 0 ? (
          <EmptyState
            size="sm"
            icon={<GraduationCap />}
            title="No academic applications tracked yet"
            description="Track Master's or scholarship applications and link them to your shared goals."
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {academics.map((app) => {
              const isShared = app.visibility === "shared";
              return (
                <Card key={app.id}>
                  <CardContent className="space-y-2 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="accent" className="capitalize">
                        {app.status.replaceAll("_", " ")}
                      </Badge>
                      <VisibilityControl
                        value={app.visibility as VisibilityScope}
                        readOnly
                      />
                    </div>
                    <h3 className="font-serif text-base font-medium text-text-primary">
                      {app.programme}
                    </h3>
                    <p className="text-xs text-text-secondary">
                      {app.institution} · {app.country}
                    </p>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-text-muted">
                      {app.deadline ? (
                        <span>Deadline: {app.deadline}</span>
                      ) : null}
                      {app.funding_opportunity ? (
                        <span>Funding: {app.funding_opportunity}</span>
                      ) : null}
                    </div>
                    <p className="type-caption text-text-muted">
                      {authorLabel(app.created_by, isShared)}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default function GrowthPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Study, books & conversation"
        title="Growth"
        description="Shared and personal reading highlights, Scripture rhythm, prayer sessions, and Master's programme applications."
      />
      <Suspense fallback={<LoadingState rows={3} label="Loading growth records" />}>
        <GrowthLiveContent />
      </Suspense>
    </div>
  );
}

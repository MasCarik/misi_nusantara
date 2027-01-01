import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppHeader } from "@/components/layout/AppHeader";
import { LearningPostReader } from "@/components/learning/LearningPostReader";
import { requireAuth } from "@/lib/auth/session";
import { getSubjectById } from "@/lib/curriculum/framework";
import type { LearningStageView } from "@/lib/learning-path/types";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Pos Materi · Misi Nusantara" };

export default async function LearningPostPage({ params }: { params: Promise<{ postId: string }> }) {
  await requireAuth("/belajar");
  const { postId } = await params;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_learning_post", { target_post_id: postId });
  const post = data?.[0];
  if (error || !post || !Array.isArray(post.stages)) notFound();
  const subject = getSubjectById(post.subject_id as Parameters<typeof getSubjectById>[0]);
  if (!subject) notFound();
  const stages = post.stages as LearningStageView[];

  return (
    <main className="min-h-screen pb-16">
      <AppHeader variant="focus" showNav={false} />
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 md:py-9">
        <LearningPostReader
          postId={post.post_id}
          grade={post.grade_level}
          subjectId={post.subject_id}
          subjectName={subject.name}
          postOrder={post.post_order}
          title={post.title}
          summary={post.summary}
          stages={stages}
          currentStage={post.current_stage}
          completed={post.is_completed}
          sourceReference={post.source_reference}
        />
      </div>
    </main>
  );
}

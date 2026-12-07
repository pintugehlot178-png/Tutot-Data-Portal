"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { TutorForm } from "@/components/TutorForm";
import type { TutorWithRelations } from "@/lib/types";

export function EditTutorClient() {
  const params = useParams<{ id: string }>();
  const [tutor, setTutor] = useState<TutorWithRelations | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/tutors/${params.id}`);
        const data = (await res.json()) as {
          tutor?: TutorWithRelations;
          error?: string;
        };
        if (!res.ok || !data.tutor) {
          setError(data.error ?? "Tutor not found");
        } else {
          setTutor(data.tutor);
        }
      } catch {
        setError("Failed to load tutor");
      } finally {
        setLoading(false);
      }
    }
    if (params.id) void load();
  }, [params.id]);

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
        Loading tutor profile...
      </div>
    );
  }

  if (error || !tutor) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
        {error ?? "Tutor not found"}
      </div>
    );
  }

  return <TutorForm mode="edit" initialTutor={tutor} />;
}

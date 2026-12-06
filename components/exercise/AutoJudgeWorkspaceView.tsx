"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Terminal,
  Code2,
} from "lucide-react";
import { CodingProblem } from "@/lib/types";
import { CodingExerciseComponent } from "@/components/exercise/CodingExercise";
import { useProgress } from "@/lib/context/ProgressContext";

interface AutoJudgeWorkspaceViewProps {
  moduleSlug: string;
  moduleTitle: string;
  problem: CodingProblem;
  currentIndex: number;
  totalProblems: number;
  prevSoalId: string | null;
  nextSoalId: string | null;
}

export function AutoJudgeWorkspaceView({
  moduleSlug,
  moduleTitle,
  problem,
  currentIndex,
  totalProblems,
  prevSoalId,
  nextSoalId,
}: AutoJudgeWorkspaceViewProps) {
  const router = useRouter();
  const { completeExercise, isExerciseCompleted } = useProgress();
  const isAlreadyDone = isExerciseCompleted(problem.id);
  const [isDoneNow, setIsDoneNow] = useState(isAlreadyDone);

  const handleSuccess = () => {
    setIsDoneNow(true);
    completeExercise(problem.id, "coding", problem.xpReward, {
      title: problem.title,
    });
  };

  return (
    <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Top Workspace Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-[#b6b6b6]/40">
        {/* Left: Navigation back */}
        <div className="flex items-center gap-3">
          <Link
            href={`/course/java/${moduleSlug}/auto-judge`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[#1a3300] bg-transparent hover:bg-[#ffe95c]/25 text-xs font-mono font-medium text-[#1a3300] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Daftar Soal</span>
          </Link>
          <span className="text-xs font-mono text-[#b6b6b6]">/</span>
          <span className="text-xs font-mono text-[#1a3300]/70 truncate max-w-[200px] sm:max-w-xs">
            {moduleTitle}
          </span>
        </div>

        {/* Center/Right: Stepper & Prev/Next Controls */}
        <div className="flex items-center gap-3 self-end sm:self-auto">
          {/* Progress Indicator */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-[#1a3300] bg-[#fcfaf5] border border-[#b6b6b6] px-2.5 py-1 rounded-[6px]">
              Tantangan <strong>{currentIndex}</strong> / {totalProblems}
            </span>
            {(isAlreadyDone || isDoneNow) && (
              <span className="inline-flex items-center gap-1 text-xs font-mono font-medium text-[#1a3300] bg-[#d5f5c2] px-2.5 py-1 rounded-[6px] border border-[#1a3300]/25">
                <CheckCircle2 className="w-3.5 h-3.5" /> Accepted
              </span>
            )}
          </div>

          {/* Stepper Buttons */}
          <div className="flex items-center gap-1.5">
            {prevSoalId ? (
              <Link
                href={`/course/java/${moduleSlug}/auto-judge/${prevSoalId}`}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border border-[#1a3300] bg-transparent hover:bg-[#ffe95c]/20 text-xs font-mono text-[#1a3300] transition-colors"
                title="Soal Sebelumnya"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sebelumnya</span>
              </Link>
            ) : (
              <button
                disabled
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border border-[#b6b6b6]/40 bg-[#f1f1f1]/50 text-xs font-mono text-[#b6b6b6] cursor-not-allowed"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sebelumnya</span>
              </button>
            )}

            {nextSoalId ? (
              <Link
                href={`/course/java/${moduleSlug}/auto-judge/${nextSoalId}`}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[6px] bg-[#1a3300] text-[#fcfaf5] text-xs font-mono font-medium hover:bg-[#1a3300]/90 transition-colors shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]"
              >
                <span>Berikutnya</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <Link
                href={`/course/java/${moduleSlug}/auto-judge`}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[6px] bg-[#d5f5c2] text-[#1a3300] border border-[#1a3300] text-xs font-mono font-medium hover:bg-[#d5f5c2]/80 transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Selesai</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main Coding Exercise Component */}
      <CodingExerciseComponent
        problem={problem}
        onSuccess={handleSuccess}
        onBackToTheory={() => router.push(`/course/java/${moduleSlug}/auto-judge`)}
      />
    </div>
  );
}

"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Circle,
  ArrowRight,
  Filter,
  Terminal,
  Search,
  Check,
  Zap,
} from "lucide-react";
import { AutoJudgeListItem } from "@/lib/services/exerciseService";
import { useProgress } from "@/lib/context/ProgressContext";
import { ExerciseDifficulty } from "@/lib/types";

interface AutoJudgeListViewProps {
  moduleSlug: string;
  moduleTitle: string;
  initialProblems: AutoJudgeListItem[];
  stats: {
    total: number;
    completed: number;
    totalXp: number;
    earnedXp: number;
  };
}

export function AutoJudgeListView({
  moduleSlug,
  moduleTitle,
  initialProblems,
  stats: initialStats,
}: AutoJudgeListViewProps) {
  const { progress } = useProgress();

  const problems = useMemo(() => {
    return initialProblems.map((item) => {
      const isDone = progress.completedExerciseIds.includes(item.id);
      return {
        ...item,
        status: isDone ? "selesai" : item.status,
      };
    });
  }, [initialProblems, progress.completedExerciseIds]);

  const stats = useMemo(() => {
    const completedCount = problems.filter((p) => p.status === "selesai").length;
    const earnedXp = problems
      .filter((p) => p.status === "selesai")
      .reduce((sum, p) => sum + p.xpReward, 0);
    return {
      total: problems.length,
      completed: completedCount,
      totalXp: initialStats.totalXp,
      earnedXp,
    };
  }, [problems, initialStats.totalXp]);

  const percent = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  const [filterStatus, setFilterStatus] = useState<"all" | "belum" | "selesai">("all");
  const [filterDifficulty, setFilterDifficulty] = useState<"all" | ExerciseDifficulty>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredProblems = useMemo(() => {
    return problems.filter((p) => {
      if (filterStatus === "belum" && p.status === "selesai") return false;
      if (filterStatus === "selesai" && p.status !== "selesai") return false;
      if (filterDifficulty !== "all" && p.tingkatKesulitan !== filterDifficulty) return false;
      if (
        searchQuery &&
        !p.judul.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !p.deskripsi.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [problems, filterStatus, filterDifficulty, searchQuery]);

  const getDifficultyBadge = (diff: ExerciseDifficulty) => {
    switch (diff) {
      case "easy":
        return (
          <span className="px-2.5 py-0.5 text-xs font-mono font-bold rounded-[6px] bg-[#d5f5c2] text-[#1a3300] border border-[#1a3300]/25">
            Easy
          </span>
        );
      case "medium":
        return (
          <span className="px-2.5 py-0.5 text-xs font-mono font-bold rounded-[6px] bg-[#ffe95c] text-[#1a3300] border border-[#1a3300]/25">
            Medium
          </span>
        );
      case "hard":
        return (
          <span className="px-2.5 py-0.5 text-xs font-mono font-bold rounded-[6px] bg-[#f6d0ff] text-[#cb5521] border border-[#cb5521]/30">
            Hard
          </span>
        );
    }
  };

  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-mono text-[#1a3300]/70 mb-4">
        <Link href="/java" className="hover:text-[#1a3300] hover:underline transition-colors">
          Silabus Java
        </Link>
        <span>/</span>
        <Link href={`/course/java/${moduleSlug}`} className="hover:text-[#1a3300] hover:underline transition-colors">
          {moduleTitle}
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#1a3300]">Auto-Judge Coding</span>
      </div>

      {/* Header Banner & Stats (DESIGN.md Tokens) */}
      <div className="bg-[#fcfaf5] border border-[#1a3300] rounded-[12px] p-6 sm:p-8 mb-8 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[6px] bg-[#ffe95c] border border-[#1a3300]/20 text-xs font-mono font-bold text-[#1a3300] mb-3">
              <Terminal className="w-3.5 h-3.5" />
              <span>Auto-Judge Coding Playground</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-bricolage text-[#1a3300] tracking-[0.02em] leading-tight">
              {moduleTitle}: <span className="bg-[#ffe95c] px-1.5 py-0.5 rounded-[3px]">Tantangan</span> Kode
            </h1>
            <p className="text-sm sm:text-base text-[#1a3300]/80 mt-2 max-w-2xl font-sans leading-relaxed">
              Tulis algoritma Java murni, uji langsung terhadap test case publik dan tersembunyi, serta
              dapatkan penilaian instan secara otomatis.
            </p>
          </div>

          {/* Quick Metrics Card */}
          <div className="bg-white border border-[#b6b6b6] rounded-[12px] p-5 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] min-w-[270px]">
            <div className="flex items-center justify-between text-xs font-mono font-bold text-[#1a3300] mb-2">
              <span>Progres Selesai:</span>
              <span>
                {stats.completed} / {stats.total} Soal ({percent}%)
              </span>
            </div>
            <div className="w-full h-2.5 bg-[#f1f1f1] rounded-[9999px] overflow-hidden border border-[#b6b6b6]/60 mb-3">
              <div
                className="h-full bg-[#1a3300] transition-all duration-500 rounded-[9999px]"
                style={{ width: `${percent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs font-mono text-[#1a3300]/80 border-t border-[#b6b6b6]/40 pt-2.5">
              <span className="flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 text-amber-600" />
                XP Terkumpul:
              </span>
              <span className="font-bold text-[#1a3300]">
                {stats.earnedXp} / {stats.totalXp} XP
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-1 bg-[#fcfaf5] p-1 rounded-[8px] border border-[#b6b6b6]">
          <button
            type="button"
            onClick={() => setFilterStatus("all")}
            className={`px-3 py-1.5 text-xs font-mono font-medium rounded-[6px] transition-colors cursor-pointer ${
              filterStatus === "all"
                ? "bg-[#1a3300] text-[#fcfaf5]"
                : "text-[#1a3300]/70 hover:text-[#1a3300]"
            }`}
          >
            Semua ({problems.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterStatus("belum")}
            className={`px-3 py-1.5 text-xs font-mono font-medium rounded-[6px] transition-colors cursor-pointer ${
              filterStatus === "belum"
                ? "bg-[#1a3300] text-[#fcfaf5]"
                : "text-[#1a3300]/70 hover:text-[#1a3300]"
            }`}
          >
            Belum ({problems.filter((p) => p.status !== "selesai").length})
          </button>
          <button
            type="button"
            onClick={() => setFilterStatus("selesai")}
            className={`px-3 py-1.5 text-xs font-mono font-medium rounded-[6px] transition-colors cursor-pointer ${
              filterStatus === "selesai"
                ? "bg-[#1a3300] text-[#fcfaf5]"
                : "text-[#1a3300]/70 hover:text-[#1a3300]"
            }`}
          >
            Selesai ({stats.completed})
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <select
              value={filterDifficulty}
              onChange={(e) => setFilterDifficulty(e.target.value as "all" | ExerciseDifficulty)}
              className="appearance-none bg-white border border-[#b6b6b6] rounded-[6px] px-3 py-1.5 pr-8 text-xs font-mono font-medium text-[#1a3300] focus:outline-none focus:border-[#1a3300] cursor-pointer"
            >
              <option value="all">Semua Tingkat</option>
              <option value="easy">Easy (Mudah)</option>
              <option value="medium">Medium (Menengah)</option>
              <option value="hard">Hard (Sulit)</option>
            </select>
            <Filter className="w-3.5 h-3.5 text-[#1a3300]/50 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="relative flex-1 sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#1a3300]/40 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul soal..."
              className="w-full pl-9 pr-3 py-1.5 bg-white border border-[#b6b6b6] rounded-[6px] text-xs font-mono text-[#1a3300] placeholder:text-[#1a3300]/40 focus:outline-none focus:border-[#1a3300]"
            />
          </div>
        </div>
      </div>

      {/* List of Problems (Sticky-note feeling Cards) */}
      <div className="space-y-3">
        {filteredProblems.length === 0 ? (
          <div className="p-12 text-center bg-[#fcfaf5] border border-[#b6b6b6] rounded-[12px]">
            <p className="text-sm font-mono text-[#1a3300]/60">
              Tidak ada soal auto-judge yang sesuai dengan filter atau kata kunci.
            </p>
          </div>
        ) : (
          filteredProblems.map((prob, index) => {
            const isDone = prob.status === "selesai";

            return (
              <Link
                key={prob.id}
                href={`/course/java/${moduleSlug}/auto-judge/${prob.id}`}
                className="group block p-4 sm:p-5 bg-[#fcfaf5] border border-[#b6b6b6] hover:border-[#1a3300] rounded-[12px] transition-all hover:bg-white shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="mt-0.5 shrink-0">
                      {isDone ? (
                        <div className="w-6 h-6 rounded-full bg-[#d5f5c2] border border-[#1a3300] flex items-center justify-center text-[#1a3300]">
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        </div>
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-white border border-[#b6b6b6] flex items-center justify-center text-xs font-mono text-[#1a3300]/50 font-bold">
                          {index + 1}
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="font-bricolage text-base sm:text-lg font-bold text-[#1a3300] group-hover:underline">
                          {prob.judul}
                        </span>
                        {getDifficultyBadge(prob.tingkatKesulitan)}
                      </div>
                      <p className="text-xs sm:text-sm text-[#1a3300]/70 font-sans line-clamp-1">
                        {prob.deskripsi}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 self-end sm:self-auto shrink-0">
                    <span className="text-xs font-mono font-bold text-[#cb5521] bg-white px-2.5 py-1 rounded-[6px] border border-[#cb5521]/30">
                      +{prob.xpReward} XP
                    </span>

                    <span className="inline-flex items-center gap-1 text-xs font-mono font-medium text-[#1a3300] group-hover:translate-x-0.5 transition-transform">
                      <span>Buka Soal</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}

"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  User,
  Mail,
  CheckCircle2,
  Loader2,
  Sparkles,
  Terminal,
  Zap,
  BookOpen,
  Code2,
  Check,
  Lock,
  Flag,
  Trophy,
  Layers,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  useProgress,
  calculateLevelInfo,
  LEVELS,
} from "@/lib/context/ProgressContext";
import { useRequireAuth } from "@/lib/hooks/useRequireAuth";
import { JAVA_COURSE_DATA } from "@/lib/data/javaCourseData";

const sectionHeaderBase =
  "flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#b6b6b6] pb-3 mb-6";
const microLabel =
  "text-[11px] font-mono font-bold uppercase tracking-wider text-[#1a3300]/60";

export default function ProfilePage() {
  useRequireAuth();
  const { progress, loginUser, overallProgressPercent } = useProgress();

  const [displayName, setDisplayName] = useState(progress.displayName || "");
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  // Sync initial state if progress context finishes loading
  useEffect(() => {
    if (progress.displayName && progress.displayName !== "Tamu (Belum Login)") {
      setDisplayName(progress.displayName);
    }
  }, [progress.displayName]);

  // Fetch verified session email from server
  useEffect(() => {
    async function fetchSessionInfo() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (data?.user?.email) {
            setUserEmail(data.user.email);
          }
        }
      } catch {
        // session silent fallback
      }
    }
    fetchSessionInfo();
  }, []);

  const levelInfo = calculateLevelInfo(progress.totalXp);
  const initialLetter = (
    displayName.trim()[0] || progress.displayName[0] || "U"
  ).toUpperCase();

  const totalCourseLessons = useMemo(() => {
    return JAVA_COURSE_DATA.modules.reduce((sum, m) => sum + m.lessons.length, 0);
  }, []);

  const totalCourseExercises = useMemo(() => {
    return JAVA_COURSE_DATA.modules.reduce(
      (sum, m) =>
        sum +
        m.lessons.reduce((ls, l) => {
          const dndArray = l.dragDropExercises?.length ?? 0;
          const dndSingle = l.dragDropExercise ? 1 : 0;
          const coding = l.codingProblem ? 1 : 0;
          return ls + dndArray + dndSingle + coding;
        }, 0),
      0
    );
  }, []);

  const totalCompletedLessons = progress.completedLessonIds.length;
  const totalCompletedExercises = progress.completedExerciseIds.length;
  const xpToNextLevel = Math.max(0, levelInfo.nextLevelXp - progress.totalXp);

  const stats = useMemo(
    () => [
      {
        id: "xp",
        label: "Total XP Diperoleh",
        value: progress.totalXp.toLocaleString("id-ID"),
        suffix: "XP",
        icon: Zap,
        chip: "bg-[#ffe95c]",
      },
      {
        id: "level",
        label: "Peringkat Level",
        value: `Lv. ${levelInfo.level}`,
        suffix: levelInfo.title,
        icon: Sparkles,
        chip: "bg-[#d5f5c2]",
      },
      {
        id: "lessons",
        label: "Materi Selesai",
        value: `${totalCompletedLessons}`,
        suffix: `/ ${totalCourseLessons} materi`,
        icon: BookOpen,
        chip: "bg-[#a8e5e5]",
      },
      {
        id: "exercises",
        label: "Latihan Selesai",
        value: `${totalCompletedExercises}`,
        suffix: `/ ${totalCourseExercises} latihan`,
        icon: Code2,
        chip: "bg-[#f6d0ff]",
      },
    ],
    [
      progress.totalXp,
      levelInfo.level,
      levelInfo.title,
      totalCompletedLessons,
      totalCourseLessons,
      totalCompletedExercises,
      totalCourseExercises,
    ]
  );

  const achievements = useMemo(
    () => [
      {
        id: "first_step",
        title: "Langkah Pertama",
        desc: "Selesaikan materi pertama kurikulum Java.",
        icon: Flag,
        accent: "bg-[#d5f5c2]",
        unlocked: totalCompletedLessons >= 1,
      },
      {
        id: "xp_hunter",
        title: "Pemburu XP",
        desc: "Kumpulkan minimal 100 XP dari latihan.",
        icon: Zap,
        accent: "bg-[#ffe95c]",
        unlocked: progress.totalXp >= 100,
      },
      {
        id: "diligent",
        title: "Rajin Belajar",
        desc: "Tuntaskan 5 materi tanpa putus nyambung.",
        icon: BookOpen,
        accent: "bg-[#a8e5e5]",
        unlocked: totalCompletedLessons >= 5,
      },
      {
        id: "code_runner",
        title: "Code Runner",
        desc: "Selesaikan 10 latihan coding & puzzle.",
        icon: Code2,
        accent: "bg-[#f6d0ff]",
        unlocked: totalCompletedExercises >= 10,
      },
      {
        id: "oop_pioneer",
        title: "OOP Pioneer",
        desc: "Capai Level 4 OOP Architect.",
        icon: Layers,
        accent: "bg-[#cb5521]/15",
        unlocked: levelInfo.level >= 4,
      },
      {
        id: "curriculum_master",
        title: "Kurikulum Tuntas",
        desc: "Selesaikan seluruh materi kurikulum Java.",
        icon: Trophy,
        accent: "bg-[#ffe95c]",
        unlocked: totalCompletedLessons >= totalCourseLessons,
      },
    ],
    [totalCompletedLessons, totalCourseLessons, totalCompletedExercises, progress.totalXp, levelInfo.level]
  );

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim() || isSaving) return;

    setIsSaving(true);
    setSaveSuccess(false);

    try {
      // 1. Update local context state (identity fields only)
      const keptCampus =
        progress.campus && progress.campus !== "-" ? progress.campus : "Teknik Informatika";
      loginUser(displayName.trim(), keptCampus, progress.userId);

      // 2. Persist to PostgreSQL database
      const res = await fetch("/api/user/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: displayName.trim(),
          campus: keptCampus,
          totalXp: progress.totalXp,
          level: progress.level,
        }),
      });

      if (res.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3500);
      }
    } catch (err) {
      console.error("Gagal menyimpan profil:", err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-10 sm:py-16">
      {/* ========================================================================= */}
      {/* PAGE HEADER — eyebrow + Bricolage display headline with highlighter wash */}
      {/* ========================================================================= */}
      <div className="mb-10 border-b border-[#b6b6b6] pb-6">
        <div className="flex items-center gap-2 mb-3">
          <span className="w-2.5 h-2.5 rounded-full bg-[#1a3300]" />
          <span className={microLabel}>Akun &amp; Identitas Siswa</span>
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-[#ffe95c] rounded-[6px] text-[11px] font-mono font-medium text-[#1a3300] ml-1">
            <Terminal className="w-3 h-3" />
            <span>Profil Siswa</span>
          </span>
        </div>

        <h1 className="font-bricolage text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#1a3300] tracking-[0.04em] leading-none">
          Profil{" "}
          <span className="bg-[#ffe95c] px-2 py-0.5 rounded-[4px] tracking-[0.04em]">
            Belajar
          </span>{" "}
          Nyekrip
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#1a3300]/80 font-sans max-w-2xl leading-relaxed">
          Nama dan email terhubung kamu — plus statistik belajar serta capaian XP
          dari kurikulum Java.
        </p>
      </div>

      <div className="space-y-8">
        {/* ===================================================================== */}
        {/* CARD 1 — IDENTITAS & KONTAK: hanya nama + email terhubung            */}
        {/* ===================================================================== */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="bg-[#fcfaf5] border border-[#1a3300] rounded-[12px] p-6 sm:p-8 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]"
        >
          <div className={sectionHeaderBase}>
            <div>
              <div className={`${microLabel} mb-1`}>Identitas &amp; Kontak</div>
              <h3 className="font-bricolage text-2xl font-bold text-[#1a3300]">
                Kartu Pelajar
              </h3>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#d5f5c2] border border-[#1a3300]/25 rounded-[9999px] text-xs font-mono font-medium text-[#1a3300] self-start sm:self-auto">
              <span className="w-2 h-2 rounded-full bg-[#1a3300]" />
              Akun Aktif
            </span>
          </div>

          {/* Identity banner — nama & email terhubung saja */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 mb-6 border-b border-[#f1f1f1]">
            <div className="flex items-center gap-4 sm:gap-5 min-w-0">
              <div className="relative shrink-0">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-[12px] bg-[#1a3300] text-[#ffe95c] flex items-center justify-center font-mono font-black text-2xl sm:text-3xl border border-[#1a3300] select-none">
                  {initialLetter}
                </div>
                <div
                  className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#d5f5c2] border border-[#1a3300] flex items-center justify-center text-[#1a3300]"
                  title="Terverifikasi & Aktif"
                >
                  <Check className="w-3 h-3 stroke-[3]" />
                </div>
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <span className={microLabel}>Nama Siswa</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#ffe95c] rounded-[6px] text-[11px] font-mono font-bold text-[#1a3300]">
                    <Sparkles className="w-3 h-3" />
                    Level {levelInfo.level}
                  </span>
                </div>
                <h2 className="font-bricolage text-2xl sm:text-3xl font-extrabold text-[#1a3300] leading-tight tracking-[0.03em] truncate">
                  {displayName.trim() || "Nama Pelajar"}
                </h2>
                <p className="mt-1 text-sm font-sans text-[#1a3300]/75">
                  {levelInfo.title} • Kurikulum Java Nyekrip
                </p>
              </div>
            </div>

            {/* Email terhubung — read-only Google OAuth */}
            <div className="lg:text-right shrink-0">
              <div className={`${microLabel} mb-1.5`}>Email Terhubung</div>
              <div className="flex lg:justify-end items-center gap-2 text-sm font-sans text-[#1a3300] break-all">
                <Mail className="w-4 h-4 text-[#1a3300]/50 shrink-0" />
                <span className="font-medium">
                  {userEmail || "Belum ada email terhubung"}
                </span>
              </div>
            </div>
          </div>

          {/* Save Success Alert */}
          <AnimatePresence>
            {saveSuccess && (
              <motion.div
                initial={{ opacity: 0, y: -6, height: 0 }}
                animate={{ opacity: 1, y: 0, height: "auto" }}
                exit={{ opacity: 0, y: -6, height: 0 }}
                transition={{ duration: 0.2 }}
                className="mb-6 p-4 bg-[#d5f5c2] border border-[#1a3300] rounded-[6px] flex items-center gap-3 text-sm font-sans text-[#1a3300] overflow-hidden"
              >
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="font-bold">Perubahan nama berhasil disimpan!</div>
                  <div className="text-xs text-[#1a3300]/80 mt-0.5 font-mono">
                    Identitas kamu telah disinkronkan ke cloud database.
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Edit form — hanya nama yang bisa diubah */}
          <form onSubmit={handleSaveProfile} className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="display-name"
                  className="text-xs font-mono font-medium text-[#1a3300]"
                >
                  Nama Tampilan / Siswa
                </label>
                <span className="text-[11px] font-mono text-[#1a3300]/50">
                  {displayName.length}/50
                </span>
              </div>
              <div className="relative">
                <User className="w-4 h-4 text-[#1a3300]/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="display-name"
                  type="text"
                  required
                  maxLength={50}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Masukkan nama tampilan Anda"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#fcfaf5] border border-[#b6b6b6] rounded-[6px] text-sm font-sans text-[#1a3300] placeholder:text-[#1a3300]/40 focus:outline-none focus:bg-white focus:border-[#1a3300] transition-colors"
                />
              </div>
              <p className="mt-1.5 text-[11px] font-mono text-[#1a3300]/60">
                Nama yang akan tercantum pada sertifikat kelulusan &amp; papan skor.
              </p>
            </div>

            <div className="pt-6 border-t border-[#f1f1f1] flex items-center justify-start">
              <button
                type="submit"
                disabled={isSaving || !displayName.trim()}
                className="px-6 py-3 bg-[#1a3300] text-[#fcfaf5] hover:bg-[#1a3300]/90 disabled:opacity-50 text-sm font-sans font-medium rounded-[6px] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] disabled:cursor-not-allowed"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#ffe95c]" />
                    <span>Menyimpan ke Cloud...</span>
                  </>
                ) : (
                  <span>→ Simpan Perubahan</span>
                )}
              </button>
            </div>
          </form>
        </motion.section>

        {/* ===================================================================== */}
        {/* CARD 2 — STATISTIK BELAJAR: panel XP gelap + grid statistik          */}
        {/* ===================================================================== */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.06, ease: "easeOut" }}
          className="bg-[#fcfaf5] border border-[#1a3300] rounded-[12px] p-6 sm:p-8 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]"
        >
          <div className={sectionHeaderBase}>
            <div>
              <div className={`${microLabel} mb-1`}>Ikhtisar Belajar</div>
              <h3 className="font-bricolage text-2xl font-bold text-[#1a3300]">
                Statistik Belajar
              </h3>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-[#1a3300] bg-[#ffe95c] border border-[#1a3300]/20 px-3 py-1.5 rounded-[6px] self-start sm:self-auto">
              <span>Kurikulum Java:</span>
              <span className="font-bold">{overallProgressPercent}% Tuntas</span>
            </div>
          </div>

          {/* Forest Ink XP hero panel */}
          <div className="rounded-[12px] bg-[#1a3300] text-[#fcfaf5] p-6 sm:p-7 border border-[#1a3300]">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
              <div>
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#ffe95c]/80 mb-2">
                  Level Saat Ini
                </div>
                <div className="font-bricolage text-3xl sm:text-4xl font-extrabold text-[#ffe95c] tracking-[0.04em] leading-none">
                  {levelInfo.title}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#fcfaf5]/60">
                  Peringkat
                </div>
                <div className="font-mono text-2xl font-bold text-[#fcfaf5] leading-tight">
                  0{levelInfo.level}
                </div>
              </div>
            </div>

            <div className="w-full h-3 bg-[#fcfaf5]/15 border border-[#fcfaf5]/25 rounded-[9999px] overflow-hidden p-0.5">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${levelInfo.progressPercent}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="h-full bg-[#ffe95c] rounded-[9999px]"
              />
            </div>

            <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-[12px] font-mono">
              <span className="text-[#fcfaf5]/85">
                <strong className="text-[#ffe95c]">
                  {progress.totalXp.toLocaleString("id-ID")} XP
                </strong>{" "}
                terkumpul
              </span>
              <span className="text-[#fcfaf5]/70">
                {levelInfo.progressPercent}% menuju Level{" "}
                {Math.min(levelInfo.level + 1, LEVELS.length)} •{" "}
                <span className="text-[#fcfaf5]">{xpToNextLevel} XP lagi</span>
              </span>
            </div>
          </div>

          {/* Stat grid — cream cards + pastel icon chips */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((stat, i) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.1 + i * 0.05 }}
                  className="bg-white border border-[#1a3300] rounded-[12px] p-5 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]"
                >
                  <div
                    className={`w-10 h-10 rounded-[8px] ${stat.chip} border border-[#1a3300] flex items-center justify-center mb-4`}
                  >
                    <Icon className="w-5 h-5 text-[#1a3300]" />
                  </div>
                  <div className={`${microLabel} mb-1.5`}>{stat.label}</div>
                  <div className="font-bricolage text-2xl font-extrabold text-[#1a3300] tracking-[0.02em] leading-none">
                    {stat.value}
                  </div>
                  <div className="mt-1.5 text-[11px] font-mono text-[#1a3300]/60 truncate">
                    {stat.suffix}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.section>

        {/* ===================================================================== */}
        {/* CARD 3 — CAPAIAN XP: tangga level + galeri lencana                    */}
        {/* ===================================================================== */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.12, ease: "easeOut" }}
          className="bg-[#fcfaf5] border border-[#1a3300] rounded-[12px] p-6 sm:p-8 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]"
        >
          <div className={sectionHeaderBase}>
            <div>
              <div className={`${microLabel} mb-1`}>Milestone XP</div>
              <h3 className="font-bricolage text-2xl font-bold text-[#1a3300]">
                Capaian XP
              </h3>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-[#1a3300] bg-[#d5f5c2] border border-[#1a3300]/20 px-3 py-1.5 rounded-[6px] self-start sm:self-auto">
              <Trophy className="w-3.5 h-3.5" />
              <span className="font-bold">
                {unlockedCount}/{achievements.length} Lencana Terbuka
              </span>
            </div>
          </div>

          {/* Tangga level XP */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 mb-8">
            {LEVELS.map((lvl, i) => {
              const reached = progress.totalXp >= lvl.minXp;
              const isCurrent = lvl.level === levelInfo.level;
              return (
                <motion.div
                  key={lvl.level}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: 0.15 + i * 0.04 }}
                  className={`relative rounded-[12px] border p-3.5 text-center ${
                    isCurrent
                      ? "bg-[#ffe95c] border-[#1a3300] shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]"
                      : reached
                      ? "bg-white border-[#1a3300]"
                      : "bg-[#f1f1f1]/60 border-[#b6b6b6]"
                  }`}
                >
                  <div
                    className={`mx-auto w-8 h-8 rounded-full flex items-center justify-center mb-2 text-[13px] font-mono font-bold ${
                      isCurrent
                        ? "bg-[#1a3300] text-[#ffe95c]"
                        : reached
                        ? "bg-[#1a3300] text-[#fcfaf5]"
                        : "bg-[#b6b6b6]/40 text-[#1a3300]/50"
                    }`}
                  >
                    {reached ? <Check className="w-4 h-4 stroke-[3]" /> : lvl.level}
                  </div>
                  <div
                    className={`text-[11px] font-mono font-bold leading-tight ${
                      reached ? "text-[#1a3300]" : "text-[#1a3300]/45"
                    }`}
                  >
                    {lvl.title}
                  </div>
                  <div
                    className={`mt-1 text-[10px] font-mono ${
                      reached ? "text-[#1a3300]/70" : "text-[#1a3300]/40"
                    }`}
                  >
                    {lvl.minXp} XP
                  </div>
                  {isCurrent && (
                    <div className="absolute -top-2 left-1/2 -translate-x-1/2 px-1.5 py-0.5 bg-[#1a3300] rounded-[4px] text-[9px] font-mono font-bold uppercase tracking-wider text-[#ffe95c]">
                      Kamu
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>

          {/* Galeri lencana capaian */}
          <div className="flex items-center justify-between border-b border-[#f1f1f1] pb-2 mb-4">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#1a3300]/70">
              Lencana Prestasi
            </div>
            <div className="text-[11px] font-mono text-[#1a3300]/55">
              Terbuka {unlockedCount} dari {achievements.length}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {achievements.map((badge, i) => {
              const Icon = badge.icon;
              return (
                <motion.div
                  key={badge.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: 0.2 + i * 0.04 }}
                  className={`relative rounded-[12px] border p-5 flex gap-4 ${
                    badge.unlocked
                      ? "bg-white border-[#1a3300] shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]"
                      : "bg-[#f1f1f1]/50 border-[#b6b6b6] opacity-75"
                  }`}
                >
                  <div
                    className={`w-11 h-11 rounded-[8px] ${badge.accent} border border-[#1a3300] flex items-center justify-center shrink-0 ${
                      badge.unlocked ? "" : "grayscale"
                    }`}
                  >
                    {badge.unlocked ? (
                      <Icon className="w-5 h-5 text-[#1a3300]" />
                    ) : (
                      <Lock className="w-4 h-4 text-[#1a3300]/60" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-sans text-sm font-bold text-[#1a3300]">
                        {badge.title}
                      </span>
                      {badge.unlocked ? (
                        <span className="px-1.5 py-0.5 bg-[#d5f5c2] border border-[#1a3300]/30 rounded-[4px] text-[10px] font-mono font-bold uppercase tracking-wider text-[#1a3300]">
                          Terbuka
                        </span>
                      ) : (
                        <span className="px-1.5 py-0.5 bg-[#f1f1f1] border border-[#b6b6b6] rounded-[4px] text-[10px] font-mono font-bold uppercase tracking-wider text-[#1a3300]/55">
                          Terkunci
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs font-sans text-[#1a3300]/70 leading-relaxed">
                      {badge.desc}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.section>
      </div>
    </div>
  );
}

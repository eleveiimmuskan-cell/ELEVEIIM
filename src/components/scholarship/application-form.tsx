"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CONTACT_PHONE } from "@/data/site";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { GlassCard } from "@/components/common/glass-card";
import { ScholarshipDeadlineBanner } from "@/components/scholarship/deadline-banner";
import { SCHOLARSHIP_APPLY_SECTION_ID } from "@/data/scholarship";
import { SCHOLARSHIP_TERMS_PATH } from "@/data/scholarship-terms";
import {
  useScholarshipApplicationsOpen,
  useScholarshipSettings,
} from "@/hooks/use-scholarship-deadline";
import { cn } from "@/lib/utils";
import type { ApiCourse } from "@/types/api-course";
import {
  ApiError,
  submitScholarshipApplication,
} from "@/services/scholarship-apply.service";

function indiaPhoneDigits(value: string) {
  const trimmed = value.trim();
  let digits = trimmed.replace(/\D/g, "");
  const hasCountryCode = trimmed.startsWith("+91") || trimmed.startsWith("91 ");
  if (hasCountryCode && digits.startsWith("91")) digits = digits.slice(2);
  else if (digits.startsWith("91") && digits.length > 10) digits = digits.slice(2);
  return digits.slice(0, 10);
}

interface CourseOption {
  id: string;
  title: string;
}

export function ScholarshipApplicationForm({
  showDeadlineBanner = false,
}: {
  showDeadlineBanner?: boolean;
} = {}) {
  const applicationsOpen = useScholarshipApplicationsOpen();
  const settings = useScholarshipSettings();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [courseId, setCourseId] = useState("");
  const [message, setMessage] = useState("");
  const [formLoadedAt] = useState(() => Date.now());
  const [hp, setHp] = useState("");
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [coursesError, setCoursesError] = useState<string | null>(null);
  const [courseMenuOpen, setCourseMenuOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const coursePickerRef = useRef<HTMLDivElement>(null);

  const selectedCourse = useMemo(
    () => courses.find((course) => course.id === courseId) ?? null,
    [courses, courseId]
  );

  useEffect(() => {
    if (window.location.hash !== `#${SCHOLARSHIP_APPLY_SECTION_ID}`) return;

    const timer = window.setTimeout(() => {
      document
        .getElementById(SCHOLARSHIP_APPLY_SECTION_ID)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      setCoursesLoading(true);
      setCoursesError(null);
      try {
        const res = await fetch("/api/courses", { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const data = (await res.json()) as ApiCourse[];
        if (cancelled) return;

        const options = (Array.isArray(data) ? data : [])
          .filter((c) => c?.id && c?.title)
          .map((c) => ({
            id: c.id,
            title: c.title,
          }))
          .sort((a, b) => a.title.localeCompare(b.title));
        setCourses(options);
      } catch {
        if (!cancelled) {
          setCourses([]);
          setCoursesError("Could not load courses. Please refresh and try again.");
        }
      } finally {
        if (!cancelled) setCoursesLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!courseMenuOpen) return;

    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (!target || !coursePickerRef.current?.contains(target)) {
        setCourseMenuOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCourseMenuOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [courseMenuOpen]);

  const selectCourse = (course: CourseOption) => {
    setCourseId(course.id);
    setCourseMenuOpen(false);
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!applicationsOpen) return;

    setError(null);
    setSuccess(null);
    setSubmitting(true);

    try {
      if (name.trim().length < 2) {
        throw new Error("Please enter your full name.");
      }
      if (phone.trim().length < 7) {
        throw new Error("Please enter a valid phone number.");
      }
      if (message.trim().length < 5) {
        throw new Error(
          "Please tell us a bit more about why you need a scholarship."
        );
      }
      if (!courseId) {
        throw new Error("Please select a preferred course.");
      }

      const chosen = courses.find((course) => course.id === courseId);
      if (!chosen) {
        throw new Error("Please select a preferred course.");
      }

      const result = await submitScholarshipApplication({
        name,
        email,
        phone: phone ? `+91 ${phone}` : phone,
        courseId,
        message,
        hp,
        formLoadedAt,
      });
      setSuccess(result.message);
      setName("");
      setEmail("");
      setPhone("");
      setCourseId("");
      setMessage("");
      setHp("");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const formDisabled = !applicationsOpen || submitting;
  const coursePickerDisabled =
    formDisabled || coursesLoading || courses.length === 0;

  const coursePlaceholder = coursesLoading
    ? "Loading courses…"
    : courses.length === 0
      ? "No courses available"
      : "Select a course";

  const fieldClass =
    "h-11 rounded-xl px-3.5 py-2.5 text-sm sm:h-12 sm:px-4";
  const labelClass = "mb-2 block text-sm font-medium";

  return (
    <GlassCard
      id={SCHOLARSHIP_APPLY_SECTION_ID}
      hover={false}
      className="scroll-mt-28 bg-white p-5 sm:p-7 lg:p-8"
    >
      {showDeadlineBanner ? <ScholarshipDeadlineBanner /> : null}
      <h3 className="text-xl font-bold text-foreground">Apply for Scholarship</h3>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        {applicationsOpen
          ? "Fill out the form below. Our team will contact you within 24 hours."
          : settings.closedMessage}
      </p>
      <form className="relative mt-6 space-y-5 sm:mt-8" onSubmit={onSubmit} noValidate>
        <div
          aria-hidden
          className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
        >
          <label htmlFor="scholarship_hp">Company</label>
          <input
            id="scholarship_hp"
            type="text"
            name="scholarship_hp"
            value={hp}
            onChange={(e) => setHp(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            data-lpignore="true"
            data-1p-ignore="true"
            data-bwignore="true"
            data-form-type="other"
          />
        </div>

        <fieldset disabled={formDisabled} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
            <div>
              <label htmlFor="name" className={labelClass}>
                Full Name
              </label>
              <Input
                id="name"
                name="name"
                placeholder="Your name"
                required
                className={fieldClass}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="email" className={labelClass}>
                Email
              </label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="you@email.com"
                required
                className={fieldClass}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
            <div>
              <label htmlFor="phone" className={labelClass}>
                Phone
              </label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                placeholder={CONTACT_PHONE.display}
                required
                className={fieldClass}
                value={phone ? `+91 ${phone}` : "+91 "}
                onChange={(e) => setPhone(indiaPhoneDigits(e.target.value))}
              />
            </div>
            <div ref={coursePickerRef} className="relative">
              <label htmlFor="course-trigger" className={labelClass}>
                Preferred Course
              </label>
              <input type="hidden" name="courseId" value={courseId} required/>
              <button
                id="course-trigger"
                type="button"
                aria-haspopup="listbox"
                aria-expanded={courseMenuOpen}
                aria-controls="course-listbox"
                disabled={coursePickerDisabled}
                onClick={() => setCourseMenuOpen((open) => !open)}
                className={cn(
                  "flex w-full min-w-0 items-center justify-between gap-2 border border-input bg-transparent text-left outline-none transition-colors",
                  fieldClass,
                  "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
                  "disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50",
                  "dark:bg-input/30"
                )}
              >
                <span
                  className={cn(
                    "truncate",
                    selectedCourse
                      ? "text-foreground"
                      : "text-muted-foreground"
                  )}
                >
                  {selectedCourse?.title ?? coursePlaceholder}
                </span>
                <ChevronDown
                  className={cn(
                    "size-4 shrink-0 text-muted-foreground transition-transform",
                    courseMenuOpen && "rotate-180"
                  )}
                  aria-hidden
                />
              </button>

              {courseMenuOpen && !coursePickerDisabled ? (
                <ul
                  id="course-listbox"
                  role="listbox"
                  aria-labelledby="course-trigger"
                  className="absolute z-20 mt-1.5 max-h-60 w-full overflow-auto rounded-xl border border-border bg-white py-1.5 shadow-lg dark:bg-slate-950"
                >
                  {courses.map((course) => {
                    const isSelected = course.id === courseId;
                    return (
                      <li
                        key={course.id}
                        role="option"
                        aria-selected={isSelected}
                      >
                        <button
                          type="button"
                          className={cn(
                            "w-full px-3.5 py-2.5 text-left text-sm transition-colors hover:bg-brand/10 hover:text-brand sm:px-4",
                            isSelected && "bg-brand/5 font-medium text-brand"
                          )}
                          onClick={() => selectCourse(course)}
                        >
                          {course.title}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : null}

              {coursesError && (
                <p className="mt-1.5 text-xs text-red-600">{coursesError}</p>
              )}
            </div>
          </div>
          <div>
            <label htmlFor="message" className={labelClass}>
              Why are you applying for this scholarship?
            </label>
            <Textarea
              id="message"
              name="message"
              placeholder="Tell us about your background and goals..."
              rows={4}
              required
              className="min-h-32 rounded-xl px-3.5 py-3 text-sm sm:min-h-36 sm:px-4"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          {success && (
            <p
              className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
              role="status"
            >
              {success}
            </p>
          )}
          {error && (
            <p
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              role="alert"
            >
              {error}
            </p>
          )}

          <Button
            type="submit"
            disabled={
              !applicationsOpen ||
              submitting ||
              coursesLoading ||
              courses.length === 0
            }
            className="h-11 w-full rounded-xl bg-brand-accent text-sm hover:bg-brand-accent/90 disabled:cursor-not-allowed disabled:opacity-60 sm:h-12"
          >
            {!applicationsOpen
              ? "Applications Closed"
              : submitting
                ? "Submitting…"
                : "Submit Application"}
          </Button>
        </fieldset>
      </form>
{/* 
      <p className="mt-5 text-center text-sm">
        <Link
          href={SCHOLARSHIP_TERMS_PATH}
          className="font-medium text-[#2563EB] underline-offset-4 transition-colors hover:underline dark:text-blue-400"
        >
          T & C
        </Link>
      </p> */}
    </GlassCard>
  );
}

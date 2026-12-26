import Image from "next/image";
import Link from "next/link";
import { Brand } from "@/components/brand";
import { EnquireLink } from "@/components/enquire-link";
import { EnquiryForm } from "@/components/enquiry-form";
import { Icon, type IconName } from "@/components/icons";
import { business } from "@/lib/business";
import { isDemoMode } from "@/lib/env";
import { formatPaise } from "@/lib/money";
import { createPublicClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const sections = [
  { href: "#course", label: "Course" },
  { href: "#services", label: "Services" },
  { href: "#about", label: "About us" },
  { href: "#contact", label: "Contact" },
];

const coursePhoto = { src: "/brand/service-quantity-surveying.webp", position: "72% 85%" };

/** Photos for the services in the database. A new service uses the course photo until it has its own. */
const servicePhotos: Record<string, typeof coursePhoto> = {
  "boq-preparation": { src: "/brand/service-boq-preparation.webp", position: "72% 50%" },
  "claim-settlements": { src: "/brand/service-claim-settlements.webp", position: "76% 40%" },
  "contractual-letters": { src: "/brand/service-contractual-letters.webp", position: "56% 100%" },
};

const audienceIcons: IconName[] = ["training", "consultancy", "fees", "person"];

async function loadContent() {
  try {
    const supabase = createPublicClient();
    const [courses, services] = await Promise.all([
      supabase
        .from("courses")
        .select("id, title, description, duration, syllabus, price_paise")
        .eq("is_published", true)
        .order("title"),
      supabase
        .from("services")
        .select("id, slug, title, description")
        .eq("is_published", true)
        .order("title"),
    ]);
    if (courses.error || services.error) throw new Error("query failed");
    return { courses: courses.data, services: services.data, failed: false };
  } catch {
    console.error("Public content could not be loaded.");
    return { courses: [], services: [], failed: true };
  }
}

export default async function HomePage() {
  const { courses, services, failed } = await loadContent();
  const offerings = [
    ...courses.map((course) => ({
      id: course.id,
      title: course.title,
      text: "Recorded training for civil engineers",
      photo: coursePhoto,
      choice: `course:${course.id}`,
      href: "#course",
      label: `See the ${course.title} course`,
    })),
    ...services.map((service) => ({
      id: service.id,
      title: service.title,
      text: service.description,
      photo: servicePhotos[service.slug] ?? coursePhoto,
      choice: `service:${service.id}`,
      href: "#contact",
      label: `Enquire about ${service.title}`,
    })),
  ];

  return (
    <>
      <header id="top" className="relative z-20 bg-white lg:sticky lg:top-0">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 px-4 pb-1 pt-3 lg:flex-nowrap lg:pb-3">
          <Brand />
          <Link href="/login" className="btn order-2 whitespace-nowrap lg:order-3">
            Admin login
          </Link>
          <nav aria-label="Main" className="order-3 w-full lg:order-2 lg:w-auto">
            <ul className="flex justify-between lg:gap-x-9">
              {sections.map((section) => (
                <li key={section.href}>
                  <a
                    href={section.href}
                    className="inline-flex min-h-11 items-center whitespace-nowrap font-medium transition-colors hover:text-cyan-dark"
                  >
                    {section.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <main>
        <section className="relative isolate overflow-hidden bg-[linear-gradient(115deg,#f4f8fb_0%,#e3f3fc_55%,#cfeaf9_100%)]">
          <div className="mx-auto max-w-6xl px-4 pb-9 pt-10 lg:flex lg:min-h-[35rem] lg:items-center lg:py-12">
            <div className="lg:max-w-[23.5rem] xl:max-w-[27rem]">
              <h1 className="font-serif text-[2.75rem] font-semibold leading-[1.04] tracking-tight sm:text-6xl lg:text-[3.3rem] xl:text-[3.75rem]">
                {business.headline} {business.headlineAccent}
              </h1>
              <p className="mt-5 max-w-[27rem] text-lg leading-relaxed">{business.description}</p>
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                <a href="#contact" className="btn group min-h-13 gap-3 px-7 text-lg">
                  Enquire now
                  <Icon name="arrow" className="size-5 transition-transform group-hover:translate-x-1" />
                </a>
                <a
                  href="#course"
                  className="inline-flex min-h-11 items-center text-lg font-semibold underline decoration-cyan decoration-2 underline-offset-8 hover:decoration-navy"
                >
                  See the course
                </a>
              </div>
            </div>
          </div>
          <div className="relative lg:absolute lg:inset-y-0 lg:left-[max(43%,calc(50%-5.5rem))] lg:right-0 lg:-z-10">
            <div className="absolute inset-0 hidden -translate-x-5 bg-white/80 [clip-path:ellipse(100%_74%_at_100%_50%)] lg:block" />
            <div className="relative aspect-[4/3] w-full [clip-path:ellipse(130%_100%_at_50%_100%)] lg:absolute lg:inset-0 lg:aspect-auto lg:[clip-path:ellipse(100%_74%_at_100%_50%)]">
              <Image
                src={business.banner}
                alt="Highway drawings, a laptop and a safety helmet on an office desk overlooking an arch bridge"
                fill
                preload
                sizes="(min-width: 1024px) 75vw, 135vw"
                className="object-cover object-right"
              />
            </div>
          </div>
        </section>

        {failed && (
          <p role="alert" className="mx-auto mt-8 max-w-6xl px-4 font-semibold text-danger">
            Course and service details could not be loaded. Please refresh the page.
          </p>
        )}

        <section id="services" className="mx-auto max-w-6xl px-4 py-14 lg:py-20">
          <div className="grid gap-8 lg:grid-cols-[18rem_1fr] lg:gap-12">
            <div className="lg:pt-6">
              <h2 className="heading">Training and consultancy services</h2>
              <a href="#contact" className="btn-quiet group mt-6 min-h-12 gap-3 border-navy">
                Ask a question
                <Icon name="arrow" className="size-5 transition-transform group-hover:translate-x-1" />
              </a>
            </div>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
              {offerings.map((item) => (
                <li key={item.id}>
                  <EnquireLink
                    choice={item.choice}
                    href={item.href}
                    label={item.label}
                    className="group block rounded-3xl"
                  >
                    <span className="relative block aspect-[5/7] overflow-hidden rounded-full bg-glacier-pale">
                      <Image
                        src={item.photo.src}
                        alt=""
                        fill
                        sizes="(min-width: 768px) 420px, 100vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        style={{ objectPosition: item.photo.position }}
                      />
                    </span>
                    <h3 className="mt-4 text-center text-lg font-bold leading-tight group-hover:text-cyan-dark">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-center text-[0.95rem] leading-snug text-navy-soft">{item.text}</p>
                  </EnquireLink>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="course">
          {courses.length === 0 && !failed && (
            <p className="mx-auto max-w-6xl px-4 pb-14 text-lg">No courses are open right now.</p>
          )}
          {courses.map((course) => (
            <article key={course.id} className="relative isolate overflow-hidden bg-glacier-pale">
              <div className="relative aspect-[3/2] w-full [clip-path:ellipse(130%_100%_at_50%_0%)] lg:absolute lg:inset-y-0 lg:left-0 lg:-z-10 lg:aspect-auto lg:w-[48%] lg:[clip-path:ellipse(100%_78%_at_0%_50%)]">
                <Image
                  src="/brand/course.webp"
                  alt="Building plans, a chart, a steel ruler and a safety helmet on a desk"
                  fill
                  sizes="(min-width: 1024px) 60vw, 100vw"
                  className="object-cover lg:object-[70%_50%]"
                />
              </div>
              <div className="mx-auto max-w-6xl px-4 py-10 lg:py-16">
                <div className="lg:ml-auto lg:w-[47%]">
                  <p className="font-semibold text-cyan-dark">Recorded training</p>
                  <h2 className="heading mt-1">{course.title}</h2>
                  <p className="mt-4 whitespace-pre-line text-lg leading-relaxed">{course.description}</p>
                  <dl className="mt-6 grid grid-cols-2 gap-x-8">
                    {[
                      ["Format", "Recorded"],
                      ["Duration", course.duration ?? "To be announced"],
                      ["Syllabus", course.syllabus ? "Available" : "Coming soon"],
                      ["Fee", course.price_paise === null ? "To be announced" : formatPaise(course.price_paise)],
                    ].map(([term, value]) => (
                      <div key={term} className="border-t border-navy/20 py-3">
                        <dt className="text-sm text-navy-soft">{term}</dt>
                        <dd className="text-lg font-semibold">{value}</dd>
                      </div>
                    ))}
                  </dl>
                  {course.syllabus && (
                    <>
                      <h3 className="mt-4 font-bold">Syllabus</h3>
                      <p className="mt-2 whitespace-pre-line">{course.syllabus}</p>
                    </>
                  )}
                  <EnquireLink choice={`course:${course.id}`} className="btn group mt-5 min-h-13 gap-3 px-7">
                    Enquire about this course
                    <Icon name="arrow" className="size-5 transition-transform group-hover:translate-x-1" />
                  </EnquireLink>
                </div>
              </div>
            </article>
          ))}
        </section>

        <section className="mx-auto max-w-6xl px-4 py-14 lg:py-16">
          <h2 className="heading">Who the training is for</h2>
          <ul className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
            {business.audience.map((person, index) => (
              <li key={person} className="flex items-center gap-4 lg:block">
                <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-glacier-pale text-cyan lg:size-16">
                  <Icon name={audienceIcons[index % audienceIcons.length]} className="size-7 lg:size-8" />
                </span>
                <p className="text-lg font-semibold leading-snug lg:mt-4">{person}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="about" className="bg-surface">
          <div className="mx-auto max-w-6xl px-4 py-14 lg:py-20">
            <h2 className="heading">Led by experienced engineers</h2>
            <ul className="mt-9 grid gap-10 md:grid-cols-2">
              {business.founders.map((founder) => (
                <li key={founder.title} className="flex items-center gap-5 sm:gap-8">
                  {founder.photo && (
                    <Image
                      src={founder.photo}
                      alt={founder.name ?? founder.title}
                      width={512}
                      height={640}
                      sizes="210px"
                      className="aspect-[4/5] w-32 shrink-0 rounded-[4rem_4rem_1.25rem_1.25rem] bg-white object-cover object-top sm:w-52 sm:rounded-[6.5rem_6.5rem_1.5rem_1.5rem] md:max-lg:w-40 md:max-lg:rounded-[5rem_5rem_1.5rem_1.5rem]"
                    />
                  )}
                  <div className="min-w-0">
                    <h3 className="font-serif text-xl font-semibold leading-tight wrap-anywhere sm:text-2xl lg:text-[1.75rem]">
                      {founder.name ?? founder.title}
                    </h3>
                    {founder.name && <p className="mt-1 text-navy-soft">{founder.title}</p>}
                    <p className="mt-4 border-t border-line pt-4 leading-snug">
                      <strong className="block text-xl font-bold text-cyan-dark">{founder.years}</strong>
                      {founder.experience}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section
          id="contact"
          className="relative isolate overflow-hidden bg-[linear-gradient(115deg,#cfeaf9,#eaf6fd)]"
        >
          <div className="absolute inset-y-0 left-0 -z-10 hidden w-[42%] bg-white/45 [clip-path:ellipse(100%_90%_at_0%_100%)] lg:block" />
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 md:grid-cols-[1fr_1.6fr] md:gap-14 lg:py-20">
            <div>
              <h2 className="heading">Send an enquiry</h2>
              <p className="mt-4 max-w-prose text-lg leading-relaxed">
                Choose a course or service and tell us what you would like to know.
              </p>
            </div>
            <EnquiryForm courses={courses} services={services} demo={isDemoMode()} />
          </div>
        </section>
      </main>

      <footer className="bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6">
          <Brand />
          <p className="text-navy-soft">{business.tagline}</p>
        </div>
      </footer>
    </>
  );
}

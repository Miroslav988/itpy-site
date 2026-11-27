import Link from "next/link";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import ReviewCarousel from "./ReviewCarousel";
import { BookingButton } from "./booking/Booking";
import { Check, Icon, PenUnderline, SectionHead, Sparks } from "./ui";
import { Drawing, Strokes } from "./illustrations";
import FaqList from "./FaqList";
import { aboutFacts, environment, featuredBreakdowns, features, formats, heroFacts, heroFormats, links, pairsNote, steps, teacher, trialLesson } from "./content";
import { getPosts } from "./blog/posts";
import { JsonLd, faqSchema, pageMetadata, personSchema, servicesSchema, websiteSchema } from "./seo";
import { siteOrigin } from "./site";


// The page is prerendered, and the blog block on it comes from posts the running site adds by
// itself (scripts/telegram/sync.mjs): rebuild it in the background at most once an hour.
export const revalidate = 3600;

export const metadata = pageMetadata({
  path: "/",
  title: "Подготовка к ЕГЭ по информатике — Илья Андрианов · ITPY",
  description:
    "Онлайн-подготовка к ЕГЭ по информатике с Ильёй Андриановым: занятия в паре, вебинары и курсы на Stepik. Разборы заданий на Python, бесплатное пробное занятие.",
});

// "Базовый" → "Сложность: базовая", as on the example cards.
const levelWord = (level: string) => ({ Базовый: "базовая", Средний: "средняя", Средней: "средняя", Сложный: "высокая" })[level] ?? level.toLowerCase();

export default async function Home() {
  const origin = await siteOrigin();
  // The blog grows while the site runs, so the examples are read per request (posts.ts caches the files).
  const breakdowns = getPosts().filter((post) => post.rubric === "breakdown");
  const examples = featuredBreakdowns.flatMap(({ task, problem, picture }) => {
    const post = breakdowns.find((item) => item.problem === problem) ?? breakdowns.find((item) => item.task === task);
    return post ? [{ post, picture }] : [];
  });

  return (
    <>
      <JsonLd nodes={[websiteSchema(origin), personSchema(origin), ...servicesSchema(origin), faqSchema(origin)]} />
      <SiteHeader active="home" />
      <main id="top">
        <section className="hero" aria-labelledby="hero-title">
          <div className="container hero-grid">
            <div className="hero-copy">
              <p className="tag">ЕГЭ по информатике · 10–11 класс</p>
              <h1 id="hero-title">
                <span className="sparked">Информатика,<Sparks /></span> которую <span className="pen-word">понимаешь<PenUnderline /></span>
              </h1>
              <p className="hero-lead">
                <strong>Я Андрианов Илья,</strong> преподаватель с многолетним опытом, который помогает успешно сдавать ЕГЭ
                по информатике своим ученикам <mark>с 2019 года.</mark>
              </p>
              <div className="actions">
                <a className="btn btn-ink btn-lg hero-lesson" href="#posts">
                  <span>Получить запись урока<br />и оценку уровня знаний</span> <span aria-hidden="true">→</span>
                </a>
                <a className="btn btn-outline btn-lg" href="#formats">Форматы и цены</a>
              </div>
            </div>

            <img
              className="hero-photo"
              src={teacher.hero.src}
              alt={teacher.name}
              width={teacher.hero.width}
              height={teacher.hero.height}
              fetchPriority="high"
            />

            <aside className="sheet hero-card" aria-labelledby="hero-card-title">
              <span className="sheet-corners" aria-hidden="true" />
              <p className="hero-card-tag"><Icon name="cap" /> Я не онлайн-школа</p>
              <h2 id="hero-card-title">Занятия веду лично я —<br />Андрианов Илья</h2>
              <p className="part-label">Форматы работы</p>
              <ul className="hero-formats">
                {heroFormats.map((item) => (
                  <li key={item.title}>
                    <span className="feature-icon"><Icon name={item.icon} /></span>
                    <strong>{item.title}</strong>
                    <span>{item.text}</span>
                  </li>
                ))}
              </ul>
            </aside>

            <ul className="hero-facts">
              {heroFacts.map((fact) => (
                <li key={fact.title}>
                  <span className="feature-icon"><Icon name={fact.icon} /></span>
                  <strong>{fact.title}</strong>
                  <span>{fact.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section section-white" id="formats" aria-labelledby="formats-title">
          <div className="container">
            <SectionHead
              id="formats-title"
              part="Часть 1 · Форматы и цены"
              title="Три формата подготовки к ЕГЭ"
              lead="Выбирайте удобный формат подготовки под свои цели, график и уровень — от занятий в паре до вебинаров со мной и готовых курсов в записи."
            />
            <div className="formats">
              {formats.map((format) => (
                <article className="format" id={format.id} key={format.id} aria-labelledby={`${format.id}-title`}>
                  <div className="format-head">
                    <h3 id={`${format.id}-title`}>{format.title}</h3>
                    {format.subtitle && <p className="format-subtitle">{format.subtitle}</p>}
                    <p className="format-meta">{format.meta}</p>
                  </div>
                  <dl className="format-rows">
                    {format.rows.map((row) => (
                      <div key={row.label}>
                        <dt>{row.label}</dt>
                        <dd>{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="format-price">
                    <strong>{format.price}</strong>
                    {format.priceNote && <span>{format.priceNote}</span>}
                  </p>
                  {format.action === "booking" && (
                    <BookingButton className="btn btn-ink btn-wide">{format.actionLabel} <span aria-hidden="true">→</span></BookingButton>
                  )}
                  {format.action === "lesson" && (
                    <a className="btn btn-outline btn-wide" href="#posts">{format.actionLabel} <span aria-hidden="true">→</span></a>
                  )}
                  {format.action === "courses" && (
                    <Link className="btn btn-outline btn-wide" href="/courses">{format.actionLabel} <span aria-hidden="true">→</span></Link>
                  )}
                </article>
              ))}
            </div>
            <p className="section-note">
              <Icon name="info" />
              <span><strong>Парные занятия.</strong> {pairsNote}</span>
            </p>
          </div>
        </section>

        <section className="section" id="route" aria-labelledby="route-title">
          <div className="container">
            <SectionHead
              id="route-title"
              part="Часть 2 · Как устроена подготовка"
              title={<>Комплексная подготовка <mark>по чёткому плану</mark></>}
              lead={<>Понятный маршрут и системная работа без случайных тем и <strong>лишней теории</strong>.</>}
            />
            <ol className="steps">
              {steps.map((step, index) => (
                <li className={index === steps.length - 1 ? "step step-finish" : "step"} key={step.title}>
                  <span className="step-number" aria-hidden="true">{index + 1}</span>
                  <Icon name={step.icon} className="icon step-icon" />
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
            <ul className="features">
              {features.map((feature) => (
                <li key={feature.title}>
                  <span className="feature-icon"><Icon name={feature.icon} /></span>
                  <strong>{feature.title}</strong>
                  <span>{feature.text}</span>
                </li>
              ))}
            </ul>
            <p className="section-note">
              <Icon name="info" />
              <span><strong>Этот маршрут — для регулярной подготовки со мной (пары и вебинары).</strong> Курсы в записи на Stepik имеют собственные программы.</span>
            </p>
          </div>
        </section>

        <section className="section section-white" id="reviews" aria-labelledby="reviews-title">
          <div className="container">
            <SectionHead
              id="reviews-title"
              part="Часть 3 · Отзывы учеников"
              title={<>150+ отзывов<br /><mark>на Авито</mark></>}
              lead={
                <>
                  Реальные отзывы от учеников и родителей на моём профиле{" "}
                  <a href={links.avito} target="_blank" rel="noopener noreferrer"><strong>Авито</strong></a>.
                </>
              }
            />
            <ReviewCarousel />
            <div className="section-more reviews-more">
              <a className="btn btn-ink btn-lg" href={links.avito} target="_blank" rel="noopener noreferrer">Посмотреть все отзывы на Авито <span aria-hidden="true">↗</span></a>
            </div>
          </div>
        </section>

        <section className="section" id="about" aria-labelledby="about-title">
          <div className="container about-grid">
            <figure className="polaroid">
              <img src={teacher.portrait.src} alt={`${teacher.name} за рабочим столом`} width={teacher.portrait.width} height={teacher.portrait.height} loading="lazy" decoding="async" />
              <figcaption>
                <span className="polaroid-nick">Мой ник — <mark>@ilandroxxy</mark></span>
                <span className="polaroid-social">
                  Ищите меня в соцсетях:<br />
                  <a href={links.youtube} target="_blank" rel="noopener noreferrer">Видеоблог</a> · <a href={links.vk} target="_blank" rel="noopener noreferrer">VK</a> · TikTok
                </span>
              </figcaption>
            </figure>
            <div className="about-copy">
              <p className="part-label">Часть 4 · О преподавателе</p>
              <h2 id="about-title">Занятия веду сам</h2>
              <p className="section-lead">
                <strong>ITPY</strong> — мой авторский проект по подготовке к ЕГЭ по информатике. Я лично разрабатываю программу,
                провожу занятия и подбираю задания, которые помогают не просто запоминать решения, а действительно понимать информатику.
              </p>
              <ul className="checklist">
                <li><Check />Лично провожу занятия</li>
                <li><Check />Записи занятий доступны для повторения</li>
                <li><Check />Помогаю на занятиях, а между ними на вопросы отвечают кураторы</li>
              </ul>
              <dl className="form-table">
                {aboutFacts.map((fact) => (
                  <div key={fact.label}>
                    <dt>{fact.label}</dt>
                    <dd>
                      {fact.value}
                      {fact.link && <> · <a href={fact.link.href} target="_blank" rel="noopener noreferrer">{fact.link.label} ↗</a></>}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section className="section section-white" id="environment" aria-labelledby="environment-title">
          <div className="container">
            <SectionHead
              id="environment-title"
              part="Часть 5 · Где проходит обучение"
              title={<>Материалы и поддержка <mark>на всём пути подготовки</mark></>}
              lead="Занятия, домашние задания и поддержка всегда под рукой."
            />
            <ul className="env-grid">
              {environment.map((item) => (
                <li className="env-card" key={item.name}>
                  <div className="env-head">
                    <span className="feature-icon"><Icon name={item.icon} /></span>
                    <p className="env-role">{item.role}</p>
                    <h3>{item.name}</h3>
                  </div>
                  {item.text.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                  {item.link.external ? (
                    <a href={item.link.href} target="_blank" rel="noopener noreferrer">{item.link.label}</a>
                  ) : (
                    <Link href={item.link.href}>{item.link.label}</Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section" id="posts" aria-labelledby="posts-title">
          <div className="container">
            <p className="part-label">Часть 6 · Знакомство с преподавателем</p>
            <h2 className="lesson-title" id="posts-title">
              Посмотрите, как я объясняю <span className="lime-stroke">задачи ЕГЭ<Strokes /></span>
            </h2>
            <p className="lesson-lead">Один урок расскажет о моём подходе больше, чем десятки описаний. Посмотрите разбор и оцените формат обучения.</p>

            <div className="lesson">
              <a className="lesson-video" href={trialLesson.href} target="_blank" rel="noopener noreferrer" aria-label="Смотреть пробный урок">
                <img src={teacher.cutout.src} alt="" width={teacher.cutout.width} height={teacher.cutout.height} loading="lazy" decoding="async" />
                <span className="lesson-board" aria-hidden="true">
                  <span className="lesson-board-number">№ 25</span>
                  <span className="lesson-board-code">for i in range(N):<br />&nbsp;&nbsp;if ...:<br />&nbsp;&nbsp;&nbsp;&nbsp;...</span>
                </span>
                <span className="lesson-play" aria-hidden="true"><Icon name="play" /></span>
              </a>
              <div className="lesson-about">
                <h3><span>Пробный урок</span></h3>
                <ul className="lesson-points">
                  {trialLesson.points.map((point) => <li key={point}><span className="tick" aria-hidden="true" />{point}</li>)}
                </ul>
                <a className="btn btn-ink btn-lg" href={trialLesson.test} target="_blank" rel="noopener noreferrer">Пройти тест <span aria-hidden="true">↗</span></a>
              </div>
              <div className="lesson-note">
                <Icon name="info" className="icon lesson-note-icon" />
                <strong>{trialLesson.note}</strong>
                <a className="btn btn-ink" href={trialLesson.apply} target="_blank" rel="noopener noreferrer">Оставить заявку <span aria-hidden="true">↗</span></a>
                <Strokes className="lesson-note-strokes" />
              </div>
            </div>

            {examples.length > 0 && (
              <>
                <p className="part-label examples-label">Примеры разборов заданий</p>
                <ul className="examples">
                  {examples.map(({ post, picture }) => (
                    <li key={post.slug}>
                      <Link className="example" href={`/blog/${post.slug}`}>
                        <span className="example-task">
                          <span className="example-label">Задание ЕГЭ</span>
                          <span className="example-number">№ {post.task}</span>
                          {post.meta?.level && <span className="example-level">Сложность: {levelWord(post.meta.level)}</span>}
                          <Drawing name={picture} className="example-pic" />
                          <Strokes className="example-strokes" />
                        </span>
                        <span className="example-body">
                          <strong>Разбор задачи {post.problem}</strong>
                          <span className="example-more">Читать <span aria-hidden="true">→</span></span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </section>

        <section className="section section-white" id="faq" aria-labelledby="faq-title">
          <div className="container faq-grid">
            <div className="faq-side">
              <p className="part-label">Часть 7 · Вопросы</p>
              <h2 id="faq-title">Часто <span className="faq-highlight">спрашивают<Strokes /></span></h2>
              <p className="faq-lead">Ответы на главные вопросы о подготовке к ЕГЭ по информатике.</p>
              <div className="faq-contact">
                <span className="faq-contact-pic"><Drawing name="chats" /><Strokes /></span>
                <div>
                  <strong>Не нашли свой вопрос?</strong>
                  <p>Напишите мне — отвечу лично.</p>
                </div>
                <a className="btn btn-lime btn-lg" href={links.telegramPersonal} target="_blank" rel="noopener noreferrer">Написать Илье <span aria-hidden="true">→</span></a>
              </div>
            </div>
            <FaqList />
          </div>
        </section>

        <section className="trial" id="trial" aria-labelledby="trial-title">
          <div className="container trial-grid">
            <div>
              <p className="part-label">Часть 8 · Первый шаг · бесплатно</p>
              <h2 id="trial-title">Начнём с пробного занятия</h2>
              <p className="section-lead">Знакомство онлайн, около 60 минут. Можно прийти с родителем.</p>
              <div className="actions">
                <BookingButton className="btn btn-lime btn-lg">Выбрать дату и время <span aria-hidden="true">→</span></BookingButton>
              </div>
            </div>
            <ol className="trial-steps">
              <li><Check /><span><strong>Определим уровень</strong>Обсудим цель и то, что пока вызывает трудности.</span></li>
              <li><Check /><span><strong>Порешаем вместе</strong>Увидишь, как я объясняю, и оценишь подход.</span></li>
              <li><Check /><span><strong>Составим план и выберем формат</strong>Пара или вебинар — с учётом времени до экзамена.</span></li>
            </ol>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

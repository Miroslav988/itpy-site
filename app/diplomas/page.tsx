import SiteHeader from "../SiteHeader";
import SiteFooter from "../SiteFooter";
import { JsonLd, breadcrumbSchema, pageMetadata } from "../seo";
import { siteOrigin } from "../site";
import { credentialGroups } from "./credentials";

export const metadata = pageMetadata({
  path: "/diplomas",
  title: "Дипломы и сертификаты — ITPY",
  description: "Дипломы и сертификаты Ильи Андрианова: бакалавриат по информатике, профессиональная переподготовка в Яндекс Практикуме, курсы подготовки к ЕГЭ по информатике.",
});

export default async function Page() {
  const origin = await siteOrigin();
  return (
    <>
      <JsonLd nodes={[breadcrumbSchema(origin, [["Главная", "/"], ["Дипломы и сертификаты", "/diplomas"]])]} />
      <SiteHeader />
      <main id="top">
        <article className="legal diplomas" aria-labelledby="diplomas-title">
          <div className="container">
            <p className="part-label">Документы</p>
            <h1 id="diplomas-title">Дипломы и сертификаты</h1>
            <p className="legal-lead">Нажмите на документ, чтобы открыть оригинал в PDF.</p>
            {credentialGroups.map((group) => (
              <section key={group.id} aria-labelledby={`diplomas-${group.id}`}>
                <h2 id={`diplomas-${group.id}`}>{group.title}</h2>
                <ul className="diploma-grid">
                  {group.items.map((item) => (
                    <li className="diploma-card" key={item.file}>
                      <span className="diploma-frame">
                        <img src={item.image.src} alt="" width={item.image.width} height={item.image.height} loading="lazy" decoding="async" />
                      </span>
                      <div className="diploma-body">
                        <p className="diploma-kind">{item.kind}</p>
                        <h3><a href={item.file} target="_blank" rel="noopener noreferrer">{item.name}</a></h3>
                        <p className="diploma-meta">{[item.issuer, item.year, item.hours].filter(Boolean).join(" · ")}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}

import Link from "next/link";
import { links, requisites } from "./content";
import { CookieSettingsButton } from "./CookieConsent";
import { consent, offer, privacy } from "./legal/documents";

export default function SiteFooter() {
  return (
    <footer className="site-footer" id="contacts">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link className="logo" href="/"><span className="logo-mark" aria-hidden="true" />ITPY</Link>
          <p>Подготовка к ЕГЭ по информатике с Ильёй Андриановым. Материалы — в канале, вопросы по занятиям — в личных сообщениях.</p>
        </div>
        <nav className="footer-col" aria-label="Связь">
          <p className="part-label">Связь</p>
          <a href={links.telegramChannel} target="_blank" rel="noopener noreferrer">Канал ↗</a>
          <a href={links.telegramPersonal} target="_blank" rel="noopener noreferrer">Написать Илье ↗</a>
        </nav>
        <nav className="footer-col" aria-label="Сайт">
          <p className="part-label">Сайт</p>
          <Link href="/#formats">Занятия со мной</Link>
          <Link href="/courses">Курсы на Stepik</Link>
          <Link href="/blog">Блог</Link>
        </nav>
        <nav className="footer-col" aria-label="Документы">
          <p className="part-label">Документы</p>
          <a href={links.diploma} target="_blank" rel="noopener noreferrer">Дипломы и&nbsp;сертификаты&nbsp;↗</a>
          <a href={links.ipExtract} target="_blank" rel="noopener noreferrer">Работаю как ИП ↗</a>
          <a href={links.license} target="_blank" rel="noopener noreferrer">Образовательная лицензия ↗</a>
        </nav>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} ITPY</span>
        <nav className="footer-legal" aria-label="Правовая информация">
          <Link href={offer.path}>Публичная оферта</Link>
          <Link href={privacy.path}>Политика обработки персональных данных</Link>
          <Link href={consent.path}>Согласие на обработку данных</Link>
          <CookieSettingsButton />
        </nav>
        <a href="#top">Наверх ↑</a>
        <p className="footer-requisites">{requisites.join(" · ")}</p>
      </div>
    </footer>
  );
}

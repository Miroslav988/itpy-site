// «Дипломы и сертификаты» (/diplomas): the documents Ilia sent in December 2026. Each card shows
// the first page (public/media/diplomas, rendered from the PDF) and opens the PDF itself
// (public/docs). To add one, put both files there and append an entry to its group.

export type Credential = {
  // What the document is, as it calls itself.
  kind: string;
  // The programme or course; the card's title.
  name: string;
  issuer: string;
  year: number;
  hours?: string;
  file: string;
  image: { src: string; width: number; height: number };
};

const doc = (id: string, width: number, height: number) => ({
  file: `/docs/${id}.pdf`,
  image: { src: `/media/diplomas/${id}.webp`, width, height },
});

export const credentialGroups: Array<{ id: string; title: string; items: Credential[] }> = [
  {
    id: "education",
    title: "Образование",
    items: [
      { kind: "Диплом бакалавра", name: "Информатика и вычислительная техника", issuer: "СибГУТИ, Новосибирск", year: 2022, ...doc("diplom-bakalavra", 720, 522) },
      { kind: "Диплом о профессиональной переподготовке", name: "Python-разработчик", issuer: "Яндекс Практикум", year: 2023, hours: "440 часов", ...doc("yandex-praktikum-python", 720, 508) },
    ],
  },
  {
    id: "courses",
    title: "Повышение квалификации и сертификаты",
    items: [
      { kind: "Сертификат", name: "Подготовка обучающихся к ЕГЭ по информатике", issuer: "Фоксфорд", year: 2023, hours: "72 часа", ...doc("foxford-ege-72", 720, 510) },
      { kind: "Сертификат", name: "Экспресс-подготовка к ЕГЭ по информатике", issuer: "Фоксфорд", year: 2023, hours: "16 часов", ...doc("foxford-ege-16", 720, 510) },
      { kind: "Сертификат", name: "Подготовительный курс по Python для учителей", issuer: "Яндекс Учебник", year: 2023, ...doc("yandex-uchebnik-python", 367, 520) },
      { kind: "Удостоверение о повышении квалификации", name: "Как начать преподавать дистанционно", issuer: "Школа анализа данных", year: 2021, hours: "16 часов", ...doc("shad-distancionnoe-prepodavanie", 720, 508) },
      { kind: "Сертификат", name: "Учителю-инноватору", issuer: "Яндекс Учебник", year: 2024, ...doc("yandex-uchebnik-innovator", 367, 520) },
    ],
  },
];

export const credentials = credentialGroups.flatMap((group) => group.items);

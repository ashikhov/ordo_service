import andreyRubtsovAvatar from "../assets/images/user-avatars/andrey-rubtsov.png";
import andreyRubtsov2Avatar from "../assets/images/user-avatars/andrey-rubtsov-2.png";
import angelinaRubtsovaAvatar from "../assets/images/user-avatars/angelina-rubtsova.png";
import evgenyPetrovAvatar from "../assets/images/user-avatars/evgeny-petrov.png";
import irinaZubtsovaAvatar from "../assets/images/user-avatars/irina-zubtsova.png";
import maratYusupovAvatar from "../assets/images/user-avatars/marat-yusupov.png";
import sergeyKishlovAvatar from "../assets/images/user-avatars/sergey-kishlov.png";
import stanislavKhodchinkoAvatar from "../assets/images/user-avatars/stanislav-khodchinko.png";
import vasilyKuznetsovAvatar from "../assets/images/user-avatars/vasily-kuznetsov.png";

const left = [
  {
    text: "Мы обратились в Ordo AI с задачей создать ИИ с нуля. Это было стратегическое решение, и оно полностью себя оправдало. Точность и измеримый результат",
    authorName: "Андрей Рубцов",
    authorRole: "CEO МагнитТех",
    avatar: andreyRubtsovAvatar,
  },
  {
    text: "Благодаря разработанному ИИ-решению, мы добились ключевых результатов за 2 месяца после внедрения",
    authorName: "Сергей Кишлов",
    authorRole: "PO ПИ Unipage",
    avatar: sergeyKishlovAvatar,
  },
  {
    text: "Увеличили продажи в 5 раз благодаря экспертности Ordo AI",
    authorName: "Ангелина Рубцова",
    authorRole: "PO Буквоед",
    avatar: angelinaRubtsovaAvatar,
  },
  {
    text: "Мы обратились в Ordo AI с задачей создать ИИ с нуля. Это было стратегическое решение, и оно полностью себя оправдало. Точность и измеримый результат",
    authorName: "Марат Юсупов",
    authorRole: "Руководитель Schola.School",
    avatar: maratYusupovAvatar,
  },
];

const center = {
  text: "Мы получили не просто программное обеспечение, а стратегическое конкурентное преимущество, полностью настроенное под наши цели. Рекомендуем название вашей компании как надежного и высококвалифицированного партнера в сфере кастомной разработки ИИ.",
  authorName: "Василий Кузнецов",
  authorRole: "PR Менеджер МК",
  avatar: vasilyKuznetsovAvatar,
};

const right = [
  {
    text: "Мы обратились в Ordo AI с задачей создать ИИ с нуля. Это было стратегическое решение, и оно полностью себя оправдало. Точность и измеримый результат",
    authorName: "Андрей Рубцов",
    authorRole: "PO Буквоед",
    avatar: andreyRubtsov2Avatar,
  },
  {
    text: "Одно из лучших решений для нашего развития, которое дало краткосрочный результат.",
    authorName: "Евгений Петров",
    authorRole: "CEO ЮгТех",
    avatar: evgenyPetrovAvatar,
  },
  {
    text: "Создали стратегическое преимущество, а не просто продукт",
    authorName: "Ирина Зубцова",
    authorRole: "PO Буквоед",
    avatar: irinaZubtsovaAvatar,
  },
  {
    text: "Мы обратились в Ordo AI с задачей создать ИИ с нуля. Это было стратегическое решение, и оно полностью себя оправдало. Точность и измеримый результат",
    authorName: "Станислав Ходчинко",
    authorRole: "PO Буквоед",
    avatar: stanislavKhodchinkoAvatar,
  },
];

export function getLegacyReputation() {
  return { left, center, right };
}

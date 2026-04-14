import mrDoorsLogo from "../assets/images/mr-doors-logo.png";
import avatar from "../assets/images/avatar.png";
import autogenIcon from "../assets/icons/autogen.svg";
import langchainIcon from "../assets/icons/langchain.svg";
import llamaindexIcon from "../assets/icons/llamaindex.svg";

const cards = [
  {
    title: "Модуль автоматической приоритизации",
    logo: mrDoorsLogo,
    logoAlt: "Mr.Doors",
    logoWidth: 101,
    logoHeight: 50,
    stack: [
      {
        title: "LangChain",
        icon: langchainIcon,
        imageWidth: 50,
        imageHeight: 26,
      },
      {
        title: "LlamaIndex",
        icon: llamaindexIcon,
        imageWidth: 25,
        imageHeight: 30,
      },
      { title: "Autogen", icon: autogenIcon, imageWidth: 29, imageHeight: 25 },
    ],
    metrics: [
      {
        value: "-30<span class='practical-solution-card__metric-unit'>%</span>",
        description: "Лидов, потерянных до первого контакта",
      },
      {
        value: "-10<span class='practical-solution-card__metric-unit'>%</span>",
        description: "Снижение CPL",
      },
    ],
    avatar: avatar,
    authorName: "Андрей Рубцов",
    authorRole: "Руководитель контакт-центра",
    quote:
      "«Раньше диспетчер тратил по 2–3 часа в день только на ручное распределение, и всё равно были накладки - один менеджер сидит без дела, другой не успевает перезвонить. Сейчас система сама всё раскидывает, и я вижу, что горячие лиды уходят в работу быстро. Стало меньше жалоб от клиентов по времени обратной связи.»",
  },
  {
    title: "Система формирование персональную стратегию продажи ",
    logo: mrDoorsLogo,
    logoAlt: "Mr.Doors",
    logoWidth: 101,
    logoHeight: 50,
    stack: [
      {
        title: "LangChain",
        icon: langchainIcon,
        imageWidth: 50,
        imageHeight: 26,
      },
      {
        title: "LlamaIndex",
        icon: llamaindexIcon,
        imageWidth: 25,
        imageHeight: 30,
      },
      { title: "Autogen", icon: autogenIcon, imageWidth: 29, imageHeight: 25 },
    ],
    metrics: [
      {
        value:
          "+2-4<span class='practical-solution-card__metric-unit'>%</span>",
        description: "Рост ср. чека",
      },
      {
        value: "+0,3-0,5",
        description: "Ср. кол-во зон в заказе",
      },
    ],
    avatar: avatar,
    authorName: "Андрей Рубцов",
    authorRole: "Дизайнер-продавец, салон Москва",
    quote:
      "«Я веду клиентов в сегменте 500–800 тыс. руб. и раньше редко поднимал тему гардеробной — казалось, и так хватает. Теперь система показывает, что у похожих клиентов в 40% случаев добавляется гардеробная при правильном моменте разговора. Пробую — и действительно работает.»",
  },
  {
    title: "Копайлот бот, подсказывающий дизайнеру в реальном времени",
    logo: mrDoorsLogo,
    logoAlt: "Mr.Doors",
    logoWidth: 101,
    logoHeight: 50,
    stack: [
      {
        title: "LangChain",
        icon: langchainIcon,
        imageWidth: 50,
        imageHeight: 26,
      },
      {
        title: "LlamaIndex",
        icon: llamaindexIcon,
        imageWidth: 25,
        imageHeight: 30,
      },
      { title: "Autogen", icon: autogenIcon, imageWidth: 29, imageHeight: 25 },
    ],
    metrics: [
      {
        value: "-20<span class='practical-solution-card__metric-unit'>%</span>",
        description: "Ср.время сделки",
      },
      {
        value: "+5-14",
        description: "Рост конверсии встречи в сделку",
      },
    ],
    avatar: avatar,
    authorName: "Андрей Рубцов",
    authorRole: "Дизайнер-продавец, салон Санкт-Петербург",
    quote:
      "«Раньше диспетчер тратил по 2–3 часа в день только на ручное распределение, и всё равно были накладки - один менеджер сидит без дела, другой не успевает перезвонить. Сейчас система сама всё раскидывает, и я вижу, что горячие лиды уходят в работу быстро. Стало меньше жалоб от клиентов по времени обратной связи.»",
  },
  {
    title: "Модуль автоматического ведения клиента после закрытия сделки",
    logo: mrDoorsLogo,
    logoAlt: "Mr.Doors",
    logoWidth: 101,
    logoHeight: 50,
    stack: [
      {
        title: "LangChain",
        icon: langchainIcon,
        imageWidth: 50,
        imageHeight: 26,
      },
      {
        title: "LlamaIndex",
        icon: llamaindexIcon,
        imageWidth: 25,
        imageHeight: 30,
      },
      { title: "Autogen", icon: autogenIcon, imageWidth: 29, imageHeight: 25 },
    ],
    metrics: [
      {
        value: "+8<span class='practical-solution-card__metric-unit'>%</span>",
        description: "Доля клиентов с повторной покупкой в течение 2 лет",
      },
      {
        value: "-35<span class='practical-solution-card__metric-unit'>%</span>",
        description: "Ср. время от закрытия сделки до повторного обращения:",
      },
    ],
    avatar: avatar,
    authorName: "Андрей Рубцов",
    authorRole: "Дизайнер-продавец, салон Санкт-Петербург",
    quote: `«Сложнее всего было с возражениями по срокам — клиенты часто уходят "подумать" именно в этот момент. Копайлот подсказал формулировку, которую я раньше не использовал, и в последнем квартале у меня значительно меньше таких потерь. Я не слепо копирую подсказки, но они помогают не теряться.»`,
  },
  {
    title: "Единый дашборд управления коммерческими показателями",
    logo: mrDoorsLogo,
    logoAlt: "Mr.Doors",
    logoWidth: 101,
    logoHeight: 50,
    stack: [
      {
        title: "LangChain",
        icon: langchainIcon,
        imageWidth: 50,
        imageHeight: 26,
      },
      {
        title: "LlamaIndex",
        icon: llamaindexIcon,
        imageWidth: 25,
        imageHeight: 30,
      },
      { title: "Autogen", icon: autogenIcon, imageWidth: 29, imageHeight: 25 },
    ],
    metrics: [
      {
        value:
          "+2 <span class='practical-solution-card__metric-unit practical-solution-card__metric-unit--small'>п.п</span>",
        description: "Рост маржинальности",
      },
      {
        value: "-85<span class='practical-solution-card__metric-unit'>%</span>",
        description:
          "Доля сделок с превышением скидочного порога без согласования",
      },
    ],
    avatar: avatar,
    authorName: "Андрей Рубцов",
    authorRole: "Коммерческий директор",
    quote:
      "«Раньше я узнавал о критичном снижении маржи по итогам месяца — уже постфактум. Сейчас вижу отклонения в течение дня и могу реагировать сразу. По скидкам стало намного меньше самодеятельности: дизайнеры знают, что система всё фиксирует.»",
  },
  {
    title: "Модуль автоматического ведения клиента после закрытия сделки",
    logo: mrDoorsLogo,
    logoAlt: "Mr.Doors",
    logoWidth: 101,
    logoHeight: 50,
    stack: [
      {
        title: "LangChain",
        icon: langchainIcon,
        imageWidth: 50,
        imageHeight: 26,
      },
      {
        title: "LlamaIndex",
        icon: llamaindexIcon,
        imageWidth: 25,
        imageHeight: 30,
      },
      { title: "Autogen", icon: autogenIcon, imageWidth: 29, imageHeight: 25 },
    ],
    metrics: [
      {
        value: "+8<span class='practical-solution-card__metric-unit'>%</span>",
        description: "Доля клиентов с повторной покупкой в течение 2 лет",
      },
      {
        value: "-35<span class='practical-solution-card__metric-unit'>%</span>",
        description: "Ср. время от закрытия сделки до повторного обращения:",
      },
    ],
    avatar: avatar,
    authorName: "Андрей Рубцов",
    authorRole: "Дизайнер-продавец, стаж 6 лет",
    quote:
      "«У меня база около 300 клиентов, и раньше я физически не мог держать в голове, кому и когда написать. Сейчас система сама напоминает, что у Ивановых через месяц годовщина заказа и стоит спросить, как они довольны. Несколько таких касаний уже переросли в новые проекты.»",
  },

  {
    title: "AI менеджер, ведущий диалог с клиентов в реальном времени",
    logo: mrDoorsLogo,
    logoAlt: "Mr.Doors",
    logoWidth: 101,
    logoHeight: 50,
    stack: [
      {
        title: "LangChain",
        icon: langchainIcon,
        imageWidth: 50,
        imageHeight: 26,
      },
      {
        title: "LlamaIndex",
        icon: llamaindexIcon,
        imageWidth: 25,
        imageHeight: 30,
      },
      { title: "Autogen", icon: autogenIcon, imageWidth: 29, imageHeight: 25 },
    ],
    metrics: [
      {
        value:
          "2<span class='practical-solution-card__metric-unit practical-solution-card__metric-unit--small'>мин.</span>",
        description: "Вместо <strong>2,5 ч</strong> время<br /> онлайн ответа",
      },
      {
        value: "+46<span class='practical-solution-card__metric-unit'>%</span>",
        description: "Доля лидов с заполненным брифом при передаче дизайнер",
      },
    ],
    avatar: avatar,
    authorName: "Андрей Рубцов",
    authorRole: "Дизайнер-продавец, Москва",
    quote: `«Раньше я получал лид с одной строкой — "хочу кухню, Москва". Сейчас приходит бриф с площадью, бюджетом и даже эскизом расстановки по видео. К встрече я уже знаю, с чего начать, и клиент не тратит время на повторное объяснение.»`,
  },

  {
    title: "Чат, связывающий дизайнера и базу данных",
    logo: mrDoorsLogo,
    logoAlt: "Mr.Doors",
    logoWidth: 101,
    logoHeight: 50,
    stack: [
      {
        title: "LangChain",
        icon: langchainIcon,
        imageWidth: 50,
        imageHeight: 26,
      },
      {
        title: "LlamaIndex",
        icon: llamaindexIcon,
        imageWidth: 25,
        imageHeight: 30,
      },
      { title: "Autogen", icon: autogenIcon, imageWidth: 29, imageHeight: 25 },
    ],
    metrics: [
      {
        value: "91<span class='practical-solution-card__metric-unit'>%</span>",
        description:
          "Доля вопросов, решённых без обращения в технический отдел",
      },
      {
        value: "-70<span class='practical-solution-card__metric-unit'>%</span>",
        description:
          "Количество ошибок в спецификациях из-за устаревших данных:",
      },
    ],
    avatar: avatar,
    authorName: "Андрей Рубцов",
    authorRole: "Дизайнер-продавец, региональный отдел",
    quote: `«Клиент спрашивает — можно ли этот материал в детскую, и я раньше говорил "уточню и перезвоню". Теперь открываю Справочное бюро прямо при нём — и через несколько секунд у меня полный ответ с сертификатами. Это работает на доверие.»
`,
  },

  {
    title: "Система настройки методики продаж ",
    logo: mrDoorsLogo,
    logoAlt: "Mr.Doors",
    logoWidth: 101,
    logoHeight: 50,
    stack: [
      {
        title: "LangChain",
        icon: langchainIcon,
        imageWidth: 50,
        imageHeight: 26,
      },
      {
        title: "LlamaIndex",
        icon: llamaindexIcon,
        imageWidth: 25,
        imageHeight: 30,
      },
      { title: "Autogen", icon: autogenIcon, imageWidth: 29, imageHeight: 25 },
    ],
    metrics: [
      {
        value:
          "1-2 <span class='practical-solution-card__metric-unit practical-solution-card__metric-unit--small'>дня</span>",
        description: "Вместо <strong>4 нед.</strong> внедрения методик продаж",
      },
      {
        value: "-40<span class='practical-solution-card__metric-unit'>%</span>",
        description:
          "Отклонение показателей конверсии по региону от среднесетевых",
      },
    ],
    avatar: avatar,
    authorName: "Андрей Рубцов",
    authorRole: "Региональный директор, Урал",
    quote: `«У нас в Екатеринбурге другой рынок, чем в Москве: клиент более осторожный, ценовая чувствительность выше. Раньше я переписывал скрипты для своей команды вручную. Теперь задаю параметры в системе, и дизайнеры получают нужные подсказки автоматически.»
`,
  },

  {
    title: "ML-модуль, обрабатывающий транскрибации встреч и звонков",
    logo: mrDoorsLogo,
    logoAlt: "Mr.Doors",
    logoWidth: 101,
    logoHeight: 50,
    stack: [
      {
        title: "LangChain",
        icon: langchainIcon,
        imageWidth: 50,
        imageHeight: 26,
      },
      {
        title: "LlamaIndex",
        icon: llamaindexIcon,
        imageWidth: 25,
        imageHeight: 30,
      },
      { title: "Autogen", icon: autogenIcon, imageWidth: 29, imageHeight: 25 },
    ],
    metrics: [
      {
        value:
          "7<span class='practical-solution-card__metric-unit practical-solution-card__metric-unit--small'>дней</span>",
        description:
          "Вместо <strong>90 дней</strong> цикл обновления методики продаж",
      },
      {
        value: "100<span class='practical-solution-card__metric-unit'>%</span>",
        description: "Доля транскрибаций, обработанных системой",
      },
    ],
    avatar: avatar,
    authorName: "Андрей Рубцов",
    authorRole: "Руководить отдела продаж",
    quote: `«Мы давно подозревали, что теряем клиентов на этапе обсуждения сроков, но не могли доказать это цифрами. Система показала, что после фразы "монтаж займёт 5–7 дней" без дополнительного объяснения 30% клиентов уходят "подумать" и не возвращаются. Теперь у Копайлота есть готовый сценарий для этого момента.»
`,
  },

  {
    title: "Автоматизация управленческого учёта из Oracle, СRM",
    logo: mrDoorsLogo,
    logoAlt: "Mr.Doors",
    logoWidth: 101,
    logoHeight: 50,
    stack: [
      {
        title: "LangChain",
        icon: langchainIcon,
        imageWidth: 50,
        imageHeight: 26,
      },
      {
        title: "LlamaIndex",
        icon: llamaindexIcon,
        imageWidth: 25,
        imageHeight: 30,
      },
      { title: "Autogen", icon: autogenIcon, imageWidth: 29, imageHeight: 25 },
    ],
    metrics: [
      {
        value:
          "1 <span class='practical-solution-card__metric-unit practical-solution-card__metric-unit--small'>день</span>",
        description: "Вместо <strong>5 дней</strong> отчетного периода",
      },
      {
        value: "-65<span class='practical-solution-card__metric-unit'>%</span>",
        description: "Трудозатраты финансовой команды на сборку отчётности",
      },
    ],
    avatar: avatar,
    authorName: "Андрей Рубцов",
    authorRole: "Финансовый директор",
    quote: `«Раньше закрытие месяца — это несколько дней аврала: звонки в регионы, сверки вручную, исправление ошибок. Теперь я смотрю дашборд утром и вижу актуальную картину. Если есть расхождение — система уже показала, где именно.»
`,
  },

  {
    title: "Автоматизированный кадровый документаоборот",
    logo: mrDoorsLogo,
    logoAlt: "Mr.Doors",
    logoWidth: 101,
    logoHeight: 50,
    stack: [
      {
        title: "LangChain",
        icon: langchainIcon,
        imageWidth: 50,
        imageHeight: 26,
      },
      {
        title: "LlamaIndex",
        icon: llamaindexIcon,
        imageWidth: 25,
        imageHeight: 30,
      },
      { title: "Autogen", icon: autogenIcon, imageWidth: 29, imageHeight: 25 },
    ],
    metrics: [
      {
        value: "-50<span class='practical-solution-card__metric-unit'>%</span>",
        description: "Нагрузка на кадровую службу по рутинным операциям",
      },
      {
        value: "+23<span class='practical-solution-card__metric-unit'>%</span>",
        description: "Трудозатраты финансовой команды на сборку отчётности",
      },
    ],
    avatar: avatar,
    authorName: "Андрей Рубцов",
    authorRole: "HR-директор",
    quote: `«У нас каждый месяц по 10–15 новых сотрудников и столько же увольнений — это постоянный поток бумаг. Раньше в сезон мы физически не успевали, и люди выходили на работу без оформленных документов. Сейчас система берёт на себя всё типовое, и мы занимаемся только нестандартными ситуациями.»
`,
  },

  {
    title: "Контроль корректности документов по набору праивил",
    logo: mrDoorsLogo,
    logoAlt: "Mr.Doors",
    logoWidth: 101,
    logoHeight: 50,
    stack: [
      {
        title: "LangChain",
        icon: langchainIcon,
        imageWidth: 50,
        imageHeight: 26,
      },
      {
        title: "LlamaIndex",
        icon: llamaindexIcon,
        imageWidth: 25,
        imageHeight: 30,
      },
      { title: "Autogen", icon: autogenIcon, imageWidth: 29, imageHeight: 25 },
    ],
    metrics: [
      {
        value: "+53<span class='practical-solution-card__metric-unit'>%</span>",
        description:
          "Доля документов с ошибками, выявленных до передачи в производство",
      },
      {
        value: "-55<span class='practical-solution-card__metric-unit'>%</span>",
        description: "Количество рекламаций по причине ошибок в документах",
      },
    ],
    avatar: avatar,
    authorName: "Андрей Рубцов",
    authorRole: "Руководитель производства",
    quote: `«Самые болезненные ситуации — когда клиент уже ждёт монтаж, а на производстве выясняется, что в спецификации неверный размер фасада. Это переделка, срыв сроков и скандал. После внедрения системы таких случаев стало значительно меньше — большинство ошибок отлавливается ещё на этапе оформления заказа.»
`,
  },
];

export default cards;

export const locales = {
  en: {
    siteTitle: 'Digital Creationism',
    description:
      'A collaborative project to build the Bible in didital context. You can contribute, too!',
  },
  ja: {
    siteTitle: 'デジタル創造論',
    description: 'みんなで作るデジタル時代のバイブル。',
  },
  ru: {
    siteTitle: 'Цифровой креационизм',
    description:
      'Совместный проект по созданию Библии в цифровом контексте. Ты тоже можешь внести свой вклад!',
  },
  fi: {
    siteTitle: 'Digitaalinen kreationismi',
    description: 'Digital Creationism respects, appreciates and celebrates all religions :)',
  },
} as const;

export type Locale = keyof typeof locales;

export const localeCodes = Object.keys(locales) as Locale[];

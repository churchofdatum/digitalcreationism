# Digital Creationism

### About Me
I'm a Japanese designer living Tokyo. I have been designing web apps, mobile apps, and some graphic design stuff.
I have very little experience with GitHub and programming, so I may need your help organizing the project here!

---

### About the project
This is a project started on Oct 20, 2017.
Nothing serious, I thought it would be fun to write the whole new Bible in digital context.
Digital Creationism respects, appreciates and celebrates all religions :)

---

### Basic Rules
- Anyone can commit and send push
- Anyone can update the contents
- BUT do not include followings: racism, sexism, violence, or political contents

---

### How can you contribute?
- By writing new verses or chapters in the language(s) that you prefer
- By translating other languages into your language
- BUT do not Google Translate into/from languages you do not know

Note:
Any language is welcomed, and contents in all the language don't have to be the same. I'm open to having different contents in different languages(like so in Wikipedia)🙂

---

### Editing and running the site
The site is built with [Astro](https://astro.build/) and served by Cloudflare Workers.

- Verses and chapters: `src/content/pages/`. The path becomes the URL, so `ja/genesis/index.md` is `/ja/genesis/`.
- "About This Project" texts: `src/content/about/`
- Site names and descriptions for each language: `src/locales.ts`

You need Node.js 22.23.4 or later.

```sh
npm install
npm run dev      # preview while editing
npm run check    # check for errors
npm run deploy   # build and publish (needs `npx cf auth login` once)
```

Merging a change on GitHub does not publish it. The site owner publishes it with `npm run deploy`.

---

### To do list & the progress
- Release a website 
　-> It's out! http://digitalcreationism.com (Oct 29)
- Introduce SCSS
- Build a system that simple .txt files can be loaded in html automatically
- Have the text in English and Japanese 
  -> We also have Russian! (Oct 26)
  -> Japanese started (Oct 26)

---

### Idea list (Open for more &/or better ideas)
- Old Testament: up until the end of Web 2.0
- New Testament: after Steve Jobs
- Apocalypse: Singularity
- Sins: checking different browzers and devices
- Judas: IE

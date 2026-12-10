# public/local: your own files

Everything you put in this folder stays on your computer. Git ignores it, so it never ends up in the repository.
Use it for prize photos and anything else that belongs to your event.

*Tudo o que puseres nesta pasta fica só no teu computador (o git ignora-a). Serve para as fotografias dos prémios e outras coisas da tua festa.*

Prize photos go in `public/local/prizes/`, referenced from `src/config.ts`:

```ts
{ title: 'Cabaz de Natal', image: 'local/prizes/cabaz.webp', alt: 'Cesto com doces e uma vela' }
```

A photo that isn't on this machine is skipped, and the prize shows as text only. Portrait photos (4:5) look best.

**Only use photos you have the right to use.** Product photos from shops and brands belong to their owners. That's why this folder is never committed.

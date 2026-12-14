# Word database

One JSON file per category in `packs/`. One card per line:

```json
{"id":"food-040","text":"Kuli kuli","category":"food","difficulty":"medium","hint":"Crunchy groundnut snack","context":"Hausa"}
```

| Field | Required | Notes |
|-------|----------|-------|
| `id` | yes | `<category>-<number>`. Use the next free number. Never reuse or renumber. |
| `text` | yes | Up to 80 characters. Unique across all categories. |
| `category` | yes | Same as the file's `id`. |
| `difficulty` | yes | `easy`, `medium` or `hard`, see below. |
| `hint` | no | Editor reference only. Never shown in the game. |
| `explanation` | no | Editor reference only. |
| `context` | no | Language or region, such as `Yoruba` or `Pidgin`. |

**Difficulty**

- **Easy:** most Nigerians recognise it at once.
- **Medium:** needs some familiarity with pop culture, expressions or experiences.
- **Hard:** older, more obscure or abstract: throwbacks and challenging expressions.

**Writing cards**

- It must be something a person can act or mime, not a quiz question.
- Words and short names only: no proverbs or sentences. Real titles and names may be longer.
- No mockery of ethnic groups or religions, and no claims about living people beyond well-known public work.
- To add a category: add the file, import it in `index.ts`, add its id to `CategoryId`, and update the count in `content.test.ts`.

Run `npm test` after editing.

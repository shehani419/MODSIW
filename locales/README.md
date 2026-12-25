# locales/

The words on buttons, menus and messages, one file per language:

- `si.json`: Sinhala (the default language)
- `en.json`: English
- `ta.json`: Tamil

## Rules

- Never type button or menu words straight into the code. Add a key here and
  use the key in the code.
- All three files must have the same keys. A test will check this
  (**not built yet**).
- Keep the words short and simple. Students read them on small phone screens.
- The names of languages (`language.si`, `language.en`, `language.ta`) are
  always written in their own script, so students can find their language.

## Status

- `si.json` and `en.json`: first draft.
- `ta.json`: first draft. **A Tamil speaker must check it before Tamil is
  turned on.** Tamil is turned off in `config/languages.json` for now.

Lesson content does not go here. It goes in `content/`.

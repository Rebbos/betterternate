# Chavacano of Ternate

Locals speak Chavacano (they also call it Bahra). It is not the same as Zamboanga's or Cavite
City's, so text from those must not be used here.

## What the site has now

- `/chavacano`: phrases from `content/data/chavacano.json`, each linked to its source.
- One line on the home banner: "Kósa pa kyéri sabé?" (What else do you want to know?).

## Rules

1. **Never add invented or machine-translated Chavacano.** Only a documented source or a fluent
   speaker from Ternate. People act on these pages, and a wrong word can send them to the wrong place.
2. Copy source phrases exactly and keep `source_url`.
3. The Filipino meanings on `/chavacano` are ours and need a check by a speaker. Where the source
   doesn't say whether "we" includes the listener, we show both kami and tayo.

## Sources

| Source                                                                                                                                    | Use                                                                                                                                                                                                            |
| ----------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Ternate Chabacano dataset, APiCS Online](https://apics-online.info/contributions/44) (Sippola 2013)                                      | 226 recorded sentences and words, CC BY 4.0. Everything on the site comes from here.                                                                                                                           |
| [Una gramática descriptiva del chabacano de Ternate](https://helda.helsinki.fi/handle/10138/28085) (Sippola 2011, University of Helsinki) | Full grammar, in Spanish. Not read yet: the site blocks automated access, so open it in a browser and check its terms.                                                                                         |
| _The Ternateños: Their History, Languages, Customs, and Traditions_ (E. A. de Ocampo)                                                     | Printed book, research from the 1940s. Quoted in [this comparison with Zamboanga](https://bienchabacano.blogspot.com/2012/04/differences-between-chavacano-in.html), which is copyrighted: don't copy from it. |

## Words for a speaker to translate

The most visible words on the site. Fill in the last column, and say how you prefer to spell them
(the linguist's accents, or everyday spelling).

| Key                        | English                                                                                 | Filipino                                                                                                    | Chavacano |
| -------------------------- | --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | --------- |
| `home.title`               | What do you need in Ternate?                                                            | Ano ang kailangan mo sa Ternate?                                                                            |           |
| `home.searchLabel`         | What do you need?                                                                       | Ano ang kailangan mo?                                                                                       |           |
| `home.lead`                | What to bring, where to go and who to call. Run by volunteers, in English and Filipino. | Ano ang dadalhin, saan pupunta at sino ang tatawagan. Pinapatakbo ng mga boluntaryo, sa Ingles at Filipino. |           |
| `home.quickActions`        | Quick links                                                                             | Mabilisang link                                                                                             |           |
| `home.emergencyTitle`      | Need help now?                                                                          | Kailangan ng tulong ngayon?                                                                                 |           |
| `home.emergencyLead`       | Tap a number to call.                                                                   | Pindutin ang numero para tumawag.                                                                           |           |
| `home.allHotlines`         | All hotlines                                                                            | Lahat ng hotline                                                                                            |           |
| `home.categoriesTitle`     | Services by category                                                                    | Mga serbisyo ayon sa kategorya                                                                              |           |
| `nav.services`             | Services                                                                                | Serbisyo                                                                                                    |           |
| `nav.hotlines`             | Hotlines                                                                                | Hotline                                                                                                     |           |
| `nav.government`           | Government                                                                              | Pamahalaan                                                                                                  |           |
| `nav.barangays`            | Barangays                                                                               | Barangay                                                                                                    |           |
| `nav.tourism`              | Tourism                                                                                 | Turismo                                                                                                     |           |
| `nav.news`                 | News                                                                                    | Balita                                                                                                      |           |
| `nav.contact`              | Contact                                                                                 | Makipag-ugnayan                                                                                             |           |
| `header.search`            | Search                                                                                  | Maghanap                                                                                                    |           |
| `services.requirements`    | Requirements                                                                            | Mga kailangan                                                                                               |           |
| `services.steps`           | Steps                                                                                   | Mga hakbang                                                                                                 |           |
| `services.fees`            | Fees                                                                                    | Bayarin                                                                                                     |           |
| `services.whereToGo`       | Where to go                                                                             | Saan pupunta                                                                                                |           |
| `services.confirmTitle`    | Confirm before you go                                                                   | Kumpirmahin muna bago pumunta                                                                               |           |
| `hotlines.types.emergency` | Emergency                                                                               | Emergency                                                                                                   |           |
| `contact.formTitle`        | Send us a message                                                                       | Magpadala ng mensahe sa amin                                                                                |           |
| `contact.name`             | Name                                                                                    | Pangalan                                                                                                    |           |
| `contact.message`          | Message                                                                                 | Mensahe                                                                                                     |           |
| `contact.submit`           | Send message                                                                            | Ipadala ang mensahe                                                                                         |           |
| `feedback.question`        | Was this page helpful?                                                                  | Nakatulong ba ang pahinang ito?                                                                             |           |
| `feedback.yes`             | Yes                                                                                     | Oo                                                                                                          |           |
| `feedback.no`              | No                                                                                      | Hindi                                                                                                       |           |
| `notFound.title`           | Page not found                                                                          | Hindi nahanap ang pahina                                                                                    |           |

## Turning on Chavacano as a third language

Do this once a speaker has translated the table and a second speaker has checked it.

1. Add `src/i18n/locales/cbk.json` with the translated keys; missing keys should fall back to
   Filipino, then English.
2. Register `cbk` in `src/i18n/index.ts` and change the header button into a three-way choice.
3. Handle `cbk` in `pick` and `formatDate` (`src/lib/format.ts`), `usePageMeta` and `SearchDialog`.
4. Relax the same-keys test for `cbk`, and add the language to `tests/e2e/language.spec.ts`.

# SHINOBI Press artwork

These local WebP files accompany an offline edition in a private project. The artwork belongs to the respective creators and publishers. Confirm publication rights before distributing a build.

| Image | Source |
| --- | --- |
| team-seven.webp | User-supplied Team Seven artwork, also visible in the [Jump Festa recap](https://naruto-official.com/en/news/01_2750) |
| cards.webp | [Naruto Card Game promotional visual](https://naruto-official.com/en/news/01_2700) |
| stage.webp | [Ninja Show interview](https://naruto-official.com/en/news/01_2725) |
| festa.webp | [Jump Festa schedule](https://naruto-official.com/en/news/01_2742) |
| volume.webp | [Two Blue Vortex volume 9](https://naruto-official.com/en/news/01_2688) |
| vortex.webp | [Chapter 40 preview banner](https://naruto-official.com/en/news/01_2736) |
| anniversary.webp | [Boruto 10th anniversary emblem](https://naruto-official.com/en/news/01_2742) |
| english.webp | [VIZ English Volume 7](https://www.viz.com/manga-books/manga/boruto-two-blue-vortex-volume-7-0/product/9205) |
| figure.webp | [Boruto figure and design sheets](https://naruto-official.com/en/news/01_2583) |

Full artwork stays intact. The small Jump Festa view shows the two outer edges side by side. The card game thumbnail anchors left. The two volume covers use spoiler protection before loading on screen. The Chapter 40 thumbnail keeps Boruto at the right of the original banner. The anniversary emblem is shown in full. Display dates are the date of the local editorial brief. Event dates and article copy distinguish the Japanese and English editions.

## Updating the edition

Add a story to src/features/news/edition.ts in descending publication order. Use a unique id for each announcement and reuse the topic for later developments. Give each event an id, and a time zone when the date belongs to one country. Add `after` wording for any story that mentions an exact date. Keep the public copy safe even for readers at the beginning of the series. Use the presentation function for protected text and artwork. Supply the actual known date precision for the calendar (year, month or day).

Register new art in both HomeNews.tsx and desktop/src/screens/News.tsx and in the standalone desktop shared asset manifest. Sync the shared model and artwork to the desktop project. Run the edition, navigation and desktop route tests before shipping. Changes ship with the application. Bookmarks, followed topics and read history stay on the device. Following alone does not grant notification permission. File Boruto stories explicitly in the Boruto edition. Each world has its own follows, reading history, saved stories and alert choices.

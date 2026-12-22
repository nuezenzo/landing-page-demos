# Landing page demos

Four sample websites for local businesses, in Spanish and English.

**Live:** https://nuezenzo.github.io/landing-page-demos/

The home page runs each sample inside the page: pick a business and try its website, in computer or phone size.

| Cabins | Lawn care |
| --- | --- |
| [![Cabins demo](screenshots/cabins.jpg)](https://nuezenzo.github.io/landing-page-demos/cabins.html) | [![Lawn care demo](screenshots/landscaping.jpg)](https://nuezenzo.github.io/landing-page-demos/landscaping.html) |

| Barbershop | Auto repair shop |
| --- | --- |
| [![Barbershop demo](screenshots/barbershop.jpg)](https://nuezenzo.github.io/landing-page-demos/barbershop.html) | [![Auto repair demo](screenshots/auto-repair.jpg)](https://nuezenzo.github.io/landing-page-demos/auto-repair.html) |

## Designed and coded from scratch

### Cabins

[Cabañas Punta Maitrel](https://nuezenzo.github.io/landing-page-demos/cabins.html):

- A drawn SVG map of the property where guests pick a cabin
- A date search that shows which cabins fit and the total, with low and high season prices
- A calendar of what to do each month, with the current month marked

Its code is in `cabins.html`, `css/cabins.css` and `js/cabins.js`.

### Lawn care

[Verde Sur](https://nuezenzo.github.io/landing-page-demos/landscaping.html):

- A lawn drawn on a canvas that visitors can mow with the mouse or a finger
- A price calculator by yard size and visit frequency, which writes the WhatsApp message
- Square feet and dollars, or square meters and Chilean pesos with `?cl`

Its code is in `landscaping.html`, `css/garden.css` and `js/garden.js`. The home page is `index.html`, `css/home.css` and `js/home.js`.

## What I built on templates

The base designs of the auto repair shop and the barbershop are free templates by [Mike Smith Design](https://github.com/mikesmithdesign): [Marsden Lite](https://github.com/mikesmithdesign/marsden-lite) and [Sorrel Lite](https://github.com/mikesmithdesign/sorrel-lite). On top of them I added:

- Content and page structure for two trades
- A Spanish and English switch (`?lang=en` opens a page in English)
- A form that writes a WhatsApp message with the customer's details
- Opening hours that show whether the business is open right now
- A photo gallery with a full-size view, FAQ and step sections

That code is in `js/site.js`, `css/custom.css` and the HTML files.

## Credits

The templates are free for personal and commercial use. Their licenses are in `licenses/`, and the templates themselves cannot be resold. Zilla Slab, Overpass, Gabarito and Schibsted Grotesk are open fonts (SIL OFL). Photos are from [Unsplash](https://unsplash.com/license).

The businesses, prices, phone numbers and addresses are fictional.

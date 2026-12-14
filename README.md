# propper-dropper

A forgiving search for dropdowns. It matches the end of what someone types, so `jumblemubmleunitedstates` still finds **United States**. It tolerates typos, ignores accents, and supports aliases like `UK` or `USA`.

## Install

```bash
npm install proper-dropper
```

Or without npm:

```js
import { search } from 'https://cdn.jsdelivr.net/gh/aliasgerx/proper-dropper@v1.0.0/src/index.js';
```

## Usage

Matching only:

```js
import { createIndex, search } from 'proper-dropper';

const index = createIndex([
  { value: 'US', label: 'United States', aliases: ['USA'] },
  { value: 'GB', label: 'United Kingdom', aliases: ['UK'] },
]);

search('jumblemubmleunitedstates', index); // [{ value: 'US', ... }]
```

Attached to a dropdown:

```js
import { attach } from 'proper-dropper';

attach(inputEl, listEl, countries, {
  onSelect: (item) => console.log(item.value),
});
```

## Options

| Option | Default | Meaning |
|---|---|---|
| `minScore` | `0.5` | Lower = looser matches |
| `minSuffix` | `3` | Shortest tail of the input considered |
| `maxResults` | `8` | Maximum suggestions |

## License

MIT

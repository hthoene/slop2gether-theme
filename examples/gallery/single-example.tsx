import { createRoot } from 'react-dom/client';
import { LanguageProvider } from '@slop2gether/react/language';
import { examples } from './component-examples';
import { templateExamples } from './dist/examples';
import { loadLanguage } from './example-language';

const cards = new Map(Object.entries(examples));
const templates = new Map(templateExamples.map((template) => [template.name, template]));

function ExampleList() {
  return (
    <ul>
      {[...cards.keys(), ...templates.keys()].map((name) => (
        <li key={name}>
          <a href={'?' + encodeURIComponent(name)}>{name}</a>
        </li>
      ))}
    </ul>
  );
}

const root = createRoot(document.getElementById('gallery')!);

/**
 * Show the example named in the address without the overview, as in "example.html?Button".
 * Add "&language=de" or "&language=test" for other built-in texts.
 */
async function show() {
  const [query, ...options] = location.search.slice(1).split('&');
  const name = decodeURIComponent(query);
  const language = new URLSearchParams(options.join('&')).get('language');
  const texts = await loadLanguage(language);
  const card = cards.get(name) ?? templates.get(name);
  const { render: Content } =
    card && 'load' in card ? (await card.load()).default : (card ?? { render: ExampleList });
  root.render(
    <div data-s2g-theme="keynote">
      <main className="gallery-layout">
        <h1>Slop2gether</h1>
        <div className="cards">
          <article key={name + language} data-example={name} data-full-width={card?.fullWidth}>
            <h2>{card ? name : 'All examples'}</h2>
            <div>
              <LanguageProvider {...texts}>
                <Content />
              </LanguageProvider>
            </div>
          </article>
        </div>
      </main>
    </div>,
  );
}

addEventListener('popstate', () => void show());
void show();

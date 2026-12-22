import {
  Button,
  DrawingImage,
  LayerList,
  Popover,
  Slider,
  type Drawing,
  type DrawingLayer,
} from '@slop2gether/react';
import type { Page } from './burl-book';
import { BurlIcon } from './burl-icons';

type LayersProps = {
  page: Page;
  drawing: Drawing;
  layerId: string;
  select: (id: string) => void;
  /** `series` joins the steps of one slider movement in the history. */
  change: (drawing: Drawing, series?: string) => void;
  setPhotoOpacity: (opacity: number) => void;
};

function addLayer({ layers }: Drawing, above: string): DrawingLayer[] {
  let number = layers.length + 1;
  while (layers.some(({ label }) => label === `Layer ${number}`)) number++;
  const layer = { id: `layer-${Date.now().toString(36)}`, label: `Layer ${number}`, strokes: [] };
  return layers.flatMap((entry) => (entry.id === above ? [layer, entry] : [entry]));
}

export function Layers(props: LayersProps) {
  const { page, drawing, layerId, select, change, setPhotoOpacity } = props;
  const { layers } = drawing;
  const current = layers.find(({ id }) => id === layerId)!;

  function add() {
    const next = addLayer(drawing, layerId);
    change({ ...drawing, layers: next });
    select(next.find((layer) => !layers.includes(layer))!.id);
  }

  function remove() {
    const index = layers.indexOf(current);
    change({ ...drawing, layers: layers.filter((layer) => layer !== current) });
    select((layers[index + 1] ?? layers[index - 1]).id);
  }

  return (
    <Popover
      className="burl-layers"
      label={
        <span role="img" aria-label={`Layers. Drawing on ${current.label}`}>
          <BurlIcon name="layers" />
        </span>
      }
    >
      <LayerList
        flat
        aria-label="Layers"
        items={layers.map((layer) => ({
          id: layer.id,
          label: layer.label,
          hidden: layer.hidden,
          locked: layer.locked,
          thumbnail: (
            <DrawingImage
              drawing={{ ...drawing, layers: [{ ...layer, hidden: false, opacity: 1 }] }}
            />
          ),
        }))}
        selectedIds={[layerId]}
        onChange={({ items, selectedIds }) => {
          const next = items.map(({ id, hidden, locked }) => {
            const layer = layers.find((entry) => entry.id === id)!;
            const same = !layer.hidden === !hidden && !layer.locked === !locked;
            return same ? layer : { ...layer, hidden, locked };
          });
          if (next.some((layer, i) => layer !== layers[i])) change({ ...drawing, layers: next });
          select(selectedIds[0]);
        }}
      />
      <div className="burl-layer-actions">
        <Button onClick={add}>
          <BurlIcon name="plus" />
          Add layer
        </Button>
        <Button aria-disabled={layers.length === 1} onClick={() => layers.length > 1 && remove()}>
          <BurlIcon name="trash" />
          Delete
        </Button>
      </div>
      <Slider
        label={`Strength of ${current.label}`}
        min={5}
        step={5}
        value={Math.round((current.opacity ?? 1) * 100)}
        formatValue={(value) => `${value}%`}
        onChange={(event) => {
          const opacity = event.currentTarget.valueAsNumber / 100;
          const next = layers.map((layer) => (layer === current ? { ...layer, opacity } : layer));
          change({ ...drawing, layers: next }, `strength-${current.id}`);
        }}
      />
      {page.photo && (
        <Slider
          label="Strength of the photo"
          step={5}
          value={Math.round(page.photo.opacity * 100)}
          formatValue={(value) => `${value}%`}
          onChange={(event) => setPhotoOpacity(event.currentTarget.valueAsNumber / 100)}
        />
      )}
    </Popover>
  );
}

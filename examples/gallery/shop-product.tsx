import { useState } from 'react';
import {
  Button,
  ChoiceCard,
  DescriptionList,
  FormField,
  ImageGallery,
  NumberField,
  ProductSpecs,
  Stack,
  TextLink,
  Toast,
  Typography,
} from '@slop2gether/react';
import {
  arrival,
  describe,
  formatPrice,
  handles,
  postage,
  standardChoice,
  unitPrice,
  type Broom,
  type Choice,
} from './shop-brooms';
import { drawHandles, drawHead, drawUnderside } from './shop-drawings';
import { headings, shopLink, type ViewProps } from './shop-state';

function images({ broom, width, handle }: Choice) {
  const { fibre, name, rows } = broom;
  const views = [
    {
      src: drawHead(broom, width, handle !== 'none'),
      alt: `${name} with a ${width} cm head and ${fibre.length} cm ${fibre.name.toLowerCase()} fibre`,
      caption: `${width} cm head, ${fibre.length} cm fibre`,
    },
    {
      src: drawUnderside(broom),
      alt: `Underside of the head with ${rows} staggered rows of ${fibre.name.toLowerCase()} tufts`,
      caption: `${rows} rows of ${fibre.name.toLowerCase()} from below`,
    },
  ];
  if (broom.handles) {
    const fit = handles.find(({ value }) => value === handle)!;
    views.push({
      src: drawHandles(handle === 'none' ? undefined : handle),
      alt: 'Three people of different heights beside handles that end at their chin',
      caption:
        handle === 'none'
          ? '120, 140 and 155 cm handles'
          : `${fit.label} handle, ${fit.fits.toLowerCase()}`,
    });
  }
  return views;
}

type OptionsProps = { choice: Choice; onChange: (changes: Partial<Choice>) => void };

function Options({ choice, onChange }: OptionsProps) {
  const { broom } = choice;
  return (
    <>
      <fieldset className="marlpit-options">
        <legend>Head width</legend>
        {broom.widths.map(({ cm, reason }) => (
          <ChoiceCard
            key={cm}
            type="radio"
            name={`${broom.id}-width`}
            value={cm}
            label={`${cm} cm`}
            description={formatPrice(unitPrice({ ...choice, width: cm }))}
            checked={choice.width === cm}
            onChange={() => onChange({ width: cm })}
            disabled={!!reason}
            disabledReason={reason}
          />
        ))}
      </fieldset>
      {broom.handles && (
        <fieldset className="marlpit-options marlpit-handles">
          <legend>Handle, by your height</legend>
          {handles.map(({ value, label, fits }) => {
            const reason = broom.unavailableHandles?.[value];
            return (
              <ChoiceCard
                key={value}
                type="radio"
                name={`${broom.id}-handle`}
                value={value}
                label={label}
                description={fits}
                checked={choice.handle === value}
                onChange={() => onChange({ handle: value })}
                disabled={!!reason}
                disabledReason={reason}
              />
            );
          })}
        </fieldset>
      )}
    </>
  );
}

function Purchase({ choice, shop }: { choice: Choice; shop: ViewProps['shop'] }) {
  const [quantity, setQuantity] = useState('1');
  const { broom } = choice;
  const count = Number(quantity);
  const valid = Number.isInteger(count) && count >= 1 && count <= broom.ready;
  const amount = valid ? count : 1;
  const parcel = postage([...shop.lines, { ...choice, quantity: amount }]);
  const extra = parcel.amount - postage(shop.lines).amount;
  const goods = unitPrice(choice) * amount;

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (valid) shop.add(choice, count);
      }}
    >
      <Stack>
        <DescriptionList
          compact
          items={[
            { id: 'goods', label: `${amount} × ${describe(choice)}`, value: formatPrice(goods) },
            {
              id: 'post',
              label: shop.lines.length ? 'Added to your UK delivery' : parcel.label,
              value: formatPrice(extra),
            },
            { id: 'total', label: 'Delivered', value: formatPrice(goods + extra) },
          ]}
        />
        <p>{arrival([choice])}. Collection from Marlpit Lane is free.</p>
        <div className="marlpit-buy">
          <FormField
            label="Quantity"
            error={valid ? undefined : `Enter a number from 1 to ${broom.ready}.`}
          >
            <NumberField
              min={1}
              max={broom.ready}
              value={quantity}
              onChange={(event) => setQuantity(event.currentTarget.value)}
              decreaseLabel="Decrease quantity"
              increaseLabel="Increase quantity"
            />
          </FormField>
          <Button type="submit" variant="primary">
            Add to basket
          </Button>
        </div>
        <Toast {...shop.toast} />
        {shop.lines.length > 0 && (
          <TextLink href={shopLink('basket')}>Go to basket and order</TextLink>
        )}
      </Stack>
    </form>
  );
}

function Specs({ choice, heading }: { choice: Choice; heading: 'h2' | 'h4' }) {
  const { broom, width } = choice;
  const { fibre } = broom;
  return (
    <ProductSpecs
      heading="Measured at the bench"
      headingAs={heading}
      style={{ '--s2g-section-max-width': 'none', '--s2g-section-padding': 0 }}
      groups={[
        {
          id: 'sweep',
          heading: 'How it sweeps',
          items: [
            { id: 'fibre', label: 'Fibre', value: `${fibre.name}, ${fibre.feel.toLowerCase()}` },
            { id: 'length', label: 'Fibre length', value: fibre.length, unit: 'cm' },
            { id: 'rows', label: 'Rows of tufts', value: broom.rows },
            { id: 'water', label: 'Water', value: broom.wet },
          ],
        },
        {
          id: 'head',
          heading: 'The head',
          items: [
            { id: 'width', label: 'Width', value: width, unit: 'cm' },
            { id: 'wood', label: 'Wood', value: broom.wood },
            {
              id: 'weight',
              label: 'Weight without handle',
              value: Math.round((broom.weight * width) / broom.widths[0].cm / 10) * 10,
              unit: 'g',
            },
          ],
        },
        {
          id: 'care',
          heading: 'Keeping it going',
          items: [{ id: 'care', label: 'Care', value: broom.care }],
        },
      ]}
    />
  );
}

export function ShopProduct({ shop, embedded, broom }: ViewProps & { broom: Broom }) {
  const [choice, setChoice] = useState(() => standardChoice(broom));
  const { title, section } = headings(embedded);
  return (
    <>
      <div className="marlpit-title">
        <TextLink href={shopLink('range')}>All brooms</TextLink>
        <Typography as={title} variant="title" ref={shop.heading} tabIndex={-1}>
          {broom.name}
        </Typography>
        <p>{broom.use}</p>
      </div>
      <div className="marlpit-pair">
        <Stack gap="large">
          <ImageGallery label={broom.name} images={images(choice)} />
          <p>{broom.story}</p>
        </Stack>
        <Stack gap="large">
          <Options
            choice={choice}
            onChange={(changes) => setChoice((current) => ({ ...current, ...changes }))}
          />
          <Purchase choice={choice} shop={shop} />
        </Stack>
      </div>
      <Specs choice={choice} heading={section} />
    </>
  );
}

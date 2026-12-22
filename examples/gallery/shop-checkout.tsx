import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Button,
  ChoiceCard,
  DescriptionList,
  ErrorSummary,
  FormField,
  FormSteps,
  Notice,
  Stack,
  TextField,
  TextLink,
  Typography,
  type FieldError,
} from '@slop2gether/react';
import { arrival, formatPrice, postage, type Delivery } from './shop-brooms';
import { ShopLines } from './shop-basket';
import { headings, shopLink, type Order, type ViewProps } from './shop-state';
import type { Details } from './shop-storage';

const steps = ['basket', 'delivery', 'check'];
const postcode = /^[a-z]{1,2}\d[a-z\d]? ?\d[a-z]{2}$/i;
const fieldId = (field: keyof Details) => `marlpit-field-${field}`;

export function detailErrors(details: Details, delivery: Delivery): FieldError[] {
  const errors: FieldError[] = [];
  const check = (field: keyof Details, valid: boolean, message: string) => {
    if (!valid) errors.push({ fieldId: fieldId(field), message });
  };
  const filled = (field: keyof Details) => details[field].trim() !== '';
  check('name', filled('name'), 'Enter a name for the parcel label.');
  check(
    'email',
    /^\S+@\S+\.\S+$/.test(details.email.trim()),
    filled('email') ? 'Use an email like name@example.com.' : 'Enter an email address.',
  );
  if (delivery === 'collect') return errors;
  check('street', filled('street'), 'Enter a house number and street.');
  check('town', filled('town'), 'Enter a town or city.');
  check(
    'postcode',
    postcode.test(details.postcode.trim()),
    filled('postcode') ? 'Use a full UK postcode like YO1 7HH.' : 'Enter a postcode.',
  );
  return errors;
}

function CheckoutSteps({ current }: { current: number }) {
  return (
    <FormSteps
      aria-label="Order progress"
      steps={['Basket', 'Delivery', 'Check and order']}
      current={current}
      onStepChange={(step) => (window.location.hash = shopLink(steps[step - 1]))}
    />
  );
}

type FieldProps = {
  field: keyof Details;
  label: string;
  shop: ViewProps['shop'];
  errors: readonly FieldError[];
  autoComplete: string;
  type?: 'text' | 'email';
};

function DetailField({ field, label, shop, errors, ...props }: FieldProps) {
  const id = fieldId(field);
  return (
    <FormField label={label} error={errors.find((error) => error.fieldId === id)?.message}>
      <TextField
        {...props}
        id={id}
        name={field}
        required
        value={shop.details[field]}
        onChange={(event) => shop.editDetails({ [field]: event.target.value })}
      />
    </FormField>
  );
}

function DeliveryChoice({ shop }: Pick<ViewProps, 'shop'>) {
  const parcel = postage(shop.lines);
  const choices = [
    { value: 'post', label: 'Send it to me', price: parcel.amount },
    { value: 'collect', label: 'Collect from Marlpit Lane', price: 0 },
  ] as const;
  return (
    <fieldset className="marlpit-options">
      <legend>Delivery</legend>
      {choices.map(({ value, label, price }) => (
        <ChoiceCard
          key={value}
          type="radio"
          name="delivery"
          value={value}
          label={label}
          description={`${formatPrice(price)}. ${arrival(shop.lines, value)}`}
          checked={shop.delivery === value}
          onChange={() => shop.setDelivery(value)}
        />
      ))}
    </fieldset>
  );
}

export function ShopDelivery({ shop, embedded }: ViewProps) {
  const { title, section } = headings(embedded);
  const [attempt, setAttempt] = useState(0);
  const summary = useRef<HTMLDivElement>(null);
  const errors = attempt ? detailErrors(shop.details, shop.delivery) : [];
  const fields = { shop, errors };

  useEffect(() => summary.current?.focus(), [attempt]);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (detailErrors(shop.details, shop.delivery).length) setAttempt(attempt + 1);
    else window.location.hash = shopLink('check');
  }

  return (
    <form className="marlpit-form" noValidate onSubmit={submit}>
      <CheckoutSteps current={2} />
      <div className="marlpit-title">
        <Typography as={title} variant="title" ref={shop.heading} tabIndex={-1}>
          Where should it go?
        </Typography>
        <p>
          This is a sample shop. Made-up details are fine. They stay on this device until you order.
        </p>
      </div>
      {errors.length > 0 && (
        <ErrorSummary
          ref={summary}
          heading={errors.length === 1 ? 'Check 1 field' : `Check ${errors.length} fields`}
          headingAs={section}
          errors={errors}
        />
      )}
      <DeliveryChoice shop={shop} />
      <DetailField {...fields} field="name" label="Full name" autoComplete="name" />
      <DetailField {...fields} field="email" label="Email" type="email" autoComplete="email" />
      {shop.delivery === 'post' && (
        <>
          <DetailField
            {...fields}
            field="street"
            label="House number and street"
            autoComplete="street-address"
          />
          <div className="marlpit-place">
            <DetailField
              {...fields}
              field="town"
              label="Town or city"
              autoComplete="address-level2"
            />
            <DetailField {...fields} field="postcode" label="Postcode" autoComplete="postal-code" />
          </div>
        </>
      )}
      <Stack direction="row" justify="space-between">
        <TextLink href={shopLink('basket')}>Back to basket</TextLink>
        <Button type="submit" variant="primary">
          Check your order
        </Button>
      </Stack>
    </form>
  );
}

function Recipient({ delivery, details }: Pick<Order, 'delivery' | 'details'>) {
  const { name, email, street, town } = details;
  const address = `${street}, ${town}, ${details.postcode.toUpperCase()}`;
  return (
    <DescriptionList
      items={[
        { id: 'name', label: 'Name', value: <bdi>{name}</bdi> },
        { id: 'email', label: 'Email', value: <bdi>{email}</bdi> },
        {
          id: 'to',
          label: delivery === 'post' ? 'Send to' : 'Collect from',
          value:
            delivery === 'post' ? <bdi>{address}</bdi> : '3 Marlpit Lane, Thursday to Saturday',
        },
      ]}
    />
  );
}

export function ShopCheck({ shop, embedded }: ViewProps) {
  const { title } = headings(embedded);
  const { lines, delivery, details } = shop;
  return (
    <div className="marlpit-form">
      <CheckoutSteps current={3} />
      <Typography as={title} variant="title" ref={shop.heading} tabIndex={-1}>
        Check your order
      </Typography>
      <Stack align="stretch">
        <Recipient delivery={delivery} details={details} />
        <div>
          <TextLink href={shopLink('delivery')}>Change delivery details</TextLink>
        </div>
      </Stack>
      <Notice label="Sample order">
        Nothing is sent, made or charged. The next page shows a confirmation.
      </Notice>
      <ShopLines aria-label="Order" rows={lines} delivery={delivery}>
        <Button variant="primary" onClick={shop.place}>
          Place sample order
        </Button>
      </ShopLines>
      <TextLink href={shopLink('basket')}>Change basket</TextLink>
    </div>
  );
}

export function ShopPlaced({ shop, embedded, order }: ViewProps & { order: Order }) {
  const { title } = headings(embedded);
  return (
    <div className="marlpit-form">
      <div className="marlpit-title">
        <Typography as={title} variant="title" ref={shop.heading} tabIndex={-1}>
          Sample order placed
        </Typography>
        <p>{arrival(order.lines, order.delivery)}, if this were a real workshop.</p>
      </div>
      <Recipient delivery={order.delivery} details={order.details} />
      <ShopLines aria-label="Placed order" rows={order.lines} delivery={order.delivery} />
      <TextLink href={shopLink('range')}>Back to all brooms</TextLink>
    </div>
  );
}

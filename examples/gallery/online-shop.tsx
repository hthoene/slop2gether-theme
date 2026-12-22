import { Notice, SiteFooter, SiteHeader, Stack, TextLink } from '@slop2gether/react';
import { ShopBasket } from './shop-basket';
import { brooms } from './shop-brooms';
import { detailErrors, ShopCheck, ShopDelivery, ShopPlaced } from './shop-checkout';
import { ShopProduct } from './shop-product';
import { ShopRange } from './shop-range';
import { shopLink, useShop, type ViewProps } from './shop-state';
import { shopStyles } from './shop-styles';

function ShopHeader({ shop }: Pick<ViewProps, 'shop'>) {
  const count = shop.lines.reduce((sum, { quantity }) => sum + quantity, 0);
  return (
    <SiteHeader
      brand={{
        href: shopLink('range'),
        label: (
          <Stack direction="row" gap="small">
            <svg width="30" height="26" viewBox="0 0 30 26" aria-hidden="true">
              <path fill="currentColor" d="M13 0h4v7h12v6H1V7h12z" />
              <path
                stroke="#c67f45"
                strokeWidth="2"
                d="M3 14v10m4-10v12m4-12v11m4-11v12m4-12v11m4-11v12m4-12v10"
              />
            </svg>
            Marlpit Brooms
          </Stack>
        ),
      }}
      navigationLabel="Shop"
      links={[
        {
          href: shopLink('basket'),
          label: `Basket (${count})`,
          'aria-current': shop.view === 'basket' ? 'page' : undefined,
        },
      ]}
    />
  );
}

function SavedProblems({ shop }: Pick<ViewProps, 'shop'>) {
  if (!shop.problems.length) return null;
  return (
    <Notice
      variant="warning"
      label="Your saved order has changed"
      dismissLabel="Dismiss saved order message"
      onDismiss={() => {
        shop.dismissProblems();
        shop.heading.current?.focus({ preventScroll: true });
      }}
    >
      <Stack gap="small">
        {shop.problems.map(({ broom, text }) => (
          <p key={`${broom?.id} ${text}`}>
            {broom && (
              <>
                <TextLink href={shopLink(broom.id)}>{broom.name}</TextLink>:{' '}
              </>
            )}
            {text}
          </p>
        ))}
      </Stack>
    </Notice>
  );
}

function ShopView(props: ViewProps) {
  const { shop } = props;
  const { view, broom, lines, details, delivery, order } = shop;
  if (broom) return <ShopProduct key={broom.id} {...props} broom={broom} />;
  if (view === 'placed' && order) return <ShopPlaced {...props} order={order} />;
  if (view === 'range') return <ShopRange {...props} />;
  if (!lines.length || !['delivery', 'check'].includes(view)) return <ShopBasket {...props} />;
  const ready = view === 'check' && !detailErrors(details, delivery).length;
  return ready ? <ShopCheck {...props} /> : <ShopDelivery {...props} />;
}

function ShopFooter({ embedded }: { embedded: boolean }) {
  const links = (indoors: boolean) =>
    brooms
      .filter(({ wet }) => (wet === 'Keep dry') === indoors)
      .map(({ id, name }) => ({ href: shopLink(id), children: name }));
  return (
    <SiteFooter
      navigationLabel="Brooms by place"
      headingAs={embedded ? 'h4' : 'h2'}
      groups={[
        { heading: 'Indoors', links: links(true) },
        { heading: 'Out in the wet', links: links(false) },
      ]}
    >
      <strong>Marlpit Brooms</strong>
      <br />
      3 Marlpit Lane, collection Thursday to Saturday
      <br />A made-up workshop. This shop takes no money and sends nothing.
    </SiteFooter>
  );
}

export function OnlineShop({ embedded = false }: { embedded?: boolean }) {
  const shop = useShop();
  const Content = embedded ? 'div' : 'main';
  return (
    <div className="marlpit">
      <style>{shopStyles}</style>
      <ShopHeader shop={shop} />
      <Content className="marlpit-view">
        <SavedProblems shop={shop} />
        <ShopView shop={shop} embedded={embedded} />
      </Content>
      <ShopFooter embedded={embedded} />
    </div>
  );
}

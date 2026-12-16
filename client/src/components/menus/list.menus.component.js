import Image from "@/components/_shared/static-photo/static-photo.component";
import RevealOnScrollComponent from "../_shared/motion/reveal-on-scroll.component";
import EditorialHeadingComponent from "../_shared/editorial-heading/editorial-heading.component";
import { getVisibleDishCategories } from "@/_assets/utils/site-display.utils";

function buildPrintDishGroups(items) {
  if (items.length <= 3) return [items];

  // Groups of two, or three at the end, prevent a lone trailing dish.
  const groups = [];
  let index = 0;
  while (index < items.length) {
    const remaining = items.length - index;
    const groupSize = remaining === 3 ? 3 : 2;
    groups.push(items.slice(index, index + groupSize));
    index += groupSize;
  }
  return groups;
}

function MenuList({ groups, continuation = false }) {
  return (
    <div
      className={`ambassade-menu-list ${continuation ? "ambassade-menu-list--continuation" : ""}`}
    >
      {groups.map((group, groupIndex) => (
        <div
          key={`dish-group-${group[0]?.id || group[0]?.name || groupIndex}`}
          className="ambassade-menu-print-group"
          data-print-dish-group
        >
          {group.map((item) => (
            <article
              key={item.id || item.name}
              className="ambassade-menu-item"
              data-print-dish
            >
              <div>
                <h3>{item.name}</h3>
                {item.description ? <p>{item.description}</p> : null}
              </div>
              {item.price ? <strong>{item.price}</strong> : null}
            </article>
          ))}
        </div>
      ))}
    </div>
  );
}

function MenuTitle({ children }) {
  return (
    <div
      className="ambassade-menu-title ambassade-menu-title--copper"
      data-print-category-title
    >
      <h2 className="ambassade-display">{children}</h2>
      <span aria-hidden="true">✦</span>
    </div>
  );
}

function buildCategoryBlocks(categories) {
  return categories.flatMap((category) => {
    const blocks = [];

    if (category.items.length > 0) {
      blocks.push({
        id: `category-${category.id}`,
        title: category.title,
        description: category.description,
        items: category.items,
        parentTitle: "",
      });
    }

    for (const subCategory of category.subCategories) {
      blocks.push({
        id: `subcategory-${subCategory.id}`,
        title: subCategory.title,
        description: "",
        items: subCategory.items,
        parentTitle: category.title,
      });
    }

    return blocks;
  });
}

function buildRows(items, size = 2) {
  const rows = [];
  for (let index = 0; index < items.length; index += size) {
    rows.push(items.slice(index, index + size));
  }
  return rows;
}

function CategoryBlock({ block, index }) {
  const [firstDishGroup = [], ...remainingDishGroups] = buildPrintDishGroups(
    block.items,
  );

  return (
    <RevealOnScrollComponent
      data-print-menu
      id={block.id}
      variant={index % 2 ? "right" : "up"}
      className="ambassade-menu-block"
    >
      <div
        className="ambassade-menu-block__lead"
        data-print-category-first-chunk
      >
        {block.parentTitle ? (
          <p className="ambassade-menu-parent-label">{block.parentTitle}</p>
        ) : null}
        <MenuTitle>{block.title}</MenuTitle>
        {block.description ? (
          <p className="ambassade-menu-intro">{block.description}</p>
        ) : null}
        <MenuList groups={[firstDishGroup]} />
      </div>
      {remainingDishGroups.length ? (
        <MenuList groups={remainingDishGroups} continuation />
      ) : null}
    </RevealOnScrollComponent>
  );
}

function OfferDish({ dish }) {
  return (
    <div data-print-dish>
      {dish.separatorBefore && (
        <p className="ambassade-menu-offer__separator">{dish.separatorBefore}</p>
      )}
      <p className="whitespace-pre-line">
        {dish.name}{dish.supplement && <small> (+{dish.supplement})</small>}
        {dish.description && (
          <span className="block text-[0.85em] opacity-60">{dish.description}</span>
        )}
      </p>
    </div>
  );
}

function MenuOffer({ menu, index, printMode }) {
  return (
    <RevealOnScrollComponent
      variant="up"
      delay={index * 80}
      className="ambassade-menu-offer"
    >
      <header className="ambassade-menu-offer__lead">
        <div className="ambassade-menu-offer__heading" data-print-title-price-row>
          <div data-print-title>
            <MenuTitle>{menu.title}</MenuTitle>
          </div>
          {menu.price && <strong data-print-price>{menu.price}</strong>}
        </div>
        {menu.description && (
          <p className="ambassade-menu-intro whitespace-pre-line">{menu.description}</p>
        )}
      </header>
      {menu.blocks.length > 0 && (
        <div className="ambassade-menu-offer__blocks">
          {menu.blocks.map(({ id, title, description, price, dishes }) => (
            <section key={id} className={`ambassade-menu-offer__block${price && !printMode ? " ambassade-menu-offer__block--formula" : ""}`}>
              <div data-print-category-first-chunk>
                <div className="ambassade-menu-offer__block-heading">
                  <h3 className="whitespace-pre-line">{title}</h3>
                  {price && <strong>{price}</strong>}
                </div>
                {description && <p className="whitespace-pre-line">{description}</p>}
                {dishes[0] && <OfferDish dish={dishes[0]} />}
              </div>
              {dishes.slice(1).map((dish) => (
                <OfferDish key={dish.id} dish={dish} />
              ))}
            </section>
          ))}
        </div>
      )}
    </RevealOnScrollComponent>
  );
}

export default function ListMenusComponent({
  restaurantData,
  menus,
  menusLoading,
  menusError,
  printMode = false,
}) {
  const categories = getVisibleDishCategories(restaurantData);
  const categoryBlocks = buildCategoryBlocks(categories);
  const [firstRow = [], ...remainingRows] = buildRows(categoryBlocks);
  const navigationItems = [
    ...categoryBlocks.map((block) => ({ id: block.id, label: block.title })),
    ...(menus.length > 0 ? [{ id: "menus", label: "Menus" }] : []),
  ];

  return (
    <section id="menu-content" className="ambassade-menu-page">
      <EditorialHeadingComponent
        emblem
        title="Au rythme des saisons et des envies."
        description="Notre carte évolue au fil des produits, des rencontres et de l’inspiration de la Cheffe."
      />

      {!printMode && navigationItems.length > 0 ? (
        <nav
          className="ambassade-menu-tabs"
          aria-label="Catégories de la carte"
        >
          {navigationItems.map((item) => (
            <a key={item.id} href={`#${item.id}`}>
              {item.label}
            </a>
          ))}
        </nav>
      ) : null}

      {categoryBlocks.length > 0 ? (
        <>
          <div className="ambassade-menu-shell">
            <div className="ambassade-menu-content">
              <div className="ambassade-menu-columns">
                {firstRow.map((block, index) => (
                  <CategoryBlock key={block.id} block={block} index={index} />
                ))}
              </div>
            </div>
          </div>

          {!printMode ? (
            <RevealOnScrollComponent className="ambassade-menu-separator">
              <Image
                src="/img/menu/separation.webp"
                alt="Cuisine de L’Ambassade"
                sizes="100vw"
                className="object-cover object-[center_62%]"
              />
              <span>La cuisine de L’Ambassade&nbsp;&nbsp; ✦</span>
            </RevealOnScrollComponent>
          ) : null}

          {remainingRows.length > 0 ? (
            <div className="ambassade-menu-shell ambassade-menu-shell--continuation">
              <div className="ambassade-menu-content ambassade-menu-rows">
                {remainingRows.map((row, rowIndex) => (
                  <div
                    key={`category-row-${rowIndex}`}
                    className="ambassade-menu-columns ambassade-menu-columns--dynamic-row"
                  >
                    {row.map((block, index) => (
                      <CategoryBlock
                        key={block.id}
                        block={block}
                        index={index}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </>
      ) : null}

      {menus.length > 0 ? (
        <div
          id="menus"
          className="ambassade-menu-shell ambassade-menu-shell--menus"
        >
          <div className="ambassade-menu-content">
            <div className="ambassade-menu-menu-heading">
              <p>Formules</p>
              <h2 className="ambassade-display">Les menus</h2>
            </div>
            <div className="ambassade-menu-offers">
              {menus.map((menu, index) => (
                <MenuOffer key={menu.id} menu={menu} index={index} printMode={printMode} />
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {menusError ? (
        <p className="ambassade-menu-note" role="status">
          Les menus sont temporairement indisponibles.
        </p>
      ) : null}
      {!categoryBlocks.length && !menus.length && !menusLoading && !menusError ? (
        <div className="ambassade-menu-shell">
          <div className="ambassade-menu-content">
            <p className="ambassade-menu-note">
              La carte du moment sera disponible prochainement.
            </p>
          </div>
        </div>
      ) : categoryBlocks.length > 0 || menus.length > 0 ? (
        <p className="ambassade-menu-note">
          La carte évolue selon les saisons et les arrivages. La liste des
          allergènes est disponible sur simple demande.
        </p>
      ) : null}
    </section>
  );
}

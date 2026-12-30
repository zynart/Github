# Jumia analysis for an OTC store

Checked 30 December 2026.

## What could and could not be seen

`www.jumia.com.ng` returned a Cloudflare bot check (HTTP 403) for both the homepage and the Nivea page. The check was not bypassed. **No Jumia page, stylesheet, script or image was read.** The site's `robots.txt` was readable, and it is the only first-hand evidence here.

- **Confirmed**: stated in Jumia's `robots.txt`.
- **Reported**: said by a third-party source.
- **Assumed**: a common pattern for large online shops, not checked against Jumia.

## Findings

| Area | Finding | Status | In this store |
|---|---|---|---|
| Brand pages | Paths starting `/mlp-` (the Nivea page) and `/sp-`, with sub-paths and `page=` | Confirmed | Not built. Category pages do this job |
| Search | `q=` parameter, plus a `/suggestion/` path | Confirmed | Search by name, ingredient, use or form. No suggestions |
| Filters | URL parameters, including `price=`, `rating=`, `price_discount=`, `size=`, `skin_type=`, `shipped_from=`, `seller_score=` | Confirmed | Category, price, form, in stock, on offer, all kept in the URL |
| Several brands at once | Joined with `--` in the URL | Confirmed | No brand filter, as the samples are unbranded |
| Sorting | `sort=` and `dir=` | Confirmed | `sort=` with four options |
| List or grid view | `viewType=` | Confirmed | Grid only |
| Flash sales | `/flash-sales/` path | Confirmed | Red "Current offers" row, with no countdown (see below) |
| Product extras | `/catalog/productspecifications/`, `/catalog/productratingsreviews/` | Confirmed | Medicine facts and warnings. No reviews |
| Checkout | `/cart/`, `/onepagecheckout/`, `/checkout/success/` | Confirmed | Cart and a one-page checkout |
| Accounts | `/customer/`, `/wishlist/` | Confirmed | Not built. Needs a backend |
| Recommendations | `/recommendation/` | Confirmed | "More in this category" |
| Page fragments | `/fragment/`, `/ajax/` paths suggest parts of pages load separately | Confirmed paths, assumed use | Not needed |
| Assets | `/assets_he/`, `/assets_hy/` | Confirmed | Plain `css/` and `js/` |
| Seller score and Express badge | Shown on product pages | Reported | Not relevant to a single-seller store |
| Homepage layout | Promo strip, white header with a large search box, category list beside a banner slider and help column, tiles, product rows with coloured title bars, dark footer | **Assumed**, from general knowledge of Jumia's site, not checked against the live page | Built, with sizes and colours estimated |

## Where this store differs on purpose

- **No countdown timers.** Rushing people is a poor fit for medicines.
- **No star ratings.** There are no real reviews yet, and invented ones would mislead.
- **Order limits per product**, applied again when a saved cart is loaded.
- **Ingredient, strength and warnings** on each medicine page.
- **Own name, colours and drawings.** Nothing from Jumia or Nivea is reused.

## Rules to check before launch

The Electronic Pharmacy Regulations 2026 (S.I. No. 8 of 2026) replaced the 2021 rules. The points below come from reviews and the PCN portal as shown in search results, not from the Gazette itself. Confirm them with PCN or a lawyer.

- An Electronic Pharmacy Licence is needed **before** operating, and is renewed yearly.
- The homepage must show the authorised PCN logo and licence number. One guide adds the registration number.
- The superintendent pharmacist's name, registration number and licence status, and the premises address, must be public.
- Phone, email and, according to one guide, a complaints channel are needed.
- Nigeria Data Protection Act 2023 duties apply to customer data. Allergy and medicine notes are health data.
- Not confirmed: NAFDAC rules for online listings and advertising, and which of the sample products may be sold without a prescription at the listed strengths.

Sources: [PCN portal](https://pharmacyeportal.com/), [Mondaq review](https://www.mondaq.com/nigeria/healthcare/1766160/a-review-of-the-electronic-pharmacy-regulations-2026), [BusinessDay review](https://businessday.ng/news/legal-business/article/strengthening-patient-safety-and-pharmaceutical-supply-chains-a-review-of-nigerias-electronic-pharmacy-regulations-2026/), [Dokitab checklist](https://dokitab.com/blog/pcn-electronic-pharmacy-regulations-2026-nigeria), [Sigosoft guide](https://sigosoft.com/blog/pharmacy-app-development-nigeria/), [Naija Tech Guide on Jumia](https://www.naijatechguide.com/2018/02/5-ways-jumia-makes-online-shopping-safer-less-risky.html).

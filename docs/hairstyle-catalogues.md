# Teeru All Style Catalogues

This bundle contains reusable React and TypeScript catalogues for men, women and kids.

## Included

- men/ 8 category-wise image sheets and catalogue code
- women/ 12 category-wise image sheets and catalogue code
- kids/ 12 category-wise image sheets and catalogue code

## Integration order

1. Copy the image files from each package images folder into the Teeru app public/images folder.
2. Copy the TypeScript files from each package src folder into the Teeru app source folder.
3. Copy the CSS file and import it from each component, or combine the styles into the existing stylesheet.
4. Render the component on the catalogue or AI preview route.
5. When a customer selects a style, use the selected style id to filter matching salon services and send the style id into the booking flow.

## Components

- MenStyleCatalogue with MEN_STYLE_CATALOGUE
- WomenStyleCatalogue with WOMEN_STYLE_CATALOGUE
- KidsStyleCatalogue with KIDS_STYLE_CATALOGUE

For children, require parent or guardian consent before any photo upload or AI preview.


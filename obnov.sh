#!/bin/sh
# Zdroje appek jsou ../vinted-checker a ../kalorie (maturov je v ../../SKOLA/ucici-hra), tady jsou jen kopie pro projekty.shotbylaro.eu
cd "$(dirname "$0")" && mkdir -p vinted && cp ../vinted-checker/index.html ../vinted-checker/cokoliv.html vinted/ \
  && mkdir -p kalorie/supabase && cp ../kalorie/index.html ../kalorie/logika.js ../kalorie/potraviny.js ../kalorie/trenink.js ../kalorie/piktogramy.js ../kalorie/vyzva.js ../kalorie/fotky.js kalorie/ && cp ../kalorie/supabase/zdroje.js kalorie/supabase/ \
  && mkdir -p karty && cp ../karty/index.html karty/ \
  && mkdir -p bowtie && cp ../kolem/index.html ../kolem/sw.js ../kolem/ikona*.png ../kolem/manifest.webmanifest ../kolem/LICENSE.md bowtie/ && cp -R ../kolem/invite bowtie/ \
  && mkdir -p rande && cp "../Kam na rande/index.html" "../Kam na rande/places.js" "../Kam na rande/trasy.js" "../Kam na rande/hodiny.js" rande/ \
  && mkdir -p mapa && cp ../mrd-mapa/web/index.html mapa/ \
  && mkdir -p maturov && (cd ../../SKOLA/ucici-hra && cp index.html logika.js modely.js svet.js data.js sw.js manifest.webmanifest ikona.png ../../appky/projekty/maturov/)

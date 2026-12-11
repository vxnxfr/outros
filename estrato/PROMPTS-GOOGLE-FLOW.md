# Guia de Prompts para Google Flow â€” Coleção ESTRATO

Este guia contém **todos os prompts prontos para copiar e colar no Google Flow** para gerar o catálogo fotográfico 100% original da **ESTRATO**.

O site já funciona agora com placeholders editoriais em SVG. Quando terminar de gerar as imagens abaixo, basta salvá-las nos caminhos indicados dentro de `public/` e alterar **uma única linha** em `src/data/assets.js`:

```js
export const USAR_FOTOS_REAIS = true;
```

---

## Ordem recomendada de geração (para manter consistência perfeita)

1. **Passo 1 â€” Os 4 Modelos do Provador (`2:3`)**: gere primeiro os 4 looks completos. Use um modelo pronto como referência secundária de enquadramento e luz para os outros 3 manterem a mesma altura na câmera (topo da cabeça a ~8% e solas a ~94%). Depois remova o fundo (transparente PNG/WebP) preservando uma sombra suave de contato no chão.
2. **Passo 2 â€” As 12 Peças Isoladas (`4:5` e `3:2`)**: ao gerar cada peça no Google Flow, anexe a foto do modelo correspondente como **imagem de referência** para que a cor, lavagem e caimento batam exatamente com o corpo inteiro.
3. **Passo 3 â€” As 4 Costas da Arara (`4:5`)**: anexe a foto de frente da peça no cabide como referência e gere a vista traseira com fundo transparente (ou remova o fundo depois).
4. **Passo 4 â€” Cenas "Em Movimento" (`16:9` desktop + `9:16` celular)** e **Cenas "Fora do Provador" (`21:9` desktop + `4:5` celular)**: anexe a foto do modelo do look respectivo como referência.

> **Dica de conversão para WebP**: converta as imagens finais (ex.: usando Squoosh.app ou `cwebp`) para `.webp` com os nomes exatos listados abaixo.

---

## PASSO 1 â€” Os 4 Modelos do Provador (Proporção `2:3` vertical · `1024Ã—1536`)

Salve os recortes sem fundo (com sombra de chão suave) em:
- `public/looks/01/recorte-1024.webp`
- `public/looks/02/recorte-1024.webp`
- `public/looks/03/recorte-1024.webp`
- `public/looks/04/recorte-1024.webp`

### Look 01 â€” Monólito (`01`)
> **Enquadramento**: `2:3` vertical · **Destino**: `public/looks/01/recorte-1024.webp`
```text
Ultra-realistic editorial studio fashion photograph, full body, of one fictional young Brazilian man in his mid-20s with warm brown skin and short buzzcut hair, standing straight and facing the camera on a seamless warm off-white background (#F5F1E8), vertical 2:3 portrait.
Outfit: a structured sand-beige heavy cotton twill workwear jacket with large patch pockets and silver snap buttons worn over a cream heavyweight tee; wide-leg pleated charcoal-graphite tailored trousers stacking cleanly over the shoes; matte charcoal-black leather derby shoes with a chunky lug sole.
Framing: camera at waist level, 85mm lens look, soft frontal architectural daylight, top of head at 8% from top edge, soles at 94%, centered, feet slightly apart, hands relaxed by sides, subtle natural contact shadow under the soles only.
No logos, no brand marks, no lettering, no watermark, natural skin and heavy fabric texture, never CGI.
```

### Look 02 â€” Cobogó (`02`)
> **Enquadramento**: `2:3` vertical · **Referência no Flow**: anexe o Look 01 apenas para escala/luz · **Destino**: `public/looks/02/recorte-1024.webp`
```text
Ultra-realistic editorial studio fashion photograph, full body, of one fictional young Brazilian woman in her mid-20s with olive skin and wavy dark hair pulled back, standing straight facing the camera on a seamless warm off-white background (#F5F1E8), vertical 2:3 portrait.
Outfit: an oversized boxy heavyweight fleece crewneck sweatshirt in burnt terracotta (#B55336) with dropped shoulders and ribbed hem; natural undyed raw ecru canvas carpenter pants with tonal contrast stitching and wide straight leg; minimalist stone-gray suede and mesh runner sneakers.
Framing: match exact camera height (waist level), scale and soft studio lighting of the reference image (head at 8%, soles at 94%), centered, relaxed confident stance, subtle soft contact shadow under shoes.
No logos, no text, no watermark, authentic heavy cotton fleece and canvas texture, never CGI.
```

### Look 03 â€” Viaduto (`03`)
> **Enquadramento**: `2:3` vertical · **Referência no Flow**: anexe o Look 01 para escala/luz · **Destino**: `public/looks/03/recorte-1024.webp`
```text
Ultra-realistic editorial studio fashion photograph, full body, of one fictional young Black Brazilian man in his late 20s with short twists and clean jawline, standing straight facing the camera on a seamless warm off-white background (#F5F1E8), vertical 2:3 portrait.
Outfit: a boxy short-sleeve washed moss-green poplin camp-collar shirt worn unbuttoned at the top over a thin ecru rib tank; wide below-the-knee charcoal-black ripstop cargo shorts with bellows side pockets; thick-soled espresso-brown suede urban mules with clean socks.
Framing: match exact camera distance, waist-level lens, and soft studio light of the reference image (top of head at 8%, soles at 94%), centered, subtle contact shadow under soles.
No logos, no brand emblems, no lettering, no watermark, natural skin and crisp cotton poplin texture, never CGI.
```

### Look 04 â€” Galeria (`04`)
> **Enquadramento**: `2:3` vertical · **Referência no Flow**: anexe o Look 01 para escala/luz · **Destino**: `public/looks/04/recorte-1024.webp`
```text
Ultra-realistic editorial studio fashion photograph, full body, of one fictional young Brazilian person with light tan skin and messy dark curtain hair, standing straight facing the camera on a seamless warm off-white background (#F5F1E8), vertical 2:3 portrait.
Outfit: a heavyweight vintage-washed faded black boxy t-shirt (320gsm) with thick ribbed collar; wide architectural cement-gray matte nylon parachute pants with knee darts and cinched cuffs; crisp ice-white low-profile leather court sneakers.
Framing: match exact camera distance, waist-level angle, and soft studio light of the reference image (head at 8%, soles at 94%), centered, subtle floor contact shadow.
No logos, no prints, no text, no watermark, real garment drape and matte fabric grain, never CGI.
```

---

## PASSO 2 â€” As 12 Peças Isoladas (Vitrine & Painel)

> **Importante**: para cada peça abaixo, anexe a foto do **modelo correspondente** no Google Flow como referência de cor e tecido.
> Salve uma cópia em `public/looks/<NN>/produto-<1|2|3>.webp` **e** em `public/loja/pecas/<NN>-<1|2|3>.webp` (para os calçados, salve também a versão `3:2` como `public/loja/pecas/<NN>-3-largo.webp`).

### Look 01 â€” Peças
1. **Jaqueta Workwear ESTRATO Areia** (`4:5` · `01-1.webp` / `produto-1.webp`)
   > Referência: Look 01
   ```text
   Studio e-commerce product photograph of one sand-beige heavy cotton twill workwear jacket hanging on a plain light oak wooden hanger, centered against a seamless warm stone-gray background (#EAE4D7), vertical 4:5 with generous margins. Exact same color, matte heavy twill texture, patch pockets and silver snaps as the jacket worn by the model in the reference image. Soft even studio lighting, gentle natural shadow, no person, no logo, no tag, no text.
   ```
2. **Calça Pleated ESTRATO Grafite** (`4:5` · `01-2.webp` / `produto-2.webp`)
   > Referência: Look 01
   ```text
   Studio e-commerce product photograph of one pair of wide-leg pleated charcoal-graphite tailored trousers hanging flat on a plain wooden clip hanger, centered against a seamless warm stone-gray background (#EAE4D7), vertical 4:5 with generous margins. Exact same charcoal-graphite wool-cotton fabric and deep front pleats as in the reference image. Soft even studio light, no person, no logo, no text.
   ```
3. **Derbi Tratorado ESTRATO Carvão** (`3:2` horizontal · `01-3-largo.webp` e corte `4:5` para `01-3.webp` / `produto-3.webp`)
   > Referência: Look 01
   ```text
   Studio footwear product photograph of one pair of matte charcoal-black leather derby shoes with chunky lug rubber soles on a seamless warm off-white background (#FAF7F0), horizontal 3:2 frame with generous margins. Left shoe in strict outer side profile pointing left, right shoe in three-quarter front view slightly behind to the right without overlapping. Exact same leather finish and lug sole as in the reference image. Tack sharp, gentle contact shadow, no person, no logo, no text.
   ```

### Look 02 â€” Peças
4. **Moletom Heavy ESTRATO Terracota** (`4:5` · `02-1.webp` / `produto-1.webp`)
   > Referência: Look 02
   ```text
   Studio e-commerce product photograph of one oversized boxy heavyweight fleece crewneck sweatshirt in burnt terracotta (#B55336) on a plain oak wooden hanger, seamless warm stone-gray background (#EAE4D7), vertical 4:5. Exact same terracotta shade, dropped shoulders and thick ribbed collar/hem as in the reference image. Soft even light, no person, no logo, no text.
   ```
5. **Calça Carpinteiro ESTRATO Cru** (`4:5` · `02-2.webp` / `produto-2.webp`)
   > Referência: Look 02
   ```text
   Studio e-commerce product photograph of one pair of raw undyed ecru heavy canvas carpenter pants hanging on a plain wooden clip hanger, seamless warm stone-gray background (#EAE4D7), vertical 4:5. Exact same off-white raw canvas texture, utility loop and tonal stitching as in the reference image. No person, no logo, no text.
   ```
6. **Runner ESTRATO Pedra** (`3:2` horizontal · `02-3-largo.webp` e `02-3.webp` / `produto-3.webp`)
   > Referência: Look 02
   ```text
   Studio footwear product photograph of one pair of minimalist stone-gray suede and technical mesh runner sneakers on a seamless warm off-white background (#FAF7F0), horizontal 3:2 frame. Left shoe in strict side profile pointing left, right shoe in three-quarter front view slightly behind without overlapping. Exact same stone-gray suede panels and cream midsole as in the reference image. Gentle contact shadow, no logo, no text.
   ```

### Look 03 â€” Peças
7. **Camisa Boxy ESTRATO Musgo** (`4:5` · `03-1.webp` / `produto-1.webp`)
   > Referência: Look 03
   ```text
   Studio e-commerce product photograph of one boxy short-sleeve washed moss-green cotton poplin camp-collar shirt on a plain oak wooden hanger, seamless warm stone-gray background (#EAE4D7), vertical 4:5. Exact same muted moss-green wash, tonal buttons and boxy cut as in the reference image. No person, no logo, no text.
   ```
8. **Bermuda Cargo ESTRATO Carvão** (`4:5` · `03-2.webp` / `produto-2.webp`)
   > Referência: Look 03
   ```text
   Studio e-commerce product photograph of one pair of wide charcoal-black ripstop cargo shorts hanging on a plain wooden clip hanger, seamless warm stone-gray background (#EAE4D7), vertical 4:5. Exact same matte ripstop texture and bellowed side pockets as in the reference image. No person, no logo, no text.
   ```
9. **Mule Urbano ESTRATO Expresso** (`3:2` horizontal · `03-3-largo.webp` e `03-3.webp` / `produto-3.webp`)
   > Referência: Look 03
   ```text
   Studio footwear product photograph of one pair of espresso-brown suede urban clogs/mules with thick sculpted rubber soles on a seamless warm off-white background (#FAF7F0), horizontal 3:2 frame. Left shoe in side profile pointing left, right shoe in three-quarter front view slightly behind. Exact same espresso suede texture as in the reference image. No logo, no text.
   ```

### Look 04 â€” Peças
10. **Camiseta Heavy ESTRATO Lavada** (`4:5` · `04-1.webp` / `produto-1.webp`)
    > Referência: Look 04
    ```text
    Studio e-commerce product photograph of one heavyweight vintage-washed faded black boxy t-shirt (320gsm) with thick ribbed collar on a plain oak wooden hanger, seamless warm stone-gray background (#EAE4D7), vertical 4:5. Exact same washed charcoal-black pigment and drape as in the reference image. No person, no logo, no text.
    ```
11. **Calça Parachute ESTRATO Cimento** (`4:5` · `04-2.webp` / `produto-2.webp`)
    > Referência: Look 04
    ```text
    Studio e-commerce product photograph of one pair of cement-gray matte nylon parachute pants with articulated knee pleats hanging on a plain wooden clip hanger, seamless warm stone-gray background (#EAE4D7), vertical 4:5. Exact same matte technical nylon fabric and silhouette as in the reference image. No person, no logo, no text.
    ```
12. **Tênis Low ESTRATO Gelo** (`3:2` horizontal · `04-3-largo.webp` e `04-3.webp` / `produto-3.webp`)
    > Referência: Look 04
    ```text
    Studio footwear product photograph of one pair of minimalist ice-white smooth leather low-top court sneakers on a seamless warm off-white background (#FAF7F0), horizontal 3:2 frame. Left sneaker in side profile pointing left, right sneaker in three-quarter front view slightly behind. Exact same off-white leather and cupsole as in the reference image. No logo, no text.
    ```

---

## PASSO 3 â€” Costas para a Arara (Proporção `4:5` · fundo transparente)

Para a arara, as fotos de **frente** são as mesmas peças `01-1`, `02-1`, `03-1`, `04-1` com o fundo removido (`public/loja/arara/<chave>-frente.webp`).
Para as **costas** (`public/loja/arara/<chave>-costas.webp`), anexe a foto de frente da peça no cabide e use este prompt base trocando apenas o nome da peça:

```text
Studio product photograph showing the exact BACK view of the garment in the reference image, hanging on the exact same wooden hanger at the exact same scale and position, against a plain solid light background (#EAE4D7), vertical 4:5. Clean back construction with subtle shoulder yoke/seam matching the fabric, color and fit of the front view. No person, no logo, no text, no watermark.
```
Salve em:
- `public/loja/arara/01-1-costas.webp` (Jaqueta Workwear Areia â€” costas)
- `public/loja/arara/02-1-costas.webp` (Moletom Terracota â€” costas)
- `public/loja/arara/03-1-costas.webp` (Camisa Boxy Musgo â€” costas)
- `public/loja/arara/04-1-costas.webp` (Camiseta Heavy Lavada â€” costas)

---

## PASSO 4 â€” Seção "Em Movimento" (Lente WebGL)

### Cena 01 â€” Entardecer (`16:9` desktop + `9:16` celular)
> **Referência**: anexe o **Look 02 (Cobogó)** · **Destino**: `public/loja/movimento/entardecer-1920.webp` (e `-2880.webp`)
```text
Cinematic editorial fashion photograph, wide 16:9 frame: a real slow-shutter panning shot of the woman from the reference image walking briskly across a brutalist concrete plaza in São Paulo at golden hour sunset. Keep her exact terracotta heavyweight sweatshirt, raw ecru carpenter pants and stone runner sneakers.
Action & motion: camera pans horizontally with her near the center of the frame. Her face and upper torso remain crisp while her swinging arms, pants hem, warm concrete pillars and sunset light streaks blur horizontally in motion. Warm terracotta and amber evening light casting long architectural shadows, 35mm film grain, rich contrast, no logos, no text.
```
> **Versão celular (`9:16`)**: anexe a foto `16:9` pronta e peça:
```text
Reframe the reference horizontal panning photograph into a vertical 9:16 composition, keeping the moving model centered from head to sneakers with the blurred concrete architecture and golden hour light trails above and below. Same outfit, same motion blur, no logos, no text.
```
> **Destino**: `public/loja/movimento/entardecer-celular.webp`

### Cena 02 â€” Noite (`16:9` desktop + `9:16` celular)
> **Referência**: anexe o **Look 04 (Galeria)** · **Destino**: `public/loja/movimento/noite-1920.webp` (e `-2880.webp`)
```text
Cinematic night editorial photograph, wide 16:9 frame: slow-shutter panning shot of the person from the reference image striding fast along a modernist concrete underpass in São Paulo at night. Keep exact faded black boxy t-shirt, cement-gray parachute pants and ice-white sneakers.
Action & motion: positioned near center frame, rear-curtain flash freezes expression and chest while trailing sleeve, hem and city streetlamps smear into warm amber and cool concrete streaks across the frame. High contrast cinema color grade, 35mm film grain, no logos, no text.
```
> **Versão celular (`9:16`)**: anexe a foto `16:9` pronta e peça reframing `9:16` vertical mantendo corpo inteiro centralizado.
> **Destino**: `public/loja/movimento/noite-celular.webp`

---

## PASSO 5 â€” Seção "Em Escala Urbana" / Editorial (`21:9` desktop + `4:5` celular)

1. **Praça (`praca`)** â€” Referência: Look 01 (`21:9` -> `public/loja/rua/praca-1920.webp`, `4:5` -> `praca-retrato.webp`)
   ```text
   Ultra-wide 21:9 architectural fashion editorial photograph in a brutalist concrete cultural plaza in São Paulo under soft overcast daylight. The model from the reference image stands slightly off-center wearing the exact sand-beige workwear jacket, pleated charcoal trousers and lug-sole derby shoes. Sweeping concrete geometry, clean natural light, 35mm editorial grain, no logos, no text.
   ```
2. **Cobogó (`cobogo`)** â€” Referência: Look 02 (`21:9` -> `public/loja/rua/cobogo-1920.webp`, `4:5` -> `cobogo-retrato.webp`)
   ```text
   Ultra-wide 21:9 architectural fashion editorial photograph beside a mid-century Brazilian terracotta-and-concrete cobogó breeze-block wall in warm afternoon sun. The model from the reference image wears the exact burnt terracotta sweatshirt, ecru carpenter pants and stone runners, geometric sunlight shadows across the concrete floor. Real film grain, no logos, no text.
   ```
3. **Viaduto (`viaduto`)** â€” Referência: Look 03 (`21:9` -> `public/loja/rua/viaduto-1920.webp`, `4:5` -> `viaduto-retrato.webp`)
   ```text
   Ultra-wide 21:9 architectural fashion editorial photograph on an urban steel and concrete pedestrian overpass in São Paulo with clean sky and brutalist towers softly out of focus behind. The model from the reference image wears the exact moss-green boxy shirt, charcoal ripstop cargo shorts and espresso suede mules. Natural daylight, 35mm film look, no logos, no text.
   ```

